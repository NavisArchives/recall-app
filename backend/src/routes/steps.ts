import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireAdmin } from "../middleware/auth.js";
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

stepsRouter.get("/", async (_req, res) => {
  const { data: steps, error } = await supabase
    .from("steps")
    .select(
      "id, name, description_whole, created_at, step_items(id, step_id, image_path, description, display_order)"
    )
    .order("created_at");

  if (error) return fail(res, 500, "Impossible de charger les étapes.", error);

  const allPaths = steps.flatMap((step) =>
    (step.step_items as StepItemRow[]).map((item) => item.image_path).filter((p): p is string => !!p)
  );
  const signed = await signUrls(CHANNEL_MEDIA_BUCKET, allPaths);

  res.json(
    steps.map((step) => ({
      ...step,
      step_items: (step.step_items as StepItemRow[])
        .slice()
        .sort((a, b) => a.display_order - b.display_order)
        .map(({ image_path, ...item }) => ({
          ...item,
          image_url: image_path ? (signed.get(image_path) ?? null) : null,
        })),
    }))
  );
});

stepsRouter.post("/", requireAdmin, async (req, res) => {
  const { name, description_whole } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Le nom est obligatoire." });
  }

  const { data, error } = await supabase
    .from("steps")
    .insert({ name: name.trim(), description_whole: description_whole || null })
    .select("id, name, description_whole, created_at")
    .single();

  if (error) return fail(res, 500, "Impossible de créer l'étape.", error);
  res.status(201).json(data);
});

stepsRouter.post(
  "/:stepId/items",
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    const { description, display_order } = req.body;

    const { data: step, error: stepError } = await supabase
      .from("steps")
      .select("id")
      .eq("id", req.params.stepId)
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

stepsRouter.delete("/:stepId", requireAdmin, async (req, res) => {
  const { data: items } = await supabase
    .from("step_items")
    .select("image_path")
    .eq("step_id", req.params.stepId);

  const { error } = await supabase.from("steps").delete().eq("id", req.params.stepId);
  if (error) return fail(res, 500, "Impossible de supprimer l'étape.", error);

  const paths = (items ?? []).map((i) => i.image_path).filter((p): p is string => !!p);
  await removeFromBucket(CHANNEL_MEDIA_BUCKET, paths).catch((err) =>
    console.error("[error] Orphaned step images", err)
  );

  res.status(204).end();
});
