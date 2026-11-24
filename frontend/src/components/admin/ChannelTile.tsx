import { CreditCard, ImageIcon } from "lucide-react";
import { thumb } from "@/lib/thumb";
import { Link } from "react-router-dom";
import type { Channel } from "@/types";

/**
 * Tall vertical editorial channel card for the horizontal Memory Shelf strip:
 * full-bleed cover photograph on top melting seamlessly into a deep obsidian
 * bottom panel with refined title, short description, pill CTA, and bottom
 * metadata footer.
 */
export function ChannelTile({
  channel,
  live = false,
  linked = false,
  cardsUnread = false,
  linking = false,
  needsDescriptions = 0,
  index = 0,
  to,
}: {
  channel: Channel;
  live?: boolean;
  linked?: boolean;
  cardsUnread?: boolean;
  linking?: boolean;
  needsDescriptions?: number;
  index?: number;
  to: string;
}) {
  const isVideo = channel.content_type === "video";
  const count = isVideo
    ? (channel.video_count || channel.media_count || 0)
    : (channel.photo_count || channel.media_count || 0);
  const unit = isVideo
    ? count === 1
      ? "video"
      : "videos"
    : count === 1
      ? "photograph"
      : "photographs";
  const number = String(channel.number).padStart(2, "0");

  const state: { text: string; warn: boolean } = linking
    ? { text: "card linking", warn: true }
    : needsDescriptions > 0
      ? { text: `${needsDescriptions} need descriptions`, warn: true }
      : cardsUnread
        ? { text: "", warn: false }
        : linked
          ? { text: "card linked", warn: false }
          : { text: "no card yet", warn: true };

  return (
    <Link
      to={to}
      className="recall-card-enter pressable group relative flex h-[480px] w-[300px] flex-none snap-start flex-col justify-between overflow-hidden rounded-[26px] transition-transform duration-200 hover:-translate-y-1 xl:h-[520px] xl:w-[322px]"
      style={{
        ["--enter-i" as string]: index,
        background: "#101218",
        border: live
          ? "1.5px solid var(--accent)"
          : "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow: "0 24px 54px rgba(6, 8, 13, 0.45)",
      }}
    >
      {/* Full-bleed upper photograph fading seamlessly into deep obsidian bottom */}
      <div className="pointer-events-none absolute inset-0">
        {channel.cover_url ? (
          <img
            src={thumb(channel.cover_url, 640)}
            alt=""
            loading={index < 4 ? "eager" : "lazy"}
            decoding="async"
            className="h-[72%] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="ws-glass flex h-[66%] w-full items-center justify-center">
            <ImageIcon
              className="h-9 w-9"
              style={{ color: "rgba(var(--ink-cream),.28)" }}
              aria-hidden
            />
          </div>
        )}

        {/* Smooth atmospheric transition from photograph into obsidian lower panel */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(12,13,18,0.28) 0%, rgba(12,13,18,0.04) 28%, rgba(13,14,19,0.72) 55%, rgba(13,14,19,0.97) 70%, #0d0e13 100%)",
          }}
        />
      </div>

      {/* Top row: channel number (or LIVE pill) only — card status lives cleanly in the footer */}
      <div className="on-media relative z-10 flex items-center justify-between p-4">
        {live ? (
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.16em]"
            style={{ background: "rgba(14,16,22,0.72)", border: "1px solid rgba(var(--accent-channels),0.55)", color: "var(--accent-soft)" }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--accent-soft)" }}
              aria-hidden
            />
            LIVE · {number}
          </span>
        ) : (
          <span
            className="rounded-full px-3 py-1.5 font-mono text-[11px] font-medium leading-none tracking-[0.06em]"
            style={{
              background: "rgba(14,16,22,0.58)",
              border: "1px solid rgba(255,255,255,0.16)",
              color: "#f5f4f0",
              backdropFilter: "blur(10px)",
            }}
          >
            Channel {number}
          </span>
        )}
      </div>

      {/* Bottom editorial panel: title, description, media meta, then card status (left) + Open channel (right) */}
      <div className="on-media relative z-10 flex flex-col px-5 pb-5 pt-4">
        <h3
          className="line-clamp-2 text-[23px] font-normal leading-[1.14]"
          style={{
            color: "#f5f4f0",
            fontFamily: 'Georgia, "Cormorant Garamond", "Iowan Old Style", serif',
            letterSpacing: "-0.015em",
          }}
        >
          {channel.title}
        </h3>

        {channel.description && (
          <p
            className="mt-2 line-clamp-2 text-[12.5px] leading-[1.5]"
            style={{ color: "rgba(245, 244, 240, 0.58)" }}
          >
            {channel.description}
          </p>
        )}

        <p
          className="mt-3.5 font-mono text-[10.5px] tracking-[0.05em]"
          style={{ color: "rgba(245, 244, 240, 0.56)" }}
        >
          {channel.content_type} · {count} {unit}
        </p>

        <div
          className="mt-4 flex items-center justify-between gap-2 border-t pt-3.5"
          style={{ borderColor: "rgba(255, 255, 255, 0.09)" }}
        >
          {!cardsUnread && state.text ? (
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.04em]"
              style={{
                color: state.warn ? "var(--accent-soft)" : "rgba(245, 244, 240, 0.72)",
              }}
            >
              <CreditCard size={13} strokeWidth={1.7} aria-hidden />
              {state.text}
            </span>
          ) : (
            <span />
          )}

          <span
            className="inline-flex items-center rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition-colors group-hover:brightness-115"
            style={{
              background: "rgba(226, 154, 104, 0.14)",
              border: "1px solid rgba(226, 154, 104, 0.34)",
              color: "#f0c3a0",
            }}
          >
            Open channel
          </span>
        </div>
      </div>
    </Link>
  );
}
