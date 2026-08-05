import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { CHANNEL_MEDIA_BUCKET, PROFILE_PICTURES_BUCKET } from "../services/media.js";
import { getMedia, cacheStats } from "../services/mediaCache.js";
import { rememberMedia, lookupMedia } from "../services/mediaIndex.js";

export const mediaRouter = Router();

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
};

function contentTypeFor(storagePath: string): string {
  const dot = storagePath.lastIndexOf(".");
  const extension = dot === -1 ? "" : storagePath.slice(dot).toLowerCase();
  return CONTENT_TYPES[extension] ?? "application/octet-stream";
}

/**
 * Finds which file an id refers to, asking Supabase first and falling back to
 * the local index. Without the fallback a cached photo would still fail
 * offline, because resolving the id is itself a database read.
 */
async function resolve(
  id: string,
  table: string,
  column: string,
  bucket: string
): Promise<{ bucket: string; path: string } | null> {
  const { data, error } = await supabase
    .from(table)
    .select(column)
    .eq("id", id)
    .maybeSingle();

  const path = (data as Record<string, string | null> | null)?.[column];

  if (!error && path) {
    void rememberMedia(id, bucket, path);
    return { bucket, path };
  }

  // Either offline or the row is gone; the index still knows the answer.
  return lookupMedia(id);
}

/**
 * Serves a media file through this backend rather than a signed Supabase URL.
 *
 * The bytes are cached on disk, so the display keeps working with no internet
 * and pages load without a round trip. Storage paths are UUIDs that are never
 * reused, which is why the browser may cache this indefinitely.
 */
async function serve(
  res: import("express").Response,
  found: { bucket: string; path: string } | null
) {
  if (!found) return res.status(404).json({ error: "Média introuvable." });

  const file = await getMedia(found.bucket, found.path);
  if (!file) return res.status(503).json({ error: "Média indisponible." });

  res.setHeader("Content-Type", contentTypeFor(found.path));
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("X-Recall-Cache", file.fromCache ? "hit" : "miss");
  res.send(file.body);
}

mediaRouter.get("/:id/file", async (req, res) => {
  await serve(res, await resolve(req.params.id, "media_files", "storage_path", CHANNEL_MEDIA_BUCKET));
});

/** Profile photos, shown beside a memory and in the profile chooser. */
mediaRouter.get("/person/:id/photo", async (req, res) => {
  await serve(
    res,
    await resolve(req.params.id, "people", "profile_picture_path", PROFILE_PICTURES_BUCKET)
  );
});

/** The illustrations on the step-by-step guide. */
mediaRouter.get("/step-item/:id/image", async (req, res) => {
  await serve(
    res,
    await resolve(req.params.id, "step_items", "image_path", CHANNEL_MEDIA_BUCKET)
  );
});

mediaRouter.get("/cache/stats", async (_req, res) => {
  res.json(await cacheStats());
});
