import type { Request, Response, NextFunction } from "express";
import multer from "multer";

// Files are buffered in memory then streamed straight to Supabase Storage —
// nothing is written to local disk. Limits are deliberately tight: memory
// storage means concurrent uploads compete for process memory.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 20,
    fields: 20,
  },
});

/**
 * The bounds the per-file limits cannot provide.
 *
 * Multer's limits are per file and per count, so one request could still
 * lawfully buffer 20 × 50 MB — and a handful of those together would take the
 * process down, which turns an upload form into a denial-of-service tool
 * against a screen a family depends on. Two gates close that:
 *
 * A **total budget per request**: the declared Content-Length is refused above
 * 200 MB — four maximum-size videos, or a couple of hundred photographs, per
 * request. A chunked request that declares nothing still meets multer's own
 * caps, so this is a first gate, not the only one.
 *
 * A **concurrency ceiling**: only a few multipart requests buffer at once;
 * the rest are asked to retry rather than queued into memory. The ceiling
 * bounds worst-case buffered upload memory to roughly ceiling × budget.
 *
 * The honest endgame is streaming uploads that never hold whole files in
 * memory; until then these keep the worst case survivable.
 */
export const MAX_REQUEST_BYTES = 200 * 1024 * 1024;
const MAX_CONCURRENT_UPLOADS = 4;

let activeUploads = 0;

export function uploadGate(req: Request, res: Response, next: NextFunction) {
  const declared = Number(req.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > MAX_REQUEST_BYTES) {
    return res
      .status(413)
      .json({ error: "That upload is too large — send fewer files at once (200 MB per request)." });
  }

  if (activeUploads >= MAX_CONCURRENT_UPLOADS) {
    return res
      .status(429)
      .json({ error: "The server is busy saving other uploads. Try again in a moment." });
  }

  activeUploads += 1;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    activeUploads -= 1;
  };
  res.on("finish", release);
  res.on("close", release);
  next();
}
