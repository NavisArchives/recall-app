import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { upload } from "../middleware/upload.js";
import { requireAdmin, hasValidSession } from "../middleware/auth.js";
import {
  AUTHOR_COLUMNS,
  AUTHOR_ADMIN_COLUMNS,
  toPublicAuthor,
  toPublicAuthors,
} from "../services/dto.js";
import {
  PROFILE_PICTURES_BUCKET,
  buildStoragePath,
  removeFromBucket,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { fail } from "../lib/errors.js";

export const authorsRouter = Router();

// Contact details are only selected for an authenticated admin; the public
// display never receives email or phone numbers.
authorsRouter.get("/", async (req, res) => {
  const columns = hasValidSession(req) ? AUTHOR_ADMIN_COLUMNS : AUTHOR_COLUMNS;

  // The column list is chosen at runtime, which Supabase's static select parser
  // cannot narrow, so the row shape is asserted here instead.
  const { data, error } = await supabase.from("authors").select(columns).order("name");
  if (error) return fail(res, 500, "Impossible de charger les auteurs.", error);

  res.json(await toPublicAuthors(data as unknown as Record<string, unknown>[]));
});

authorsRouter.post("/", requireAdmin, upload.single("profile_picture"), async (req, res) => {
  const { name, relationship, email, contact_number, description, birthday } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Le nom est obligatoire." });
  }

  let profile_picture_path: string | null = null;

  if (req.file) {
    const verified = await verifyFile(req.file.buffer, "image");
    if (!verified) {
      return res.status(400).json({ error: "Image invalide ou format non pris en charge." });
    }

    profile_picture_path = buildStoragePath("authors", verified.extension);
    try {
      await uploadToBucket(PROFILE_PICTURES_BUCKET, profile_picture_path, verified);
    } catch (err) {
      return fail(res, 500, "Échec du téléversement de la photo.", err);
    }
  }

  const { data, error } = await supabase
    .from("authors")
    .insert({
      name: name.trim(),
      relationship: relationship || null,
      email: email || null,
      contact_number: contact_number || null,
      description: description || null,
      birthday: birthday || null,
      profile_picture_path,
    })
    .select(AUTHOR_ADMIN_COLUMNS)
    .single();

  if (error) {
    if (profile_picture_path) {
      await removeFromBucket(PROFILE_PICTURES_BUCKET, [profile_picture_path]).catch(() => {});
    }
    return fail(res, 500, "Impossible de créer l'auteur.", error);
  }

  res.status(201).json(await toPublicAuthor(data));
});
