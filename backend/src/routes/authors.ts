import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { generateVerificationCode, sendVerificationCodeEmail } from "../services/email.js";
import { upload } from "../middleware/upload.js";

export const authorsRouter = Router();

authorsRouter.get("/", async (_req, res) => {
  const { data, error } = await supabase.from("authors").select("*").order("name");
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

authorsRouter.get("/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("authors")
    .select("*")
    .eq("id", req.params.id)
    .single();
  if (error) return res.status(404).json({ error: error.message });
  res.json(data);
});

authorsRouter.post("/", upload.single("profile_picture"), async (req, res) => {
  const { name, relationship, email, contact_number, description, birthday } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  let profile_picture_url: string | null = null;

  if (req.file) {
    const path = `authors/${Date.now()}-${req.file.originalname}`;
    const { error: uploadError } = await supabase.storage
      .from("profile-pictures")
      .upload(path, req.file.buffer, { contentType: req.file.mimetype });
    if (uploadError) return res.status(500).json({ error: uploadError.message });

    const { data: publicUrl } = supabase.storage.from("profile-pictures").getPublicUrl(path);
    profile_picture_url = publicUrl.publicUrl;
  }

  const verification_code = generateVerificationCode();

  const { data, error } = await supabase
    .from("authors")
    .insert({
      name,
      relationship: relationship ?? null,
      email: email ?? null,
      contact_number: contact_number ?? null,
      description: description ?? null,
      birthday: birthday || null,
      profile_picture_url,
      verification_code,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  if (email) {
    await sendVerificationCodeEmail(email, name, verification_code);
  }

  res.status(201).json(data);
});

authorsRouter.post("/:id/verify", async (req, res) => {
  const { code } = req.body;
  const { data, error } = await supabase
    .from("authors")
    .select("verification_code")
    .eq("id", req.params.id)
    .single();

  if (error) return res.status(404).json({ error: error.message });

  const valid = !!code && data.verification_code === code;
  res.json({ valid });
});
