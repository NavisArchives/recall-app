import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireDevice, requireDeviceOrChooser, requireRole, archiveOf } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE } from "../services/accessCodes.js";
import { CHANNEL_MEDIA_BUCKET, PROFILE_PICTURES_BUCKET } from "../services/media.js";
import { openMedia, cacheStats } from "../services/mediaCache.js";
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
  /*
    The voice formats (051). Without these a recording served as
    application/octet-stream — Chrome shrugs and plays it, Safari can refuse
    to, and the difference would surface as "the voice message works on the
    laptop and not on the iPad", which is the worst kind of bug report.
    Found by the night sweep, not by a browser, which is the reason the
    sweep exists.
  */
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".opus": "audio/opus",
  ".wav": "audio/wav",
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
  /*
   * A caller with no archive resolves nothing (M152 / F50).
   *
   * The platform owner's session carries a null archive by design — its
   * family owns none — and by rule it reaches no family's content. Without
   * this line the query below scoped by id alone whenever the archive was
   * null, so `/api/media/person/:id/photo` served any household's face to
   * that one credential. The sibling `lookupMedia` already opens this way;
   * the two resolvers agreeing is the fix. Refusing here rather than at the
   * route guards every caller of `resolve()`, present and future, and the
   * null answer is the same 404 a genuinely missing id gets — no oracle.
   */
  if (!archive) return null;

  const query = supabase.from(table).select(column).eq("id", id).eq("archive_id", archive);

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
  if (!found) return res.status(404).json({ error: "Media not found." });

  const file = await openMedia(found.bucket, found.path);
  if (!file) return res.status(503).json({ error: "Media unavailable." });

  res.setHeader("Content-Type", contentTypeFor(found.path));
  res.setHeader("Cache-Control", "private, max-age=3600, must-revalidate");
  res.setHeader("X-Recall-Cache", file.fromCache ? "hit" : "miss");
  if (file.size !== undefined) res.setHeader("Content-Length", String(file.size));

  /*
   * Piped, not buffered. A 50 MB video used to become 50 MB of process memory
   * on its way out, once per viewer at the same time.
   *
   * Two failure modes to close, both after the headers have gone: the source
   * can die mid-file, and the viewer can navigate away. Once bytes are on the
   * wire there is no status code left to send, so the honest end is to drop
   * the connection — a truncated response the browser can detect — and to let
   * go of the read either way, because a stream nobody is draining holds its
   * slot open.
   */
  file.stream.on("error", (err) => {
    console.error("[media] stream failed mid-response:", err);
    res.destroy();
  });
  res.on("close", () => file.stream.destroy());

  file.stream.pipe(res);
}

// Every one of these needs a trusted installation. The display has one and no
// profile, so this is the guard that lets her screen work while still keeping
// the archive off the open internet.
mediaRouter.get("/:id/file", requireDevice, async (req, res) => {
  await serve(res, await resolve(req.params.id, "media_files", "storage_path", CHANNEL_MEDIA_BUCKET, archiveOf(req)));
});

/**
 * Profile photos, shown beside a memory and in the profile chooser.
 *
 * Chooser-stage on purpose: the family chooser draws these faces before any
 * PIN has been entered, and a face on the front door is what the password
 * alone is allowed to see. Still scoped to the session's own archive.
 */
mediaRouter.get("/person/:id/photo", requireDeviceOrChooser, async (req, res) => {
  await serve(
    res,
    await resolve(req.params.id, "people", "profile_picture_path", PROFILE_PICTURES_BUCKET, archiveOf(req))
  );
});

/**
 * The subject's own portrait, from her settings row.
 *
 * The offline twin of `resolve()`, for the one photo that lives on `settings`
 * rather than a row with an id (M173). M165 closed the signed-URL leak but
 * served this through a bare read, so her face — loaded on every kiosk page —
 * lost the local-cache fallback the rest of her screen has and would blank
 * during a Supabase outage, on the one screen the fallback exists for. This
 * caches the path under a namespaced key and reads it back when the database
 * cannot be reached, keeping the M152 posture: a null archive resolves
 * nothing, and a reachable-but-empty read is a deletion (serve nothing), not
 * an outage (serve the last known face).
 */
async function resolveSubjectPhoto(
  archive: string | null
): Promise<{ bucket: string; path: string } | null> {
  if (!archive) return null;
  // Namespaced so the archive id can never collide with a media id in the
  // shared offline index; `lookupMedia` still checks the archive matches.
  const key = `subject:${archive}`;

  const { data, error } = await supabase
    .from("settings")
    .select("photo_path")
    .eq("archive_id", archive)
    .maybeSingle();

  const path = (data as { photo_path?: string | null } | null)?.photo_path;
  if (!error && path) {
    void rememberMedia(key, PROFILE_PICTURES_BUCKET, path, archive);
    return { bucket: PROFILE_PICTURES_BUCKET, path };
  }
  // Reachable database, no photo: unset or removed — not an outage.
  if (!error) return null;

  const entry = await lookupMedia(key, archive);
  return entry ? { bucket: entry.bucket, path: entry.path } : null;
}

mediaRouter.get("/subject/photo", requireDeviceOrChooser, async (req, res) => {
  await serve(res, await resolveSubjectPhoto(archiveOf(req)));
});

/** Operational detail about this machine — an administrator's business. */
mediaRouter.get("/cache/stats", requireRole(CAN_MANAGE_PEOPLE), async (_req, res) => {
  res.json(await cacheStats());
});
