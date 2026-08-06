import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";

export const activityRouter = Router();

const ACTIVITY_SELECT =
  "id, action_type, description, target_channel_id, created_at, author:people!activity_log_author_id_fkey(id, name)";

/**
 * What has happened in this archive lately. The sidebar takes the newest
 * three; /admin/activity asks for the lot.
 */
activityRouter.get("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const limit = Math.min(Number(req.query.limit) || 100, 200);

  const { data, error } = await supabase
    .from("activity_log")
    .select(ACTIVITY_SELECT)
    .eq("archive_id", archive)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return fail(res, 500, "The activity log could not be loaded.", error);
  res.json(data);
});
