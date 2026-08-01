import { Router } from "express";
import { supabase } from "../config/supabase.js";

export const stepsRouter = Router();

stepsRouter.get("/", async (_req, res) => {
  const { data: steps, error } = await supabase
    .from("steps")
    .select("*, step_items(*)")
    .order("created_at");
  if (error) return res.status(500).json({ error: error.message });

  const sorted = steps.map((step: any) => ({
    ...step,
    step_items: [...step.step_items].sort((a, b) => a.display_order - b.display_order),
  }));

  res.json(sorted);
});

stepsRouter.post("/", async (req, res) => {
  const { name, description_whole } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  const { data, error } = await supabase
    .from("steps")
    .insert({ name, description_whole: description_whole ?? null })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

stepsRouter.post("/:stepId/items", async (req, res) => {
  const { image_url, description, display_order } = req.body;

  const { data, error } = await supabase
    .from("step_items")
    .insert({
      step_id: req.params.stepId,
      image_url: image_url ?? null,
      description: description ?? null,
      display_order: display_order ?? 0,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

stepsRouter.delete("/:stepId", async (req, res) => {
  const { error } = await supabase.from("steps").delete().eq("id", req.params.stepId);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).end();
});
