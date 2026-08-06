import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";
import { requireRole, requireDevice, requireArchive } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE } from "../services/accessCodes.js";
import {
  PROFILE_PICTURES_BUCKET,
  buildStoragePath,
  signUrl,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { upload } from "../middleware/upload.js";
import { fail } from "../lib/errors.js";
import { logActivity, actorName } from "../services/activityLog.js";

export const settingsRouter = Router();

const COLUMNS =
  "display_name, full_name, birth_date, residence, preferred_language, care_since, important_anchors, note, photo_path";

/** The person the archive is for. Shown at the top of every admin view. */
settingsRouter.get("/", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("settings")
    .select(COLUMNS)
    .eq("archive_id", archive)
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible de charger le profil.", error);
  if (!data) return res.json(null);

  const { photo_path, ...rest } = data;
  res.json({ ...rest, photo_url: await signUrl(PROFILE_PICTURES_BUCKET, photo_path) });
});

settingsRouter.put("/", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const {
    display_name,
    full_name,
    birth_date,
    residence,
    preferred_language,
    care_since,
    important_anchors,
    note,
  } = req.body;

  if (display_name !== undefined && (typeof display_name !== "string" || !display_name.trim())) {
    return res.status(400).json({ error: "Le prénom affiché est obligatoire." });
  }

  const { data, error } = await supabase
    .from("settings")
    .update({
      ...(display_name !== undefined && { display_name: display_name.trim() }),
      ...(full_name !== undefined && { full_name: full_name || null }),
      ...(birth_date !== undefined && { birth_date: birth_date || null }),
      ...(residence !== undefined && { residence: residence || null }),
      ...(preferred_language !== undefined && { preferred_language: preferred_language || null }),
      ...(care_since !== undefined && { care_since: care_since || null }),
      ...(important_anchors !== undefined && { important_anchors: important_anchors || null }),
      ...(note !== undefined && { note: note || null }),
      updated_at: new Date().toISOString(),
    })
    .eq("archive_id", archive)
    .select(COLUMNS)
    .single();

  if (error) return fail(res, 500, "Impossible d'enregistrer le profil.", error);

  logActivity(req.profile, "profile_edited", `${actorName(req.profile)} updated Christine's profile`);

  const { photo_path, ...rest } = data;
  res.json({ ...rest, photo_url: await signUrl(PROFILE_PICTURES_BUCKET, photo_path) });
});

/**
 * How the app sends mail, for the settings page to show. The address only —
 * the App Password never leaves the server.
 */
settingsRouter.get("/email", requireRole(CAN_MANAGE_PEOPLE), (_req, res) => {
  res.json({ from: env.emailFrom || null, configured: !!(env.emailUser && env.emailPass) });
});

/** Replaces the subject's photo, shown on her profile and the admin card. */
settingsRouter.post(
  "/photo",
  requireRole(CAN_MANAGE_PEOPLE),
  upload.single("photo"),
  async (req, res) => {
    const archive = requireArchive(req, res);
    if (!archive) return;
    if (!req.file) return res.status(400).json({ error: "No photo was provided." });

    const verified = await verifyFile(req.file.buffer, "image");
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

    logActivity(req.profile, "profile_edited", `${actorName(req.profile)} changed Christine's photo`);
    res.json({ photo_url: await signUrl(PROFILE_PICTURES_BUCKET, photo_path) });
  }
);
