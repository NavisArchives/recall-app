import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE, CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";
import { logActivity, actorName } from "../services/activityLog.js";
import { evaluateChannel } from "../services/suggestions.js";

export const nfcRouter = Router();

const CARD_COLUMNS =
  "id, label, tag_code, channel_id, linked_object, linked_by, created_at, updated_at";
const CARD_SELECT = `${CARD_COLUMNS}, channel:channels!nfc_cards_channel_id_fkey(id, number, title), linker:people!nfc_cards_linked_by_fkey(id, name)`;

/**
 * The registry of physical cards. Every profile may read it — the shelf
 * shows which channels have a card — but only an admin changes what a
 * card means, because a mislinked card confuses Christine at her screen.
 */
nfcRouter.get("/", requireRole(CAN_WRITE_CONTENT), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { data, error } = await supabase
    .from("nfc_cards")
    .select(CARD_SELECT)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .order("created_at");

  if (error) return fail(res, 500, "The card registry could not be loaded.", error);
  res.json(data);
});

nfcRouter.post("/", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  const { label, tag_code, channel_id, linked_object } = req.body;

  if (typeof label !== "string" || !label.trim()) {
    return res.status(400).json({ error: "Give the card a name." });
  }

  const { data, error } = await supabase
    .from("nfc_cards")
    .insert({
      label: label.trim(),
      tag_code: tag_code || null,
      channel_id: channel_id || null,
      linked_object: linked_object || null,
      linked_by: channel_id ? req.profile!.personId : null,
      archive_id: archive,
    })
    .select(CARD_SELECT)
    .single();

  if (error) return fail(res, 500, "The card could not be saved.", error);

  logActivity(
    req.profile,
    "nfc_linked",
    `${actorName(req.profile)} registered the card "${data.label}"`,
    data.channel_id
  );
  if (data.channel_id) void evaluateChannel(data.channel_id, archive);
  res.status(201).json(data);
});

nfcRouter.patch("/:id", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { label, tag_code, channel_id, linked_object } = req.body;

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: previous } = await supabase
    .from("nfc_cards")
    .select("channel_id")
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .maybeSingle();

  if (label !== undefined && (typeof label !== "string" || !label.trim())) {
    return res.status(400).json({ error: "The card's name cannot be empty." });
  }

  const { data, error } = await supabase
    .from("nfc_cards")
    .update({
      ...(label !== undefined && { label: label.trim() }),
      ...(tag_code !== undefined && { tag_code: tag_code || null }),
      // channel_id: null unlinks; a new id relinks and records who did it.
      ...(channel_id !== undefined && {
        channel_id: channel_id || null,
        linked_by: channel_id ? req.profile!.personId : null,
      }),
      ...(linked_object !== undefined && { linked_object: linked_object || null }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select(CARD_SELECT)
    .maybeSingle();

  if (error) return fail(res, 500, "The card could not be updated.", error);
  if (!data) return res.status(404).json({ error: "Card not found." });

  if (channel_id !== undefined) {
    // PostgREST types an embedded row as an array; it is one row here.
    const channel = (data as unknown as { channel?: { number: number; title: string } | null })
      .channel;
    logActivity(
      req.profile,
      channel_id ? "nfc_linked" : "nfc_unlinked",
      channel_id && channel
        ? `${actorName(req.profile)} linked "${data.label}" to Channel ${String(channel.number).padStart(2, "0")}`
        : `${actorName(req.profile)} unlinked the card "${data.label}"`,
      data.channel_id
    );
    // Both sides of a move are re-checked: the channel that lost a card and
    // the one that gained it.
    if (previous?.channel_id) void evaluateChannel(previous.channel_id, archive);
    if (data.channel_id) void evaluateChannel(data.channel_id, archive);
  }
  res.json(data);
});

nfcRouter.delete("/:id", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: card } = await supabase
    .from("nfc_cards")
    .select("channel_id")
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .maybeSingle();

  const { error } = await supabase
    .from("nfc_cards")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null);

  if (error) return fail(res, 500, "The card could not be removed.", error);
  if (card?.channel_id) void evaluateChannel(card.channel_id, archive);
  res.status(204).end();
});
