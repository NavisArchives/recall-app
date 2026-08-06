import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import { evaluateAll, healthFrom, RULE_SUMMARY, type RuleKey } from "../services/suggestions.js";
import { fail } from "../lib/errors.js";

export const suggestionsRouter = Router();

const SELECT =
  "id, channel_id, rule_key, message, severity, resolved, created_at, channel:channels!suggestions_channel_id_fkey(id, number, title)";

/**
 * Everything the archive is currently missing, plus the two things the
 * sidebar shows: a health figure and the short "needs attention" list.
 * Recomputed on every read — at this scale that costs less than reasoning
 * about when a stale figure would be wrong.
 */
suggestionsRouter.get("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  try {
    await evaluateAll(archive);
  } catch (err) {
    console.error("[suggestions] refresh failed, serving stored rows:", err);
  }

  const { data, error } = await supabase
    .from("suggestions")
    .select(SELECT)
    .eq("archive_id", archive)
    .eq("resolved", false)
    .order("severity")
    .order("created_at");

  if (error) return fail(res, 500, "The archive check could not be loaded.", error);

  const open = data ?? [];
  const counts = new Map<RuleKey, number>();
  for (const row of open) {
    const key = row.rule_key as RuleKey;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const groups = [...counts.entries()]
    .filter(([key]) => key in RULE_SUMMARY)
    .map(([key, count]) => ({ rule_key: key, count, label: RULE_SUMMARY[key](count) }))
    .sort((a, b) => b.count - a.count);

  res.json({ items: open, groups, health: healthFrom(open) });
});
