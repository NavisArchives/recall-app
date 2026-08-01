import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { upload } from "../middleware/upload.js";

export const mediaFilesRouter = Router();

mediaFilesRouter.post("/", upload.array("files"), async (req, res) => {
  const { channel_id } = req.body;
  const files = req.files as Express.Multer.File[] | undefined;

  if (!channel_id || !files?.length) {
    return res.status(400).json({ error: "channel_id and at least one file are required" });
  }

  const { data: existing } = await supabase
    .from("media_files")
    .select("display_order")
    .eq("channel_id", channel_id)
    .order("display_order", { ascending: false })
    .limit(1);

  let nextOrder = (existing?.[0]?.display_order ?? -1) + 1;

  const inserted = [];
  for (const file of files) {
    const isVideo = file.mimetype.startsWith("video/");
    const path = `channels/${channel_id}/${Date.now()}-${file.originalname}`;

    const { error: uploadError } = await supabase.storage
      .from("channel-media")
      .upload(path, file.buffer, { contentType: file.mimetype });
    if (uploadError) return res.status(500).json({ error: uploadError.message });

    const { data: publicUrl } = supabase.storage.from("channel-media").getPublicUrl(path);

    const { data, error } = await supabase
      .from("media_files")
      .insert({
        channel_id,
        storage_path: path,
        public_url: publicUrl.publicUrl,
        file_type: isVideo ? "video" : "image",
        display_order: nextOrder++,
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    inserted.push(data);
  }

  res.status(201).json(inserted);
});

mediaFilesRouter.delete("/:id", async (req, res) => {
  const { data: mediaFile, error: fetchError } = await supabase
    .from("media_files")
    .select("storage_path")
    .eq("id", req.params.id)
    .single();

  if (fetchError) return res.status(404).json({ error: fetchError.message });

  await supabase.storage.from("channel-media").remove([mediaFile.storage_path]);

  const { error } = await supabase.from("media_files").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });

  res.status(204).end();
});
