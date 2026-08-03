import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole, readSession } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT, CAN_DELETE } from "../services/accessCodes.js";
import {
  PERSON_COLUMNS,
  CHANNEL_COLUMNS,
  MEDIA_FILE_COLUMNS,
  toPublicPerson,
} from "../services/dto.js";
import { CHANNEL_MEDIA_BUCKET, signUrls } from "../services/media.js";
import { fail } from "../lib/errors.js";
import { RESERVED_CHANNEL_NUMBERS } from "../lib/channelNumbers.js";

export const channelsRouter = Router();

function parseChannelNumber(value: unknown): number | null {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 99) return null;
  if (RESERVED_CHANNEL_NUMBERS.has(number)) return null;
  return number;
}

// Public: the display runs unauthenticated (level 1). A signed-in contributor
// gets only the channels they authored, which is what their dashboard shows.
channelsRouter.get("/", async (req, res) => {
  const session = readSession(req);
  const onlyMine = session?.role === "contributor";

  // media_count lets the admin dashboard show totals without a second request.
  let query = supabase
    .from("channels")
    .select(`${CHANNEL_COLUMNS}, media_files(count)`)
    .is("archived_at", null);

  if (onlyMine) query = query.eq("created_by", session!.personId);

  const { data, error } = await query.order("number");

  if (error) return fail(res, 500, "Impossible de charger les canaux.", error);

  res.json(
    data.map(({ media_files, ...channel }) => ({
      ...channel,
      media_count: (media_files as unknown as { count: number }[])?.[0]?.count ?? 0,
    }))
  );
});

channelsRouter.get("/:number", async (req, res) => {
  const number = Number(req.params.number);
  if (!Number.isInteger(number)) {
    return res.status(400).json({ error: "Numéro de canal invalide." });
  }

  const { data: channel, error } = await supabase
    .from("channels")
    .select(`${CHANNEL_COLUMNS}, author:people!channels_author_id_fkey(${PERSON_COLUMNS})`)
    .eq("number", number)
    .is("archived_at", null)
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible de charger le canal.", error);
  if (!channel) return res.status(404).json({ error: "Canal introuvable." });

  const { data: media, error: mediaError } = await supabase
    .from("media_files")
    .select(MEDIA_FILE_COLUMNS)
    .eq("channel_id", channel.id)
    .is("archived_at", null)
    .order("display_order");

  if (mediaError) return fail(res, 500, "Impossible de charger les médias.", mediaError);

  const signed = await signUrls(
    CHANNEL_MEDIA_BUCKET,
    media.map((item) => item.storage_path)
  );

  const { author, ...channelFields } = channel as typeof channel & { author: unknown };

  res.json({
    ...channelFields,
    author: await toPublicPerson(author as never),
    media: media.map(({ storage_path, ...item }) => ({
      ...item,
      url: signed.get(storage_path) ?? null,
    })),
  });
});

channelsRouter.post("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const { number, title, description, content_type, date, author_id } = req.body;

  const parsedNumber = parseChannelNumber(number);
  if (parsedNumber === null) {
    return res.status(400).json({
      error: "Numéro invalide. Choisissez un nombre entre 1 et 99, hors numéros réservés.",
    });
  }

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Le titre est obligatoire." });
  }

  if (content_type !== "album" && content_type !== "video") {
    return res.status(400).json({ error: "Type de contenu invalide." });
  }

  const { data, error } = await supabase
    .from("channels")
    .insert({
      number: parsedNumber,
      title: title.trim(),
      description: description || null,
      content_type,
      date: date || null,
      author_id: author_id || null,
      created_by: req.session?.personId ?? null,
    })
    .select(CHANNEL_COLUMNS)
    .single();

  if (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Ce numéro de canal existe déjà." });
    }
    return fail(res, 500, "Impossible de créer le canal.", error);
  }

  res.status(201).json(data);
});

/**
 * Archives rather than deletes. Family photos are irreplaceable, so a mistake
 * here must be recoverable: the rows and the stored files both stay, and the
 * channel simply stops appearing on the display.
 */
channelsRouter.delete("/:id", requireRole(CAN_DELETE), async (req, res) => {
  const archivedAt = new Date().toISOString();

  const { data, error } = await supabase
    .from("channels")
    .update({ archived_at: archivedAt })
    .eq("id", req.params.id)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible d'archiver le canal.", error);
  if (!data) return res.status(404).json({ error: "Canal introuvable." });

  await supabase
    .from("media_files")
    .update({ archived_at: archivedAt })
    .eq("channel_id", req.params.id)
    .is("archived_at", null);

  res.status(204).end();
});

/** Puts an archived channel back on the display. */
channelsRouter.post("/:id/restore", requireRole(CAN_DELETE), async (req, res) => {
  const { data, error } = await supabase
    .from("channels")
    .update({ archived_at: null })
    .eq("id", req.params.id)
    .not("archived_at", "is", null)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Ce numéro de canal est déjà utilisé." });
    }
    return fail(res, 500, "Impossible de restaurer le canal.", error);
  }
  if (!data) return res.status(404).json({ error: "Canal archivé introuvable." });

  await supabase
    .from("media_files")
    .update({ archived_at: null })
    .eq("channel_id", req.params.id);

  res.status(204).end();
});

/** Archived channels, for the management area only. */
channelsRouter.get("/archived/list", requireRole(CAN_DELETE), async (_req, res) => {
  const { data, error } = await supabase
    .from("channels")
    .select(CHANNEL_COLUMNS + ", archived_at")
    .not("archived_at", "is", null)
    .order("archived_at", { ascending: false });

  if (error) return fail(res, 500, "Impossible de charger les archives.", error);
  res.json(data);
});
