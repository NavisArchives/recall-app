import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireAdmin } from "../middleware/auth.js";
import { CHANNEL_MEDIA_BUCKET, signUrls } from "../services/media.js";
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

stepsRouter.delete("/:stepId", requireAdmin, async (req, res) => {
  const { error } = await supabase.from("steps").delete().eq("id", req.params.stepId);
  if (error) return fail(res, 500, "Impossible de supprimer l'étape.", error);
  res.status(204).end();
});
