import { Router } from "express";
import { supabase } from "../config/supabase.js";

export const channelsRouter = Router();

channelsRouter.get("/", async (_req, res) => {
  const { data, error } = await supabase
    .from("channels")
    .select("*, author:authors(*)")
    .order("number");
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

channelsRouter.get("/:number", async (req, res) => {
  const number = Number(req.params.number);
  if (!Number.isInteger(number)) return res.status(400).json({ error: "invalid channel number" });

  const { data: channel, error } = await supabase
    .from("channels")
    .select("*, author:authors(*)")
    .eq("number", number)
    .single();

  if (error) return res.status(404).json({ error: error.message });

  const { data: media, error: mediaError } = await supabase
    .from("media_files")
    .select("*")
    .eq("channel_id", channel.id)
    .order("display_order");

  if (mediaError) return res.status(500).json({ error: mediaError.message });

  res.json({ ...channel, media });
});

channelsRouter.post("/", async (req, res) => {
  const { number, title, description, content_type, date, author_id, thumbnail_url } = req.body;

  if (!number || !title || !content_type) {
    return res.status(400).json({ error: "number, title and content_type are required" });
  }

  const { data, error } = await supabase
    .from("channels")
    .insert({
      number,
      title,
      description: description ?? null,
      content_type,
      date: date || null,
      author_id: author_id || null,
      thumbnail_url: thumbnail_url || null,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

channelsRouter.put("/:id", async (req, res) => {
  const { title, description, content_type, date, author_id, thumbnail_url } = req.body;

  const { data, error } = await supabase
    .from("channels")
    .update({
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(content_type !== undefined && { content_type }),
      ...(date !== undefined && { date }),
      ...(author_id !== undefined && { author_id }),
      ...(thumbnail_url !== undefined && { thumbnail_url }),
    })
    .eq("id", req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

channelsRouter.delete("/:id", async (req, res) => {
  const { error } = await supabase.from("channels").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).end();
});
