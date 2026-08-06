import { supabase } from "../config/supabase.js";

/**
 * Rule-based checks on how complete the archive is.
 *
 * These are not missions and never become missions: a mission is a task a
 * person chose to take on, a suggestion is an observation about the data
 * that resolves itself the moment the data changes. Nobody writes these by
 * hand — every one is recomputed from the channel it describes.
 */

export type RuleKey =
  | "empty_channel"
  | "min_photos"
  | "missing_description"
  | "short_description"
  | "missing_thumbnail"
  | "missing_photo_description"
  | "no_nfc_card";

interface Finding {
  rule_key: RuleKey;
  message: string;
  severity: "info" | "warning";
}

const MIN_PHOTOS = 10;
const SHORT_DESCRIPTION = 30;

/** How each open rule is summarised in the sidebar's "needs attention". */
export const RULE_SUMMARY: Record<RuleKey, (count: number) => string> = {
  empty_channel: (n) => `${n} empty channel${n > 1 ? "s" : ""}`,
  min_photos: (n) => `${n} channel${n > 1 ? "s" : ""} with fewer than ${MIN_PHOTOS} photos`,
  missing_description: (n) => `${n} channel${n > 1 ? "s" : ""} without a description`,
  short_description: (n) => `${n} very short description${n > 1 ? "s" : ""}`,
  missing_thumbnail: (n) => `${n} channel${n > 1 ? "s" : ""} missing a thumbnail`,
  missing_photo_description: (n) => `${n} channel${n > 1 ? "s" : ""} with undescribed photos`,
  no_nfc_card: (n) => `${n} channel${n > 1 ? "s" : ""} without an NFC card`,
};

interface ChannelForRules {
  id: string;
  number: number;
  title: string;
  description: string | null;
  content_type: string;
}

function evaluate(
  channel: ChannelForRules,
  media: { file_type: string; caption?: string | null }[],
  hasCard: boolean
): Finding[] {
  const label = `Channel ${String(channel.number).padStart(2, "0")} — ${channel.title}`;
  const photos = media.filter((m) => m.file_type === "image").length;
  const findings: Finding[] = [];

  if (media.length === 0) {
    findings.push({
      rule_key: "empty_channel",
      severity: "warning",
      message: `${label} has no content yet.`,
    });
  } else if (photos === 0) {
    // The cover is the channel's first photograph; with none, the shelf
    // shows a blank tile even though the channel has content.
    findings.push({
      rule_key: "missing_thumbnail",
      severity: "warning",
      message: `${label} is missing a thumbnail.`,
    });
  }

  if (channel.content_type === "album" && media.length > 0 && photos < MIN_PHOTOS) {
    findings.push({
      rule_key: "min_photos",
      severity: "info",
      message: `${label} has only ${photos} photo${photos === 1 ? "" : "s"}. Aim for at least ${MIN_PHOTOS}.`,
    });
  }

  const description = channel.description?.trim() ?? "";
  if (!description) {
    findings.push({
      rule_key: "missing_description",
      severity: "info",
      message: `${label} has no description.`,
    });
  } else if (description.length < SHORT_DESCRIPTION) {
    findings.push({
      rule_key: "short_description",
      severity: "info",
      message: `${label} has a very short description.`,
    });
  }

  // A photograph with no words is a photograph her screen can say nothing
  // about. Counted per channel, so the list stays short.
  const wordless = media.filter(
    (m) => m.file_type === "image" && !(m.caption ?? "").trim()
  ).length;
  if (wordless > 0) {
    findings.push({
      rule_key: "missing_photo_description",
      severity: "info",
      message: `${label} has ${wordless} photo${wordless === 1 ? "" : "s"} without a description.`,
    });
  }

  if (!hasCard) {
    findings.push({
      rule_key: "no_nfc_card",
      severity: "info",
      message: `${label} has no NFC card linked.`,
    });
  }

  return findings;
}

async function persist(channelId: string, findings: Finding[], archive: string): Promise<void> {
  const now = new Date().toISOString();

  if (findings.length > 0) {
    await supabase.from("suggestions").upsert(
      findings.map((f) => ({
        channel_id: channelId,
        rule_key: f.rule_key,
        message: f.message,
        severity: f.severity,
        resolved: false,
        updated_at: now,
        archive_id: archive,
      })),
      { onConflict: "channel_id,rule_key" }
    );
  }

  // A rule that no longer applies is resolved rather than deleted, so the
  // history of what was once missing is not silently erased.
  const open = findings.map((f) => f.rule_key);
  let query = supabase
    .from("suggestions")
    .update({ resolved: true, updated_at: now })
    .eq("channel_id", channelId)
    .eq("archive_id", archive)
    .eq("resolved", false);

  if (open.length > 0) query = query.not("rule_key", "in", `(${open.join(",")})`);
  await query;
}

/**
 * Re-checks one channel. Called after anything that changes its content.
 *
 * The archive is required rather than read from the channel: this runs
 * fire-and-forget after a write, so a caller that passed a channel id from
 * another family would have had it silently re-evaluated — and its suggestions
 * rewritten — on the strength of an id alone.
 */
export async function evaluateChannel(channelId: string, archiveId: string): Promise<void> {
  const { data: channel } = await supabase
    .from("channels")
    .select("id, number, title, description, content_type, archived_at, archive_id")
    .eq("id", channelId)
    .eq("archive_id", archiveId)
    .maybeSingle();

  // An archived channel is nobody's homework: close everything open on it.
  if (!channel || channel.archived_at) {
    await supabase
      .from("suggestions")
      .update({ resolved: true, updated_at: new Date().toISOString() })
      .eq("channel_id", channelId)
      .eq("archive_id", archiveId)
      .eq("resolved", false);
    return;
  }

  const [{ data: media }, { data: cards }] = await Promise.all([
    supabase
      .from("media_files")
      .select("file_type, caption")
      .eq("channel_id", channelId)
      .eq("archive_id", archiveId)
      .is("archived_at", null),
    supabase
      .from("nfc_cards")
      .select("id")
      .eq("channel_id", channelId)
      .eq("archive_id", archiveId)
      .is("archived_at", null),
  ]);

  await persist(
    channelId,
    evaluate(channel as ChannelForRules, media ?? [], (cards ?? []).length > 0),
    archiveId
  );
}

/**
 * Re-checks every live channel in one archive — cheap at this scale, run on
 * dashboard load. Scoped to a single family: one household's gaps are not
 * another's, and an unscoped sweep here would read everyone's rows.
 */
export async function evaluateAll(archive: string): Promise<number> {
  const [{ data: channels }, { data: media }, { data: cards }] = await Promise.all([
    supabase
      .from("channels")
      .select("id, number, title, description, content_type")
      .eq("archive_id", archive)
      .is("archived_at", null),
    supabase.from("media_files").select("channel_id, file_type, caption").eq("archive_id", archive).is("archived_at", null),
    supabase.from("nfc_cards").select("channel_id").eq("archive_id", archive).is("archived_at", null),
  ]);

  const mediaByChannel = new Map<string, { file_type: string; caption?: string | null }[]>();
  for (const m of media ?? []) {
    const list = mediaByChannel.get(m.channel_id) ?? [];
    list.push({ file_type: m.file_type, caption: (m as { caption?: string | null }).caption });
    mediaByChannel.set(m.channel_id, list);
  }
  const carded = new Set((cards ?? []).map((c) => c.channel_id).filter(Boolean));

  for (const channel of channels ?? []) {
    await persist(
      channel.id,
      evaluate(channel as ChannelForRules, mediaByChannel.get(channel.id) ?? [], carded.has(channel.id)),
      archive
    );
  }

  return (channels ?? []).length;
}

/**
 * Archive health, from the open findings themselves rather than a separate
 * tally: a warning costs 10 points, a smaller gap costs 4.
 */
export function healthFrom(open: { severity: string }[]): number {
  const warnings = open.filter((s) => s.severity === "warning").length;
  const infos = open.length - warnings;
  return Math.max(0, Math.min(100, 100 - warnings * 10 - infos * 4));
}
