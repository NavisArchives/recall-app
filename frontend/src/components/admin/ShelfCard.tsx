import { Link } from "react-router-dom";
import { ImageIcon } from "lucide-react";
import type { Channel } from "@/types";

export type ScreenBadge = "live" | "last" | null;

/**
 * A channel as it sits on the shelf: a small screen in a wooden set, with
 * its number and title beneath. The set that is playing right now wears an
 * amber frame; when her screen has been quiet a while, the frame moves to
 * the memory she came back to last, so the shelf is never dead.
 */
export function ShelfCard({
  channel,
  badge = null,
  canEdit,
  onOpen,
}: {
  channel: Channel;
  badge?: ScreenBadge;
  canEdit: boolean;
  onOpen?: () => void;
}) {
  const number = String(channel.number).padStart(2, "0");
  const live = badge === "live";

  const media = [
    channel.photo_count ? `${channel.photo_count} photo${channel.photo_count > 1 ? "s" : ""}` : "",
    channel.video_count ? `${channel.video_count} video${channel.video_count > 1 ? "s" : ""}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="group flex flex-col"
      style={canEdit ? undefined : { opacity: 0.35 }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="relative block w-full text-left"
        style={{
          border: live ? "3px solid var(--accent)" : "1px solid rgba(255,255,255,.22)",
          borderRadius: 12,
          background: live ? "#1a1512" : "#161311",
          boxShadow: "0 18px 30px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.14)",
          cursor: canEdit || onOpen ? "pointer" : "default",
        }}
      >
        <span
          className="relative block aspect-[4/5.1] overflow-hidden"
          style={{ borderRadius: "9px 9px 0 0" }}
        >
          {channel.cover_url ? (
            <img
              src={channel.cover_url}
              alt=""
              className={`h-full w-full object-cover ${canEdit ? "transition-[filter] group-hover:brightness-110" : ""}`}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-white/[0.04]">
              <ImageIcon className="h-8 w-8 text-fg-faint" aria-hidden />
            </span>
          )}

          {badge && (
            <span
              className="absolute left-2 top-2 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.1em]"
              style={
                live
                  ? { background: "var(--accent)", color: "#fff" }
                  : { background: "rgba(0,0,0,.65)", color: "var(--accent-soft)", border: "1px solid var(--accent)" }
              }
            >
              {live ? "ON SCREEN" : "LAST WATCHED"}
            </span>
          )}

          {/* Hover offers the two things worth doing to a memory. */}
          {canEdit && (
            <span className="absolute inset-x-0 bottom-0 flex gap-2 p-2 opacity-0 transition-opacity group-hover:opacity-100">
              <Link
                to={`/channel/${number}`}
                state={{ entry: "direct" }}
                onClick={(e) => e.stopPropagation()}
                className="rounded-full px-3 py-1.5 text-xs"
                style={{ background: "rgba(0,0,0,.75)", border: "1px solid rgba(255,255,255,.25)" }}
              >
                Open
              </Link>
              <Link
                to={`/admin/edit-channel/${channel.id}`}
                onClick={(e) => e.stopPropagation()}
                className="rounded-full px-3 py-1.5 text-xs"
                style={{ background: "rgba(0,0,0,.75)", border: "1px solid rgba(255,255,255,.25)" }}
              >
                Edit
              </Link>
            </span>
          )}
        </span>

        {/* The set's base — what makes a photograph read as a screen. */}
        <span
          className="block h-3"
          style={{
            borderRadius: "0 0 9px 9px",
            background: live
              ? "linear-gradient(180deg,#2a2017,#0f0b08)"
              : "linear-gradient(180deg,#241c15,#0e0a07)",
            borderTop: "1px solid rgba(255,255,255,.07)",
          }}
        />
      </button>

      <div className="mt-2.5 flex items-baseline gap-2 whitespace-nowrap">
        <span className="font-light italic" style={{ fontSize: 22 }}>
          {number}
        </span>
        <span className="min-w-0 flex-1 truncate text-[16px]">{channel.title}</span>
      </div>
      <p className="mt-1 font-mono text-[11px] text-fg-faint">
        {media || (channel.content_type === "video" ? "video" : "album")}
      </p>
    </div>
  );
}

/** The last tile on the shelf: an empty set waiting for a memory. */
export function NewChannelCard() {
  return (
    <Link
      to="/admin/create-channel"
      className="flex flex-col items-center justify-center gap-2 rounded-xl transition-colors hover:border-accent"
      style={{
        border: "1px dashed rgba(255,255,255,.3)",
        aspectRatio: "4 / 5.4",
      }}
    >
      <span className="text-3xl font-light text-fg-faint">+</span>
      <span className="text-[13px] text-fg-muted">New channel</span>
    </Link>
  );
}
