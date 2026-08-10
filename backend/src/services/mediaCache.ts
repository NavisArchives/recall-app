import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, stat, unlink, utimes, writeFile } from "node:fs/promises";
import path from "node:path";
import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";

/**
 * On-disk cache of the media files.
 *
 * The display sits in Christine's living room and has to keep working when the
 * internet does not. Because it runs the backend on the same machine, caching
 * here is enough: a photo fetched once is served from disk from then on, with
 * no round trip and no dependency on Supabase being reachable.
 *
 * Caching the bytes rather than the link is what makes this work — signed URLs
 * expire after an hour, so a cached URL would break. Storage paths are
 * server-generated UUIDs that are never reused, so a cached file can never go
 * stale and needs no invalidation.
 */

const CACHE_DIR = path.resolve(process.cwd(), ".cache/media");
const MAX_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB

/** Flat filename from the storage path, so nested paths need no directories. */
function cacheKey(bucket: string, storagePath: string): string {
  const hash = createHash("sha256").update(`${bucket}/${storagePath}`).digest("hex");
  const extension = path.extname(storagePath) || "";
  return `${hash}${extension}`;
}

async function ensureDir() {
  await mkdir(CACHE_DIR, { recursive: true });
}

export interface CachedMedia {
  body: Buffer;
  fromCache: boolean;
}

/**
 * Returns the file, reading from disk when possible and falling back to
 * Supabase. A download failure while a cached copy exists is not an error:
 * that is exactly the offline case this exists for.
 */
export async function getMedia(bucket: string, storagePath: string): Promise<CachedMedia | null> {
  /*
   * Only a kiosk keeps bytes (the same line env.ts draws for prefetch).
   *
   * The cache exists because Christine's machine runs this backend in her
   * own living room, and her family's photographs on her own disk is the
   * offline story working as designed. A shared `api` process serves every
   * family, and the same code there quietly accumulated up to 5 GB of
   * customers' media on whatever disk the server happened to have — an
   * on-demand mirror of the product, with none of the storage bucket's
   * access control. So an api process streams through and retains nothing;
   * only a machine that has said "I am a kiosk, and whose" caches.
   */
  if (env.role !== "kiosk") {
    const { data, error } = await supabase.storage.from(bucket).download(storagePath);
    if (error || !data) return null;
    return { body: Buffer.from(await data.arrayBuffer()), fromCache: false };
  }

  await ensureDir();
  const file = path.join(CACHE_DIR, cacheKey(bucket, storagePath));

  try {
    const body = await readFile(file);
    // Touch it so eviction can tell what is actually being looked at.
    const now = new Date();
    void utimes(file, now, now).catch(() => {});
    return { body, fromCache: true };
  } catch {
    // Not cached yet — fall through and fetch it.
  }

  const { data, error } = await supabase.storage.from(bucket).download(storagePath);
  if (error || !data) return null;

  const body = Buffer.from(await data.arrayBuffer());

  // Write to a temporary name first so a crash mid-write cannot leave a
  // truncated file that would then be served as if it were whole.
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, body);
    await rename(temporary, file);
    void evictIfOverBudget().catch(() => {});
  } catch (err) {
    console.error("[cache] could not store", storagePath, err);
    await unlink(temporary).catch(() => {});
  }

  return { body, fromCache: false };
}

/**
 * Removes one file from this machine. Permanent deletion has to reach here:
 * the object can be gone from storage and the row gone from the database, and
 * a copy on this disk would still answer the next request for it.
 */
export async function purgeMedia(bucket: string, storagePath: string): Promise<void> {
  await unlink(path.join(CACHE_DIR, cacheKey(bucket, storagePath))).catch(() => {});
}

/** Drops the least recently read files until the cache is back under budget. */
export async function evictIfOverBudget(): Promise<void> {
  await ensureDir();
  const names = await readdir(CACHE_DIR);

  const files = [];
  let total = 0;

  for (const name of names) {
    if (name.endsWith(".tmp")) continue;
    const full = path.join(CACHE_DIR, name);
    try {
      const info = await stat(full);
      files.push({ full, size: info.size, atime: info.atimeMs });
      total += info.size;
    } catch {
      // Vanished underneath us; nothing to account for.
    }
  }

  if (total <= MAX_BYTES) return;

  files.sort((a, b) => a.atime - b.atime);

  for (const file of files) {
    if (total <= MAX_BYTES) break;
    try {
      await unlink(file.full);
      total -= file.size;
    } catch {
      // Already gone.
    }
  }
}

export async function cacheStats(): Promise<{ files: number; bytes: number; maxBytes: number }> {
  await ensureDir();
  const names = await readdir(CACHE_DIR);

  let bytes = 0;
  let files = 0;

  for (const name of names) {
    if (name.endsWith(".tmp")) continue;
    try {
      bytes += (await stat(path.join(CACHE_DIR, name))).size;
      files += 1;
    } catch {
      // Ignore.
    }
  }

  return { files, bytes, maxBytes: MAX_BYTES };
}

/** True when the file is already on disk, without fetching it. */
export async function isCached(bucket: string, storagePath: string): Promise<boolean> {
  try {
    await stat(path.join(CACHE_DIR, cacheKey(bucket, storagePath)));
    return true;
  } catch {
    return false;
  }
}
