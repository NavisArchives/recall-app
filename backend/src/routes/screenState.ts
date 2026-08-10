import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireDevice, requireArchive } from "../middleware/auth.js";
import { screenNow } from "../services/streams.js";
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

  // The liveness rule ("on" only while watched, silent after five minutes)
  // lives in `screenNow` since M103, shared with the subject and device
  // streams — one rule, wherever "on screen" is said.
  try {
    const screen = await screenNow(archive);
    res.json({
      current_channel_number: screen.channel_number,
      screen_synced_at: screen.synced_at,
      last_channel_number: screen.last_channel_number,
      last_seen_at: screen.last_seen_at,
      // The display's own label, for the pre-auth pill (M146).
      display_name: screen.display_name,
    });
  } catch (err) {
    fail(res, 500, "The screen state could not be read.", err);
  }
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
