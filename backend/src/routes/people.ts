import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { upload } from "../middleware/upload.js";
import { requireRole } from "../middleware/auth.js";
import { CAN_READ, CAN_MANAGE_PEOPLE, CAN_DELETE } from "../services/accessCodes.js";
import {
  PERSON_COLUMNS,
  PERSON_ADMIN_COLUMNS,
  toPublicPerson,
  toPublicPeople,
} from "../services/dto.js";
import {
  PROFILE_PICTURES_BUCKET,
  buildStoragePath,
  removeFromBucket,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { fail } from "../lib/errors.js";

export const peopleRouter = Router();

// Contact details are only selected for someone who can manage people; the
// display never receives an email or phone number.
peopleRouter.get("/", requireRole(CAN_READ), async (req, res) => {
  const canManage = CAN_MANAGE_PEOPLE.includes(req.session!.role);
  const columns = canManage ? PERSON_ADMIN_COLUMNS : PERSON_COLUMNS;

  const { data, error } = await supabase
    .from("people")
    .select(columns)
    .is("archived_at", null)
    .order("name");

  if (error) return fail(res, 500, "Impossible de charger les proches.", error);
  res.json(await toPublicPeople(data as unknown as Record<string, unknown>[]));
});

peopleRouter.get("/:id", requireRole(CAN_READ), async (req, res) => {
  const canManage = CAN_MANAGE_PEOPLE.includes(req.session!.role);
  const columns = canManage ? PERSON_ADMIN_COLUMNS : PERSON_COLUMNS;

  const { data, error } = await supabase
    .from("people")
    .select(columns)
    .eq("id", req.params.id)
    .is("archived_at", null)
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible de charger cette personne.", error);
  if (!data) return res.status(404).json({ error: "Personne introuvable." });

  res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
});

peopleRouter.post(
  "/",
  requireRole(CAN_MANAGE_PEOPLE),
  upload.single("profile_picture"),
  async (req, res) => {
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

      profile_picture_path = buildStoragePath("people", verified.extension);
      try {
        await uploadToBucket(PROFILE_PICTURES_BUCKET, profile_picture_path, verified);
      } catch (err) {
        return fail(res, 500, "Échec du téléversement de la photo.", err);
      }
    }

    const { data, error } = await supabase
      .from("people")
      .insert({
        name: name.trim(),
        relationship: relationship || null,
        email: email || null,
        contact_number: contact_number || null,
        description: description || null,
        birthday: birthday || null,
        profile_picture_path,
      })
      .select(PERSON_ADMIN_COLUMNS)
      .single();

    if (error) {
      if (profile_picture_path) {
        await removeFromBucket(PROFILE_PICTURES_BUCKET, [profile_picture_path]).catch(() => {});
      }
      return fail(res, 500, "Impossible de créer la personne.", error);
    }

    res.status(201).json(await toPublicPerson(data as unknown as Record<string, unknown>));
  }
);

// Archived rather than deleted, so their memories stay in the archive.
peopleRouter.delete("/:id", requireRole(CAN_DELETE), async (req, res) => {
  const { error } = await supabase
    .from("people")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("archived_at", null);

  if (error) return fail(res, 500, "Impossible d'archiver cette personne.", error);
  res.status(204).end();
});
