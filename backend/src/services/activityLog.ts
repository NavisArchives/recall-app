import { supabase } from "../config/supabase.js";
import type { ProfileSession } from "../middleware/auth.js";

export type ActionType =
  | "channel_created"
  | "channel_edited"
  | "channel_deleted"
  | "channel_restored"
  | "channel_purged"
  | "media_added"
  | "media_removed"
  | "contributor_added"
  | "contributor_edited"
  | "nfc_linked"
  | "nfc_unlinked"
  | "mission_completed"
  | "profile_edited";

/**
 * Writes one line of the archive's own history.
 *
 * Deliberately best-effort and never awaited for correctness: if the log
 * write fails, the action it describes has already happened and must still
 * succeed. A missing history line is a smaller harm than a refused upload.
 */
export function logActivity(
  profile: ProfileSession | null | undefined,
  action_type: ActionType,
  description: string,
  target_channel_id?: string | null
): void {
  void supabase
    .from("activity_log")
    .insert({
      author_id: profile?.personId ?? null,
      action_type,
      description,
      target_channel_id: target_channel_id ?? null,
      // Which family's history this line belongs to.
      archive_id: profile?.archiveId ?? null,
    })
    .then(({ error }) => {
      if (error) console.error("[activity] could not record:", error.message);
    });
}

/** "Andy created Channel 03 — Our wedding" reads better than a bare verb. */
export function actorName(profile: ProfileSession | null | undefined): string {
  return profile?.name?.split(" ")[0] ?? "Someone";
}

export function channelLabel(number: number | string, title: string): string {
  return `Channel ${String(number).padStart(2, "0")} — ${title}`;
}
