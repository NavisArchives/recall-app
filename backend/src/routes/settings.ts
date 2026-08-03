import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE } from "../services/accessCodes.js";
import { PROFILE_PICTURES_BUCKET, signUrl } from "../services/media.js";
import { fail } from "../lib/errors.js";

export const settingsRouter = Router();

const COLUMNS =
  "display_name, full_name, birth_date, residence, preferred_language, care_since, note, photo_path";

/** The person the archive is for. Shown at the top of every admin view. */
settingsRouter.get("/", async (_req, res) => {
  const { data, error } = await supabase.from("settings").select(COLUMNS).maybeSingle();

  if (error) return fail(res, 500, "Impossible de charger le profil.", error);
  if (!data) return res.json(null);

  const { photo_path, ...rest } = data;
  res.json({ ...rest, photo_url: await signUrl(PROFILE_PICTURES_BUCKET, photo_path) });
});

settingsRouter.put("/", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { display_name, full_name, birth_date, residence, preferred_language, care_since, note } =
    req.body;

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
      ...(note !== undefined && { note: note || null }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", true)
    .select(COLUMNS)
    .single();

  if (error) return fail(res, 500, "Impossible d'enregistrer le profil.", error);

  const { photo_path, ...rest } = data;
  res.json({ ...rest, photo_url: await signUrl(PROFILE_PICTURES_BUCKET, photo_path) });
});
