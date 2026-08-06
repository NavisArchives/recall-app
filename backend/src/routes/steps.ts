import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";
import { requireRole, requireDevice, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT, CAN_DELETE } from "../services/accessCodes.js";
import { upload } from "../middleware/upload.js";
import {
  CHANNEL_MEDIA_BUCKET,
  buildStoragePath,
  removeFromBucket,
  signUrls,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { fail } from "../lib/errors.js";

export const stepsRouter = Router();

interface StepItemRow {
  id: string;
  step_id: string;
  image_path: string | null;
  description: string | null;
  display_order: number;
}

// Public: part of the display.
stepsRouter.get("/", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { data: steps, error } = await supabase
    .from("steps")
    .select(
      "id, name, description_whole, created_at, step_items(id, step_id, image_path, description, display_order)"
    )
    .eq("archive_id", archive)
    .is("archived_at", null)
    .order("created_at");

  if (error) return fail(res, 500, "Impossible de charger les étapes.", error);

  res.json(
    steps.map((step) => ({
      ...step,
      step_items: (step.step_items as StepItemRow[])
        .slice()
        .sort((a, b) => a.display_order - b.display_order)
        .map(({ image_path, ...item }) => ({
          ...item,
          image_url: image_path
            ? `${env.publicUrl}/api/media/step-item/${item.id}/image`
            : null,
        })),
    }))
  );
});

stepsRouter.post("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const { name, description_whole } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Le nom est obligatoire." });
  }

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("steps")
    .insert({ name: name.trim(), description_whole: description_whole || null, archive_id: archive })
    .select("id, name, description_whole, created_at")
    .single();

  if (error) return fail(res, 500, "Impossible de créer l'étape.", error);
  res.status(201).json(data);
});

stepsRouter.post(
  "/:stepId/items",
  requireRole(CAN_WRITE_CONTENT),
  upload.single("image"),
  async (req, res) => {
    const { description, display_order } = req.body;

    const archive = requireArchive(req, res);
    if (!archive) return;

    // The parent is checked against this family before anything is attached to
    // it, so an item cannot be hung off another household's step.
    const { data: step, error: stepError } = await supabase
      .from("steps")
      .select("id")
      .eq("id", req.params.stepId)
      .eq("archive_id", archive)
      .maybeSingle();

    if (stepError) return fail(res, 500, "Impossible de vérifier l'étape.", stepError);
    if (!step) return res.status(404).json({ error: "Étape introuvable." });

    let image_path: string | null = null;

    if (req.file) {
      const verified = await verifyFile(req.file.buffer, "image");
      if (!verified) {
        return res.status(400).json({ error: "Image invalide ou format non pris en charge." });
      }

      image_path = buildStoragePath(`steps/${req.params.stepId}`, verified.extension);
      try {
        await uploadToBucket(CHANNEL_MEDIA_BUCKET, image_path, verified);
      } catch (err) {
        return fail(res, 500, "Échec du téléversement de l'image.", err);
      }
    }

    const { data, error } = await supabase
      .from("step_items")
      .insert({
        step_id: req.params.stepId,
        image_path,
        description: description || null,
        display_order: Number(display_order) || 0,
        archive_id: archive,
      })
      .select("id, step_id, description, display_order")
      .single();

    if (error) {
      if (image_path) {
        await removeFromBucket(CHANNEL_MEDIA_BUCKET, [image_path]).catch(() => {});
      }
      return fail(res, 500, "Impossible d'ajouter l'élément.", error);
    }

    res.status(201).json(data);
  }
);

stepsRouter.delete("/:stepId", requireRole(CAN_DELETE), async (req, res) => {
  const archivedAt = new Date().toISOString();

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("steps")
    .update({ archived_at: archivedAt })
    .eq("id", req.params.stepId)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error) return fail(res, 500, "Impossible d'archiver l'étape.", error);
  if (!data) return res.status(404).json({ error: "Étape introuvable." });

  await supabase
    .from("step_items")
    .update({ archived_at: archivedAt })
    .eq("step_id", req.params.stepId)
    .eq("archive_id", archive);

  res.status(204).end();
});
