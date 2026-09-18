import { supabase } from "../config/supabase.js";
import type { ProfileSession } from "../middleware/auth.js";

export interface ChannelVisibilityRow {
  id: string;
  created_by: string | null;
  privacy_level: number;
}

/**
 * Applies the channel privacy rule to every read surface.
 *
 * The subject's trusted screen and active admins may read the full archive.
 * Co-authors may read public channels, channels they created, and selected
 * channels explicitly granted to them. An unidentified, non-screen device
 * receives nothing.
 */
export async function readableChannelIds(
  archiveId: string,
  channels: ChannelVisibilityRow[],
  profile: ProfileSession | null,
  trustedDisplay: boolean
): Promise<Set<string>> {
  if (trustedDisplay || profile?.role === "admin" || profile?.role === "user") {
    return new Set(channels.map((channel) => channel.id));
  }
  if (!profile || profile.role !== "co_author") return new Set();

  const selected = channels.filter(
    (channel) =>
      channel.privacy_level === 2 && channel.created_by !== profile.personId
  );
  let granted = new Set<string>();

  if (selected.length > 0) {
    const { data, error } = await supabase
      .from("channel_access")
      .select("channel_id")
      .eq("archive_id", archiveId)
      .eq("person_id", profile.personId)
      .in("channel_id", selected.map((channel) => channel.id));

    // Privacy fails closed. Callers deliberately present the same absence as
    // a private or missing channel, so a database fault cannot widen access.
    if (!error) granted = new Set((data ?? []).map((row) => row.channel_id as string));
  }

  return new Set(
    channels
      .filter(
        (channel) =>
          channel.created_by === profile.personId ||
          channel.privacy_level === 3 ||
          (channel.privacy_level === 2 && granted.has(channel.id))
      )
      .map((channel) => channel.id)
  );
}

export async function mayReadChannel(
  archiveId: string,
  channel: ChannelVisibilityRow,
  profile: ProfileSession | null,
  trustedDisplay: boolean
): Promise<boolean> {
  return (await readableChannelIds(archiveId, [channel], profile, trustedDisplay)).has(channel.id);
}
