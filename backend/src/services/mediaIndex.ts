import { readSnapshot, saveSnapshot } from "./snapshot.js";

/**
 * Remembers which file each media id points at.
 *
 * The bytes being on disk is not enough to serve them: the route still has to
 * turn an id into a storage path, and that lookup lives in Supabase. Offline
 * that lookup fails and a perfectly good cached photo would 503. This keeps a
 * local copy of the mapping so the cache is actually reachable.
 *
 * Entries are immutable — a media id always refers to the same object — so
 * this only ever grows and never needs invalidating.
 */

type Entry = { bucket: string; path: string };
type Index = Record<string, Entry>;

const SNAPSHOT = "media-index";

let cache: Index | null = null;
let writeScheduled = false;

async function load(): Promise<Index> {
  if (cache) return cache;
  const stored = await readSnapshot<Index>(SNAPSHOT);
  cache = stored?.data ?? {};
  return cache;
}

/** Batches writes: prefetch adds hundreds of entries in a tight loop. */
function scheduleWrite() {
  if (writeScheduled) return;
  writeScheduled = true;

  setTimeout(() => {
    writeScheduled = false;
    if (cache) void saveSnapshot(SNAPSHOT, cache);
  }, 1000).unref?.();
}

export async function rememberMedia(id: string, bucket: string, path: string): Promise<void> {
  const index = await load();
  if (index[id]?.path === path) return;

  index[id] = { bucket, path };
  scheduleWrite();
}

export async function lookupMedia(id: string): Promise<Entry | null> {
  return (await load())[id] ?? null;
}
