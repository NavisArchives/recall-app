import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireAdmin } from "../middleware/auth.js";
import {
  AUTHOR_COLUMNS,
  CHANNEL_COLUMNS,
  MEDIA_FILE_COLUMNS,
  toPublicAuthor,
} from "../services/dto.js";
import { CHANNEL_MEDIA_BUCKET, removeFromBucket, signUrls } from "../services/media.js";
import { fail } from "../lib/errors.js";
import { RESERVED_CHANNEL_NUMBERS } from "../lib/channelNumbers.js";

export const channelsRouter = Router();

function parseChannelNumber(value: unknown): number | null {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 99) return null;
  if (RESERVED_CHANNEL_NUMBERS.has(number)) return null;
  return number;
}

channelsRouter.get("/", async (_req, res) => {
  // media_count lets the admin dashboard show totals without a second request.
  const { data, error } = await supabase
    .from("channels")
    .select(`${CHANNEL_COLUMNS}, media_files(count)`)
    .order("number");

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
    .select(`${CHANNEL_COLUMNS}, author:authors(${AUTHOR_COLUMNS})`)
    .eq("number", number)
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible de charger le canal.", error);
  if (!channel) return res.status(404).json({ error: "Canal introuvable." });

  const { data: media, error: mediaError } = await supabase
    .from("media_files")
    .select(MEDIA_FILE_COLUMNS)
    .eq("channel_id", channel.id)
    .order("display_order");

  if (mediaError) return fail(res, 500, "Impossible de charger les médias.", mediaError);

  const signed = await signUrls(
    CHANNEL_MEDIA_BUCKET,
    media.map((item) => item.storage_path)
  );

  const { author, ...channelFields } = channel as typeof channel & { author: unknown };

  res.json({
    ...channelFields,
    author: await toPublicAuthor(author as never),
    media: media.map(({ storage_path, ...item }) => ({
      ...item,
      url: signed.get(storage_path) ?? null,
    })),
  });
});

channelsRouter.post("/", requireAdmin, async (req, res) => {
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

channelsRouter.delete("/:id", requireAdmin, async (req, res) => {
  const { data: media, error: mediaError } = await supabase
    .from("media_files")
    .select("storage_path")
    .eq("channel_id", req.params.id);

  if (mediaError) return fail(res, 500, "Impossible de supprimer le canal.", mediaError);

  const { error } = await supabase.from("channels").delete().eq("id", req.params.id);
  if (error) return fail(res, 500, "Impossible de supprimer le canal.", error);

  // Rows cascade on delete; clear their storage objects too so nothing is orphaned.
  await removeFromBucket(
    CHANNEL_MEDIA_BUCKET,
    media.map((item) => item.storage_path)
  ).catch((err) => console.error("[error] Orphaned storage objects", err));

  res.status(204).end();
});
