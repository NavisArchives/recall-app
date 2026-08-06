import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireDevice, requireArchive } from "../middleware/auth.js";
import { fail } from "../lib/errors.js";

export const screenStateRouter = Router();

/**
 * What Christine's screen is showing right now.
 *
 * The display reports it as each channel opens; the dashboard polls it to
 * mark one shelf card ON SCREEN. Reported by the trusted machine rather
 * than a signed-in person — nobody is signed in at her screen.
 */
screenStateRouter.get("/", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const [{ data, error }, { data: lastVisit }] = await Promise.all([
    supabase
      .from("settings")
      .select("current_channel_number, screen_synced_at")
      .eq("archive_id", archive)
      .maybeSingle(),
    supabase
      .from("channel_visits")
      .select("channel_number, started_at")
      .eq("archive_id", archive)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (error) return fail(res, 500, "The screen state could not be read.", error);

  // The screen is only "on" while it is being watched; after a few minutes
  // of silence the dashboard should say what she saw last, not what is
  // technically still loaded.
  const syncedAt = data?.screen_synced_at ? new Date(data.screen_synced_at).getTime() : 0;
  const live = Date.now() - syncedAt < 5 * 60 * 1000;

  res.json({
    current_channel_number: live ? (data?.current_channel_number ?? null) : null,
    screen_synced_at: data?.screen_synced_at ?? null,
    last_channel_number: lastVisit?.channel_number ?? data?.current_channel_number ?? null,
    last_seen_at: lastVisit?.started_at ?? null,
  });
});

screenStateRouter.post("/", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const raw = req.body?.number;
  const number = raw === null ? null : Number(raw);

  if (number !== null && (!Number.isInteger(number) || number < 0 || number > 99)) {
    return res.status(400).json({ error: "Invalid channel number." });
  }

  const { error } = await supabase
    .from("settings")
    .update({
      current_channel_number: number,
      screen_synced_at: new Date().toISOString(),
    })
    .eq("archive_id", archive);

  if (error) return fail(res, 500, "The screen state could not be saved.", error);
  res.status(204).end();
});
