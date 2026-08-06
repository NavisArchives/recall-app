import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireDevice, requireRole, archiveOf } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE } from "../services/accessCodes.js";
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
  bucket: string,
  archive: string | null
): Promise<{ bucket: string; path: string } | null> {
  let query = supabase.from(table).select(column).eq("id", id);
  // A file belongs to one family. Asking for another's by id gets nothing.
  if (archive) query = query.eq("archive_id", archive);

  const { data, error } = await query.maybeSingle();

  const path = (data as Record<string, string | null> | null)?.[column];

  if (!error && path) {
    // Only recorded once the database has confirmed whose it is. Without an
    // archive there is nothing to record, and an unattributed entry is one the
    // fallback could hand to anybody.
    if (archive) void rememberMedia(id, bucket, path, archive);
    return { bucket, path };
  }

  // The fallback exists for one case only: the database could not be reached,
  // and a photograph already on this disk should still reach her screen.
  //
  // It must never cover the other case. A reachable database that has no such
  // row is not an outage — it is a deletion, and answering it from a local
  // index would keep serving a family's photograph after they removed it.
  if (!error) return null;

  return lookupMedia(id, archive);
}

/**
 * Serves a media file through this backend rather than a signed Supabase URL.
 *
 * The bytes are cached on disk, so the display keeps working with no internet
 * and pages load without a round trip.
 *
 * These are private family photographs, so the response is marked private —
 * never storable by a shared cache — and kept for an hour rather than a year.
 * A path is immutable, but permission to see it is not: an hour bounds how
 * long a browser can keep showing something the family has since deleted.
 */
async function serve(
  res: import("express").Response,
  found: { bucket: string; path: string } | null
) {
  if (!found) return res.status(404).json({ error: "Média introuvable." });

  const file = await getMedia(found.bucket, found.path);
  if (!file) return res.status(503).json({ error: "Média indisponible." });

  res.setHeader("Content-Type", contentTypeFor(found.path));
  res.setHeader("Cache-Control", "private, max-age=3600, must-revalidate");
  res.setHeader("X-Recall-Cache", file.fromCache ? "hit" : "miss");
  res.send(file.body);
}

// Every one of these needs a trusted installation. The display has one and no
// profile, so this is the guard that lets her screen work while still keeping
// the archive off the open internet.
mediaRouter.get("/:id/file", requireDevice, async (req, res) => {
  await serve(res, await resolve(req.params.id, "media_files", "storage_path", CHANNEL_MEDIA_BUCKET, archiveOf(req)));
});

/** Profile photos, shown beside a memory and in the profile chooser. */
mediaRouter.get("/person/:id/photo", requireDevice, async (req, res) => {
  await serve(
    res,
    await resolve(req.params.id, "people", "profile_picture_path", PROFILE_PICTURES_BUCKET, archiveOf(req))
  );
});

/** The illustrations on the step-by-step guide. */
mediaRouter.get("/step-item/:id/image", requireDevice, async (req, res) => {
  await serve(
    res,
    await resolve(req.params.id, "step_items", "image_path", CHANNEL_MEDIA_BUCKET, archiveOf(req))
  );
});

/** Operational detail about this machine — an administrator's business. */
mediaRouter.get("/cache/stats", requireRole(CAN_MANAGE_PEOPLE), async (_req, res) => {
  res.json(await cacheStats());
});
