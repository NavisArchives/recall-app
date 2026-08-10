import type { Request, Response, NextFunction } from "express";
import multer from "multer";

/**
 * Refused because the request as a whole grew past the budget — a different
 * fact than one file being too large, and reported as its own error so the
 * handler in app.ts can say so.
 */
export class UploadBudgetExceededError extends Error {
  readonly status = 413;
  constructor() {
    super("Upload budget exceeded.");
  }
}

/**
 * The bounds the per-file limits cannot provide.
 *
 * Multer's limits are per file and per count, so one request could still
 * lawfully buffer 20 × 50 MB — and a handful of those together would take the
 * process down, which turns an upload form into a denial-of-service tool
 * against a screen a family depends on. Three gates close that:
 *
 * A **counted total per request**: the storage engine below counts every byte
 * as it is parsed and aborts the request the moment the running total passes
 * the budget. Counting during parsing is the load-bearing part — a chunked
 * request declares no Content-Length, so a declared-size check alone is a
 * gate an attacker simply walks around.
 *
 * A **declared-size early refusal**: when Content-Length *is* present and
 * already over budget, the request is refused before any byte is read.
 *
 * A **concurrency ceiling**: only a few multipart requests buffer at once;
 * the rest are asked to retry rather than queued into memory. The ceiling is
 * per process — replicas each carry their own, so total worst-case memory
 * scales with replica count and the deployment must size accordingly.
 *
 * The honest endgame is streaming uploads that never hold whole files in
 * memory; until then these keep the worst case survivable.
 */
export const MAX_REQUEST_BYTES = 200 * 1024 * 1024;
const MAX_CONCURRENT_UPLOADS = 4;

/** Bytes parsed so far, per request — all of a request's files share one budget. */
const parsedBytes = new WeakMap<Request, number>();

/**
 * multer's memory storage, with an aggregate meter. Identical behaviour under
 * the budget: the file arrives as `buffer`, nothing touches disk.
 */
export const boundedMemoryStorage: multer.StorageEngine = {
  _handleFile(req, file, cb) {
    const chunks: Buffer[] = [];
    let failed = false;

    file.stream.on("data", (chunk: Buffer) => {
      if (failed) return;
      const total = (parsedBytes.get(req) ?? 0) + chunk.length;
      parsedBytes.set(req, total);
      if (total > MAX_REQUEST_BYTES) {
        failed = true;
        chunks.length = 0;
        cb(new UploadBudgetExceededError());
        return;
      }
      chunks.push(chunk);
    });
    file.stream.on("error", (err) => {
      if (failed) return;
      failed = true;
      cb(err);
    });
    file.stream.on("end", () => {
      if (failed) return;
      const buffer = Buffer.concat(chunks);
      cb(null, { buffer, size: buffer.length });
    });
  },

  _removeFile(_req, file, cb) {
    // Memory storage: dropping the reference is the removal.
    delete (file as Partial<Express.Multer.File>).buffer;
    cb(null);
  },
};

export const upload = multer({
  storage: boundedMemoryStorage,
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 20,
    fields: 20,
  },
});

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
