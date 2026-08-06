import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { upload } from "../middleware/upload.js";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import {
  CHANNEL_MEDIA_BUCKET,
  buildStoragePath,
  removeFromBucket,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { fail } from "../lib/errors.js";
import { logActivity, actorName } from "../services/activityLog.js";
import { evaluateChannel } from "../services/suggestions.js";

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
  const archive = requireArchive(req, res);
  if (!archive) return;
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
    .select("id, created_by")
    .eq("id", channel_id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (channelError) return fail(res, 500, "Impossible de vérifier le canal.", channelError);
  if (!channel) return res.status(404).json({ error: "Canal introuvable." });

  // The same rule the delete and reorder paths apply: knowing a channel's id
  // is not permission to put photographs in it.
  if (req.profile!.role !== "admin" && channel.created_by !== req.profile!.personId) {
    return res.status(403).json({ error: "Ce canal ne vous appartient pas." });
  }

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
    .eq("archive_id", archive)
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
        archive_id: archive,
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

  const count = data.length;
  logActivity(
    req.profile,
    "media_added",
    `${actorName(req.profile)} added ${count} file${count === 1 ? "" : "s"}`,
    channel_id
  );
  void evaluateChannel(channel_id, archive);

  res.status(201).json({ count });
});

/**
 * Saves a new display order for a channel's photos in one call. The list is
 * the whole truth: every live media id of the channel, in the order to keep.
 *
 * Declared before "/:id" — Express matches in order, and a literal path that
 * comes second is a path that never runs.
 */
mediaFilesRouter.patch("/reorder", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const { channel_id, ordered_ids } = req.body ?? {};

  if (typeof channel_id !== "string" || !channel_id) {
    return res.status(400).json({ error: "Canal manquant." });
  }
  if (!Array.isArray(ordered_ids) || ordered_ids.some((v) => typeof v !== "string")) {
    return res.status(400).json({ error: "Ordre invalide." });
  }

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: channel, error: chanError } = await supabase
    .from("channels")
    .select("id, created_by")
    .eq("id", channel_id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (chanError) return fail(res, 500, "Impossible d'enregistrer l'ordre.", chanError);
  if (!channel) return res.status(404).json({ error: "Canal introuvable." });

  if (req.profile!.role !== "admin" && channel.created_by !== req.profile!.personId) {
    return res.status(403).json({ error: "Ce canal ne vous appartient pas." });
  }

  const { data: existing, error: listError } = await supabase
    .from("media_files")
    .select("id")
    .eq("channel_id", channel_id)
    .eq("archive_id", archive)
    .is("archived_at", null);

  if (listError) return fail(res, 500, "Impossible d'enregistrer l'ordre.", listError);

  const live = new Set((existing ?? []).map((m) => m.id));
  const sameSet =
    live.size === ordered_ids.length && ordered_ids.every((id: string) => live.has(id));
  if (!sameSet) {
    return res.status(409).json({
      error: "La liste ne correspond plus au canal. Rechargez la page.",
    });
  }

  for (const [index, id] of ordered_ids.entries()) {
    const { error } = await supabase
      .from("media_files")
      .update({ display_order: index })
      .eq("id", id)
      .eq("archive_id", archive);
    if (error) return fail(res, 500, "Impossible d'enregistrer l'ordre.", error);
  }

  res.json({ count: ordered_ids.length });
});

/**
 * A photo's own words. Follows the channel's edit rights, like every other
 * change to its contents.
 */
mediaFilesRouter.patch("/:id", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const { caption, taken_on } = req.body ?? {};

  if (caption !== undefined && typeof caption !== "string" && caption !== null) {
    return res.status(400).json({ error: "Description invalide." });
  }
  if (typeof caption === "string" && caption.length > 200) {
    return res.status(400).json({ error: "La description est limitée à 200 caractères." });
  }

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: row, error: findError } = await supabase
    .from("media_files")
    .select("id, channel_id, channels(created_by)")
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (findError) return fail(res, 500, "Impossible d'enregistrer la description.", findError);
  if (!row) return res.status(404).json({ error: "Média introuvable." });

  const owner = (row as unknown as { channels: { created_by: string | null } | null }).channels
    ?.created_by;
  if (req.profile!.role !== "admin" && owner !== req.profile!.personId) {
    return res.status(403).json({ error: "Ce canal ne vous appartient pas." });
  }

  const { error } = await supabase
    .from("media_files")
    .update({
      ...(caption !== undefined && { caption: caption?.trim() || null }),
      ...(taken_on !== undefined && { taken_on: taken_on || null }),
    })
    .eq("id", req.params.id)
    .eq("archive_id", archive);

  if (error) return fail(res, 500, "Impossible d'enregistrer la description.", error);

  void evaluateChannel(row.channel_id, archive);
  res.status(204).end();
});

/**
 * Removing a photo is part of editing its channel, so it follows edit rights:
 * an admin may touch any channel, a co_author only their own. It archives
 * rather than destroys — the file stays and the row keeps its order.
 */
mediaFilesRouter.delete("/:id", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: row, error: findError } = await supabase
    .from("media_files")
    .select("id, channel_id, channels(created_by)")
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (findError) return fail(res, 500, "Impossible d'archiver le média.", findError);
  if (!row) return res.status(404).json({ error: "Média introuvable." });

  const owner = (row as unknown as { channels: { created_by: string | null } | null }).channels
    ?.created_by;
  if (req.profile!.role !== "admin" && owner !== req.profile!.personId) {
    return res.status(403).json({ error: "Ce canal ne vous appartient pas." });
  }

  const { error } = await supabase
    .from("media_files")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive);

  if (error) return fail(res, 500, "Impossible d'archiver le média.", error);

  logActivity(req.profile, "media_removed", `${actorName(req.profile)} removed a file`, row.channel_id);
  void evaluateChannel(row.channel_id, archive);
  res.status(204).end();
});

