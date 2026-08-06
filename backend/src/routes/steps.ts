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

  if (error) return fail(res, 500, "The steps could not be loaded.", error);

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
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { name, description_whole } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "The name is required." });
  }

  const { data, error } = await supabase
    .from("steps")
    .insert({ archive_id: archive, name: name.trim(), description_whole: description_whole || null })
    .select("id, name, description_whole, created_at")
    .single();

  if (error) return fail(res, 500, "The step could not be created.", error);
  res.status(201).json(data);
});

stepsRouter.post(
  "/:stepId/items",
  requireRole(CAN_WRITE_CONTENT),
  upload.single("image"),
  async (req, res) => {
    const archive = requireArchive(req, res);
    if (!archive) return;
    const { description, display_order } = req.body;

    // The parent is checked against this family before anything is attached to
    // it, so an item cannot be hung off another household's step.
    const { data: step, error: stepError } = await supabase
      .from("steps")
      .select("id")
      .eq("id", req.params.stepId)
      .eq("archive_id", archive)
      .maybeSingle();

    if (stepError) return fail(res, 500, "The step could not be verified.", stepError);
    if (!step) return res.status(404).json({ error: "Step not found." });

    let image_path: string | null = null;

    if (req.file) {
      const verified = await verifyFile(req.file.buffer, "image");
      if (!verified) {
        return res.status(400).json({ error: "Invalid image or unsupported format." });
      }

      image_path = buildStoragePath(`steps/${req.params.stepId}`, verified.extension);
      try {
        await uploadToBucket(CHANNEL_MEDIA_BUCKET, image_path, verified);
      } catch (err) {
        return fail(res, 500, "The image could not be uploaded.", err);
      }
    }

    const { data, error } = await supabase
      .from("step_items")
      .insert({
        archive_id: archive,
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
      return fail(res, 500, "The item could not be added.", error);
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

  if (error) return fail(res, 500, "The step could not be archived.", error);
  if (!data) return res.status(404).json({ error: "Step not found." });

  await supabase
    .from("step_items")
    .update({ archived_at: archivedAt })
    .eq("step_id", req.params.stepId)
    .eq("archive_id", archive);

  res.status(204).end();
});
