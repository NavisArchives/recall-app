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
      live: screen.live,
      current_channel_number: screen.channel_number,
      // Which photograph is up (040) — null together when not reported,
      // and always null while the screen is not live.
      photo_index: screen.photo_index,
      photo_count: screen.photo_count,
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

  /*
    The photo position (040). Optional and paired: the display sends
    `photo_index`/`photo_count` as it advances, or neither. One without the
    other, an index outside the count, or a non-integer is a malformed
    report and refused — the database's coherence constraint would refuse
    it anyway, but a 400 names the caller's mistake where a 500 would hide
    it. Absent fields clear the position: a report that only names a channel
    means "position unknown", never "still photo 4" — the stale answer is
    worse than none.
  */
  const rawIndex = req.body?.photo_index;
  const rawCount = req.body?.photo_count;
  const hasPosition = rawIndex !== undefined && rawIndex !== null;
  const hasCount = rawCount !== undefined && rawCount !== null;
  if (hasPosition !== hasCount) {
    return res.status(400).json({ error: "Photo position needs both index and count." });
  }
  const photoIndex = hasPosition ? Number(rawIndex) : null;
  const photoCount = hasCount ? Number(rawCount) : null;
  if (
    photoIndex !== null &&
    photoCount !== null &&
    (!Number.isInteger(photoIndex) ||
      !Number.isInteger(photoCount) ||
      photoIndex < 0 ||
      photoCount < 1 ||
      photoIndex >= photoCount)
  ) {
    return res.status(400).json({ error: "Photo position must sit inside its count." });
  }

  const { error } = await supabase
    .from("settings")
    .update({
      current_channel_number: number,
      current_photo_index: photoIndex,
      current_photo_count: photoCount,
      screen_synced_at: new Date().toISOString(),
    })
    .eq("archive_id", archive);

  if (error) return fail(res, 500, "The screen state could not be saved.", error);
  res.status(204).end();
});
