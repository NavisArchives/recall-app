import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requirePlatformOwner } from "../middleware/auth.js";
import {
  OWNER_ACTIVITY_COLUMNS,
  OWNER_CHANNEL_COLUMNS,
  OWNER_FAMILY_COLUMNS,
  OWNER_INSTALLATION_COLUMNS,
  OWNER_MEDIA_COLUMNS,
  OWNER_PERSON_COLUMNS,
  OWNER_VISIT_COLUMNS,
} from "../services/dto.js";

/**
 * The platform owner's dashboard (M55) — information, never content.
 *
 * This is the **single sanctioned exception** to per-archive scoping in the
 * whole codebase: aggregating across families is the entire point of the
 * page. That is exactly why every route here sits behind
 * `requirePlatformOwner`, why all three are `GET`, and why the columns they
 * may read are named constants in `dto.ts` rather than written inline.
 * Nothing else may copy this pattern; a route that needs family data and is
 * not this page must filter on `archiveId` like everything else.
 *
 * The boundary is structural, not a matter of what the page happens to
 * render. These queries select ids, counts, timestamps and the family's own
 * account email. They cannot return a channel title, a member's name, a
 * media path or a memory, because they never ask for one.
 *
 * There is also no owner override anywhere else: `platform_owner` satisfies
 * none of the media routes' checks, so the owner's own session is refused
 * another family's pictures exactly like any other stranger's would be.
 */
export const ownerRouter = Router();

ownerRouter.use(requirePlatformOwner());

/** Newest of several timestamps, ignoring the ones that are absent. */
function latest(...times: (string | null | undefined)[]): string | null {
  const real = times.filter((t): t is string => !!t);
  if (real.length === 0) return null;
  return real.reduce((a, b) => (a > b ? a : b));
}

/** Counts one column of rows into a map keyed by archive. */
function tally(rows: { archive_id: string | null }[] | null) {
  const counts = new Map<string, number>();
  for (const row of rows ?? []) {
    if (!row.archive_id) continue;
    counts.set(row.archive_id, (counts.get(row.archive_id) ?? 0) + 1);
  }
  return counts;
}

/** Newest timestamp per archive. */
function newest(rows: (Record<string, unknown> & { archive_id: string | null })[] | null, field: string) {
  const times = new Map<string, string>();
  for (const row of rows ?? []) {
    const at = row[field] as string | null;
    if (!row.archive_id || !at) continue;
    const current = times.get(row.archive_id);
    if (!current || at > current) times.set(row.archive_id, at);
  }
  return times;
}

/**
 * One row per family: who they are, how big they are, whether anyone is
 * actually using it.
 */
ownerRouter.get("/families", async (_req, res) => {
  const [families, people, channels, media, installations, activity, visits] = await Promise.all([
    supabase.from("families").select(OWNER_FAMILY_COLUMNS).order("created_at"),
    supabase.from("people").select(OWNER_PERSON_COLUMNS),
    supabase.from("channels").select(OWNER_CHANNEL_COLUMNS),
    supabase.from("media_files").select(OWNER_MEDIA_COLUMNS),
    supabase.from("installations").select(OWNER_INSTALLATION_COLUMNS),
    supabase.from("activity_log").select(OWNER_ACTIVITY_COLUMNS),
    supabase.from("channel_visits").select(OWNER_VISIT_COLUMNS),
  ]);

  if (families.error) {
    return res.status(200).json({ families: [], database: "down" });
  }

  const memberCount = tally(people.data);
  const channelCount = tally(channels.data);
  const mediaCount = tally(media.data);

  /*
   * `last_activity` is the max across all three, not whichever one was
   * convenient. A family that only ever watches leaves rows in
   * `channel_visits`; one that only ever uploads leaves them in
   * `media_files`; management leaves them in `activity_log`. Reading one
   * source would report a living family as idle.
   */
  const lastVisit = newest(visits.data, "started_at");
  const lastAction = newest(activity.data, "created_at");
  const lastUpload = newest(media.data, "created_at");

  const rows = (families.data ?? []).map((family) => {
    const archive = family.archive_id as string | null;
    const screens = (installations.data ?? []).filter(
      (i) => i.archive_id === archive && !i.revoked_at
    );
    const trusted = screens.find((i) => i.is_trusted);

    return {
      archive_id: archive,
      family_name: family.display_name,
      email: family.email,
      created_at: family.created_at,
      is_platform_owner: family.platform_owner === true,
      members: archive ? (memberCount.get(archive) ?? 0) : 0,
      channels: archive ? (channelCount.get(archive) ?? 0) : 0,
      media_files: archive ? (mediaCount.get(archive) ?? 0) : 0,
      // Not knowable yet: nothing records a file's size. A seam, like
      // subscription below, rather than a fabricated number.
      storage_bytes: null,
      last_activity: archive
        ? latest(lastVisit.get(archive), lastAction.get(archive), lastUpload.get(archive))
        : null,
      screen_paired: !!trusted,
      screen_last_seen: trusted?.last_used_at ?? null,
      // The billing seam. The column exists so the page needs no redesign
      // when pricing lands.
      subscription: "—",
    };
  });

  res.json({ families: rows, database: "up" });
});

/**
 * Is the platform itself alright?
 *
 * Answered live, never cached, and — importantly — this route does not error
 * when the database is unreachable. A health check that 500s during an
 * outage tells you nothing you did not already know and takes the page down
 * with it; the outage *is* the answer, so it is reported as one.
 */
ownerRouter.get("/health", async (_req, res) => {
  const { error } = await supabase.from("families").select("id").limit(1);

  if (error) {
    return res.json({
      database: "down",
      families: null,
      errors_24h: null,
      storage: null,
    });
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [{ count: families }, { count: errors }] = await Promise.all([
    supabase.from("families").select("id", { count: "exact", head: true }),
    supabase
      .from("activity_log")
      .select("id", { count: "exact", head: true })
      .eq("action_type", "error")
      .gte("created_at", since),
  ]);

  res.json({
    database: "up",
    families: families ?? 0,
    errors_24h: errors ?? 0,
    // Both buckets are private and nothing records a file's size, so total
    // storage is not answerable from here today.
    storage: null,
  });
});

/**
 * What has happened lately, newest first.
 *
 * Sourced from records that already exist. Founding invitations (M44) are
 * not built yet, so the feed simply has fewer kinds of thing in it — no new
 * event plumbing is added here for events that cannot happen.
 */
ownerRouter.get("/events", async (_req, res) => {
  const [families, installations] = await Promise.all([
    supabase.from("families").select(OWNER_FAMILY_COLUMNS).order("created_at", { ascending: false }).limit(50),
    supabase
      .from("installations")
      .select(OWNER_INSTALLATION_COLUMNS)
      .order("last_used_at", { ascending: false })
      .limit(50),
  ]);

  if (families.error) return res.json({ events: [], database: "down" });

  const events = [
    ...(families.data ?? []).map((f) => ({
      kind: "family_created" as const,
      at: f.created_at as string,
      archive_id: f.archive_id as string | null,
      detail: f.display_name as string,
    })),
    ...(installations.data ?? [])
      .filter((i) => i.is_trusted && i.last_used_at)
      .map((i) => ({
        kind: "screen_paired" as const,
        at: i.last_used_at as string,
        archive_id: i.archive_id as string | null,
        detail: "Trusted screen",
      })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 50);

  res.json({ events, database: "up" });
});
