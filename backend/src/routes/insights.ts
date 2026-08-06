import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";

export const insightsRouter = Router();

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// The screen sleeps after half an hour of stillness, so that is the longest
// a session or visit left open can honestly be said to have lasted.
const OPEN_CAP_SECONDS = 30 * 60;

/**
 * How long something lasted, including whatever is happening right now: a
 * session still open has no end time, and ignoring it would report an
 * afternoon at her screen as nothing at all.
 */
function elapsed(row: { started_at: string; ended_at?: string | null; duration_seconds?: number | null }): number {
  if (typeof row.duration_seconds === "number") return row.duration_seconds;
  const since = Math.round((Date.now() - new Date(row.started_at).getTime()) / 1000);
  return Math.max(0, Math.min(since, OPEN_CAP_SECONDS));
}

/**
 * What the archive can say about how it is used.
 *
 * Deliberately descriptive: how long the screen was awake, which memories
 * were opened, which were not. Nothing here scores Christine, and nothing
 * is inferred beyond what was measured — a channel nobody opened is quiet,
 * not forgotten.
 */
insightsRouter.get("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const week = daysAgo(7);
  const month = daysAgo(30);

  const [{ data: weekSessions }, { data: weekVisits }, { data: monthVisits }, { data: channels }] =
    await Promise.all([
      supabase.from("device_sessions").select("id, started_at, ended_at, duration_seconds").eq("archive_id", archive).gte("started_at", week),
      supabase.from("channel_visits").select("id, channel_id").eq("archive_id", archive).gte("started_at", week),
      supabase
        .from("channel_visits")
        .select("channel_id, channel_number, started_at, ended_at, duration_seconds, entry_method")
        .eq("archive_id", archive)
        .gte("started_at", month),
      supabase.from("channels").select("id, number, title").eq("archive_id", archive).is("archived_at", null).order("number"),
    ]);

  const sessions = weekSessions ?? [];
  const visitsThisWeek = weekVisits ?? [];
  const visits = monthVisits ?? [];
  const liveChannels = channels ?? [];

  const totals = new Map<string, { seconds: number; visits: number }>();
  for (const visit of visits) {
    if (!visit.channel_id) continue;
    const entry = totals.get(visit.channel_id) ?? { seconds: 0, visits: 0 };
    entry.seconds += elapsed(visit);
    entry.visits += 1;
    totals.set(visit.channel_id, entry);
  }

  const most_visited = liveChannels
    .map((channel) => ({
      id: channel.id,
      number: channel.number,
      title: channel.title,
      seconds: totals.get(channel.id)?.seconds ?? 0,
      visits: totals.get(channel.id)?.visits ?? 0,
    }))
    .filter((row) => row.visits > 0)
    .sort((a, b) => b.seconds - a.seconds || b.visits - a.visits)
    .slice(0, 5);

  const quiet = liveChannels
    .filter((channel) => !totals.has(channel.id))
    .map((channel) => ({ id: channel.id, number: channel.number, title: channel.title }));

  // The reader types the channel number exactly as a person would, so a tag
  // and a keypress are the same event here. Counted together and named for
  // what was actually observed.
  const methodCounts = new Map<string, number>();
  for (const visit of visits) {
    const key = visit.entry_method === "nfc" ? "keyboard" : visit.entry_method || "keyboard";
    methodCounts.set(key, (methodCounts.get(key) ?? 0) + 1);
  }
  const LABELS: Record<string, string> = {
    keyboard: "Number entered",
    overview: "From the overview",
    direct: "Opened directly",
  };
  const entry_methods = [...methodCounts.entries()]
    .map(([key, count]) => ({
      key,
      label: LABELS[key] ?? key,
      count,
      percent: visits.length ? Math.round((count / visits.length) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  res.json({
    week: {
      seconds: sessions.reduce((sum, s) => sum + elapsed(s), 0),
      sessions: sessions.length,
      visits: visitsThisWeek.length,
      channels: new Set(visitsThisWeek.map((v) => v.channel_id).filter(Boolean)).size,
    },
    most_visited,
    quiet,
    entry_methods,
    has_data: sessions.length > 0 || visits.length > 0,
  });
});

/** Kept separate from the read above so a failure there is obvious. */
insightsRouter.get("/health", requireRole(CAN_WRITE_CONTENT), async (_req, res) => {
  const { error } = await supabase.from("device_sessions").select("id").limit(1);
  if (error) return fail(res, 500, "Usage data is unavailable.", error);
  res.json({ ok: true });
});
