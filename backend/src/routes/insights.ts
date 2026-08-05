import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE } from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";

export const insightsRouter = Router();

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

/**
 * What the archive can say about how it is used.
 *
 * Deliberately descriptive: how long the screen was awake, which memories
 * were opened, which were not. Nothing here scores Christine, and nothing
 * is inferred beyond what was measured — a channel nobody opened is quiet,
 * not forgotten.
 */
insightsRouter.get("/", requireRole(CAN_MANAGE_PEOPLE), async (_req, res) => {
  const week = daysAgo(7);
  const month = daysAgo(30);

  const [{ data: weekSessions }, { data: weekVisits }, { data: monthVisits }, { data: channels }] =
    await Promise.all([
      supabase.from("device_sessions").select("id, duration_seconds").gte("started_at", week),
      supabase.from("channel_visits").select("id, channel_id").gte("started_at", week),
      supabase
        .from("channel_visits")
        .select("channel_id, channel_number, duration_seconds, entry_method")
        .gte("started_at", month),
      supabase.from("channels").select("id, number, title").is("archived_at", null).order("number"),
    ]);

  const sessions = weekSessions ?? [];
  const visitsThisWeek = weekVisits ?? [];
  const visits = monthVisits ?? [];
  const liveChannels = channels ?? [];

  const totals = new Map<string, { seconds: number; visits: number }>();
  for (const visit of visits) {
    if (!visit.channel_id) continue;
    const entry = totals.get(visit.channel_id) ?? { seconds: 0, visits: 0 };
    entry.seconds += visit.duration_seconds ?? 0;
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
      seconds: sessions.reduce((sum, s) => sum + (s.duration_seconds ?? 0), 0),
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
insightsRouter.get("/health", requireRole(CAN_MANAGE_PEOPLE), async (_req, res) => {
  const { error } = await supabase.from("device_sessions").select("id").limit(1);
  if (error) return fail(res, 500, "Usage data is unavailable.", error);
  res.json({ ok: true });
});
