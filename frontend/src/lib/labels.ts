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

/** "2h 05" past the hour, "24 min" under it, "0 min" honestly. */
export function durationLabel(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}`;
}

/** "just now", "4 min ago", "2 h ago", then the date. */
export function agoLabel(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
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
