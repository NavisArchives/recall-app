import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { upload } from "../middleware/upload.js";
import { requireRole } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT, CAN_DELETE } from "../services/accessCodes.js";
import {
  CHANNEL_MEDIA_BUCKET,
  buildStoragePath,
  removeFromBucket,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { fail } from "../lib/errors.js";

export const mediaFilesRouter = Router();

/**
 * Multer gives a single string when one value is sent and an array when many,
 * so per-file metadata is normalised to an array aligned with `files`.
 */
function asList(value: unknown): (string | null)[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).map((v) =>
    typeof v === "string" && v.trim() ? v.trim() : null
  );
}

mediaFilesRouter.post("/", requireRole(CAN_WRITE_CONTENT), upload.array("files"), async (req, res) => {
  const { channel_id } = req.body;
  const files = req.files as Express.Multer.File[] | undefined;
  const captions = asList(req.body.captions);
  const takenOn = asList(req.body.taken_on);

  if (typeof channel_id !== "string" || !channel_id) {
    return res.status(400).json({ error: "Canal manquant." });
  }
  if (!files?.length) {
    return res.status(400).json({ error: "Aucun fichier fourni." });
  }

  const { data: channel, error: channelError } = await supabase
    .from("channels")
    .select("id")
    .eq("id", channel_id)
    .maybeSingle();

  if (channelError) return fail(res, 500, "Impossible de vérifier le canal.", channelError);
  if (!channel) return res.status(404).json({ error: "Canal introuvable." });

  const verified = [];
  for (const file of files) {
    const result = await verifyFile(file.buffer, "media");
    if (!result) {
      return res.status(400).json({
        error: `Fichier non pris en charge : ${file.originalname}. Formats acceptés : JPEG, PNG, WebP, GIF, MP4, MOV, WebM.`,
      });
    }
    verified.push(result);
  }

  const { data: existing } = await supabase
    .from("media_files")
    .select("display_order")
    .eq("channel_id", channel_id)
    .order("display_order", { ascending: false })
    .limit(1);

  let nextOrder = (existing?.[0]?.display_order ?? -1) + 1;

  // Upload everything first, then insert as one batch, so a mid-way failure
  // never leaves a channel with a partial set of media rows.
  const uploadedPaths: string[] = [];
  const rows = [];

  try {
    for (const [i, file] of verified.entries()) {
      const storagePath = buildStoragePath(`channels/${channel_id}`, file.extension);
      await uploadToBucket(CHANNEL_MEDIA_BUCKET, storagePath, file);
      uploadedPaths.push(storagePath);

      rows.push({
        channel_id,
        storage_path: storagePath,
        file_type: file.kind,
        caption: captions[i] ?? null,
        taken_on: takenOn[i] ?? null,
        display_order: nextOrder++,
        created_by: req.profile?.personId ?? null,
      });
    }
  } catch (err) {
    await removeFromBucket(CHANNEL_MEDIA_BUCKET, uploadedPaths).catch(() => {});
    return fail(res, 500, "Échec du téléversement.", err);
  }

  const { data, error } = await supabase.from("media_files").insert(rows).select("id");

  if (error) {
    await removeFromBucket(CHANNEL_MEDIA_BUCKET, uploadedPaths).catch(() => {});
    return fail(res, 500, "Impossible d'enregistrer les médias.", error);
  }

  res.status(201).json({ count: data.length });
});

mediaFilesRouter.delete("/:id", requireRole(CAN_DELETE), async (req, res) => {
  // Archived, not deleted: the file stays so it can be restored.
  const { data, error } = await supabase
    .from("media_files")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible d'archiver le média.", error);
  if (!data) return res.status(404).json({ error: "Média introuvable." });

  res.status(204).end();
});
