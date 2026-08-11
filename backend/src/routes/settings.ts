import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";
import { requireRole, requireDevice, requireArchive } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE, CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import {
  PROFILE_PICTURES_BUCKET,
  buildStoragePath,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { readUpload, upload, uploadGate } from "../middleware/upload.js";
import { fail } from "../lib/errors.js";
import { logActivity, actorName } from "../services/activityLog.js";

export const settingsRouter = Router();

const COLUMNS =
  "display_name, full_name, birth_date, residence, note, photo_path";

/**
 * Whose archive this is, for the activity log (M120/F35).
 *
 * These lines used to say "Christine's profile" in every family's log,
 * because the first archive's subject was written into the sentence as a
 * constant. Every family that has joined since read another household's
 * name in their own history. The subject is a row in *their* archive; the
 * log asks the row.
 *
 * "the subject" is the fallback rather than any name — a log line that
 * cannot name the person should say so, not guess.
 */
async function subjectPossessive(archive: string): Promise<string> {
  const { data } = await supabase
    .from("settings")
    .select("display_name, full_name")
    .eq("archive_id", archive)
    .maybeSingle();
  const name = (data?.full_name || data?.display_name || "").trim();
  return name ? `${name}'s` : "the subject's";
}

/** The person the archive is for. Shown at the top of every admin view. */
settingsRouter.get("/", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("settings")
    .select(COLUMNS)
    .eq("archive_id", archive)
    .maybeSingle();

  if (error) return fail(res, 500, "The profile could not be loaded.", error);
  if (!data) return res.json(null);

  const { photo_path, ...rest } = data;
  res.json({ ...rest, photo_url: photo_path ? `${env.publicUrl}/api/media/subject/photo` : null });
});

settingsRouter.put("/", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const {
    display_name,
    full_name,
    birth_date,
    residence,
    note,
  } = req.body;

  if (display_name !== undefined && (typeof display_name !== "string" || !display_name.trim())) {
    return res.status(400).json({ error: "The display name is required." });
  }

  const { data, error } = await supabase
    .from("settings")
    .update({
      ...(display_name !== undefined && { display_name: display_name.trim() }),
      ...(full_name !== undefined && { full_name: full_name || null }),
      ...(birth_date !== undefined && { birth_date: birth_date || null }),
      ...(residence !== undefined && { residence: residence || null }),
      ...(note !== undefined && { note: note || null }),
      updated_at: new Date().toISOString(),
    })
    .eq("archive_id", archive)
    .select(COLUMNS)
    .single();

  if (error) return fail(res, 500, "The profile could not be saved.", error);

  // The row we just wrote already carries the name — no second query.
  const whose = (data.full_name || data.display_name || "").trim();
  logActivity(
    req.profile,
    "profile_edited",
    `${actorName(req.profile)} updated ${whose ? `${whose}'s` : "the subject's"} profile`
  );

  const { photo_path, ...rest } = data;
  res.json({ ...rest, photo_url: photo_path ? `${env.publicUrl}/api/media/subject/photo` : null });
});

/**
 * How the app sends mail, for the settings page to show. The address only —
 * the App Password never leaves the server.
 */
settingsRouter.get("/email", requireRole(CAN_WRITE_CONTENT), (_req, res) => {
  res.json({ from: env.emailFrom || null, configured: !!(env.emailUser && env.emailPass) });
});

/** Replaces the subject's photo, shown on her profile and the admin card. */
settingsRouter.post(
  "/photo",
  requireRole(CAN_MANAGE_PEOPLE),
  uploadGate,
  upload.single("photo"),
  async (req, res) => {
    const archive = requireArchive(req, res);
    if (!archive) return;
    if (!req.file) return res.status(400).json({ error: "No photo was provided." });

    const verified = await verifyFile(await readUpload(req.file), "image");
    if (!verified) {
      return res.status(400).json({ error: "That image format is not supported." });
    }

    const photo_path = buildStoragePath("subject", verified.extension);
    try {
      await uploadToBucket(PROFILE_PICTURES_BUCKET, photo_path, verified);
    } catch (err) {
      return fail(res, 500, "The photo could not be uploaded.", err);
    }

    const { error } = await supabase
      .from("settings")
      .update({ photo_path, updated_at: new Date().toISOString() })
      .eq("archive_id", archive);

    if (error) return fail(res, 500, "The photo could not be saved.", error);

    logActivity(
      req.profile,
      "profile_edited",
      `${actorName(req.profile)} changed ${await subjectPossessive(archive)} photo`
    );
    res.json({ photo_url: photo_path ? `${env.publicUrl}/api/media/subject/photo` : null });
  }
);
