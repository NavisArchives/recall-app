import type { Channel } from "@/types";

export function roleLabel(role?: string): string {
  if (role === "admin") return "Admin";
  if (role === "co_author") return "Co-author";
  return "User";
}

/** Who can see a channel, in words rather than icons. */
export function accessLabel(privacy?: number): string {
  if (privacy === 1) return "Private";
  if (privacy === 2) return "Selected";
  return "All contributors";
}

/** "8 photos · 1 video" — whichever parts exist. */
export function mediaLabel(channel: Channel): string {
  const parts: string[] = [];
  const photos = channel.photo_count ?? 0;
  const videos = channel.video_count ?? 0;
  if (photos) parts.push(`${photos} photo${photos > 1 ? "s" : ""}`);
  if (videos) parts.push(`${videos} video${videos > 1 ? "s" : ""}`);
  return parts.join(" · ") || "—";
}
