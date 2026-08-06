import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT, CAN_DELETE } from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";
import { logActivity, actorName } from "../services/activityLog.js";

export const missionsRouter = Router();

const MISSION_COLUMNS =
  "id, title, detail, status, assigned_to, assigned_by, source, origin, rule_key, channel_id, media_id, task_kind, task_count, created_at, updated_at, completed_at";
const MISSION_SELECT = `${MISSION_COLUMNS}, assignee:people!missions_assigned_to_fkey(id, name), assigner:people!missions_assigned_by_fkey(id, name), channel:channels!missions_channel_id_fkey(id, number, title)`;

const TASK_KINDS = ["describe_photos", "link_nfc", "add_photos", "record", "custom", "create_channel"];

/**
 * Missions are tasks people take on: someone decided this should happen and
 * someone will do it. They are deliberately not generated from the archive
 * — what the data itself is missing lives in `suggestions`, which resolves
 * on its own and never lands in anybody's list of work.
 */
missionsRouter.get("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { data, error } = await supabase
    .from("missions")
    .select(MISSION_SELECT)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .order("created_at", { ascending: false });

  if (error) return fail(res, 500, "Missions could not be loaded.", error);
  res.json(data);
});

missionsRouter.post("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { title, detail, source, status, assigned_to, channel_id, task_kind, task_count } =
    req.body;

  if (task_kind !== undefined && task_kind !== null && !TASK_KINDS.includes(task_kind)) {
    return res.status(400).json({ error: "Unknown task kind." });
  }

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "The mission needs a title." });
  }
  if (status !== undefined && status !== "suggested" && status !== "in_progress") {
    return res.status(400).json({ error: "A new mission starts suggested or in progress." });
  }

  // What a mission points at has to be this family's. The row would carry this
  // archive either way, so an unchecked id writes a false claim of ownership —
  // and the mission list joins the channel back in, which would hand another
  // household's channel number and title straight to whoever asked.
  const media_id = req.body?.media_id;

  if (channel_id) {
    const { data: channel } = await supabase
      .from("channels")
      .select("id")
      .eq("id", channel_id)
      .eq("archive_id", archive)
      .maybeSingle();

    if (!channel) return res.status(404).json({ error: "Channel not found." });
  }

  if (media_id) {
    const { data: media } = await supabase
      .from("media_files")
      .select("id")
      .eq("id", media_id)
      .eq("archive_id", archive)
      .maybeSingle();

    if (!media) return res.status(404).json({ error: "Media not found." });
  }

  const { data, error } = await supabase
    .from("missions")
    .insert({
      title: title.trim(),
      detail: detail || null,
      source: source || null,
      status: status || "suggested",
      assigned_to: assigned_to || (status === "in_progress" ? req.profile!.personId : null),
      // A task given to someone remembers who gave it.
      assigned_by:
        assigned_to || status === "in_progress" ? req.profile!.personId : null,
      created_by: req.profile!.personId,
      archive_id: archive,
      channel_id: channel_id || null,
      media_id: media_id || null,
      task_kind: task_kind || null,
      task_count: Number.isInteger(task_count) && task_count > 0 ? task_count : null,
    })
    .select(MISSION_SELECT)
    .single();

  if (error) {
    if ((error as { code?: string }).code === "23505") {
      return res.status(409).json({ error: "That suggestion was already accepted." });
    }
    return fail(res, 500, "The mission could not be created.", error);
  }
  res.status(201).json(data);
});

missionsRouter.patch("/:id", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { status, assigned_to } = req.body;

  if (status !== undefined && !["suggested", "in_progress", "completed"].includes(status)) {
    return res.status(400).json({ error: "Unknown mission status." });
  }

  const { data, error } = await supabase
    .from("missions")
    .update({
      ...(status !== undefined && {
        status,
        completed_at: status === "completed" ? new Date().toISOString() : null,
        // Taking a mission in hand assigns it to whoever pressed Start.
        ...(status === "in_progress" && assigned_to === undefined
          ? { assigned_to: req.profile!.personId, assigned_by: req.profile!.personId }
          : {}),
      }),
      ...(assigned_to !== undefined && {
        assigned_to: assigned_to || null,
        assigned_by: assigned_to ? req.profile!.personId : null,
      }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select(MISSION_SELECT)
    .maybeSingle();

  if (error) return fail(res, 500, "The mission could not be updated.", error);
  if (!data) return res.status(404).json({ error: "Mission not found." });

  if (status === "completed") {
    logActivity(
      req.profile,
      "mission_completed",
      `${actorName(req.profile)} completed "${data.title}"`
    );
  }
  res.json(data);
});

missionsRouter.delete("/:id", requireRole(CAN_DELETE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { error } = await supabase
    .from("missions")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null);

  if (error) return fail(res, 500, "The mission could not be removed.", error);
  res.status(204).end();
});
