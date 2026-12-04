import { Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { thumb } from "@/lib/thumb";
import type { ChannelWithMedia } from "@/types";

/**
 * Read-only view of a channel.
 *
 * When `embedded` is true (rendered inside `ChannelPreviewPage`), the page's
 * own header already carries the title, channel number, lock note, and actions,
 * so this component renders only the content — never repeating the title or
 * channel badge.
 */
export function ChannelReadOnly({
  channel,
  embedded = false,
  canEdit = false,
}: {
  channel: ChannelWithMedia;
  embedded?: boolean;
  /** The viewer may edit this channel: no "not yours to change" footnote. */
  canEdit?: boolean;
}) {
  const navigate = useNavigate();
  const { hasDevice } = useAuth();
  const number = String(channel.number).padStart(2, "0");
  const author = channel.created_by_name ?? channel.author?.name;
  const total = channel.media.length;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {!embedded && (
        <div className="flex flex-none flex-wrap items-center justify-between gap-4 pb-5 pt-2">
          <div>
            <h1 className="text-[38px] font-light leading-[1.06] tracking-[-0.02em] text-fg">
              Channel {number}
            </h1>
            <p className="mt-1.5 font-mono text-[11.5px] tracking-[0.06em] text-fg-faint">
              {channel.content_type} · {total} {total === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="ws-chip inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px]"
              style={{ color: "var(--fg-muted)" }}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden />
              {author
                ? `Only ${author} and the admins can change this`
                : "Only the admins can change this"}
            </span>
            {hasDevice && (
              <button
                type="button"
                onClick={() => navigate(`/channel/${number}`, { state: { entry: "direct" } })}
                className="ws-chip pressable rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors hover:border-accent"
                style={{ color: "var(--accent-soft)" }}
              >
                ▶ Open on screen
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-6 pb-6 lg:flex-row">
        {/* Left: lighter frosted-glass summary card with Channel Name prominently at top */}
        <aside className="ws-glass recall-card-enter flex flex-none flex-col gap-5 rounded-[22px] p-6 lg:w-[340px]">
          <div>
            <span className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
              CHANNEL NAME
            </span>
            <p className="mt-1.5 text-[21px] font-medium leading-[1.2]" style={{ color: "var(--cream)" }}>
              {channel.title}
            </p>
          </div>

          {channel.date && (
            <div>
              <span className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">DATE</span>
              <p className="mt-1 text-[15px] font-medium" style={{ color: "var(--cream)" }}>
                {new Date(channel.date).toLocaleDateString("en-GB", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          )}

          {channel.description && (
            <div className="min-h-0 flex-1 overflow-y-auto scroll-thin pr-1">
              <span className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
                ABOUT THIS CHANNEL
              </span>
              <p className="mt-2 text-[14.5px] leading-[1.68] text-fg-muted">
                {channel.description}
              </p>
            </div>
          )}

          {!canEdit && (
            <p className="mt-auto border-t border-white/[0.08] pt-4 text-[12.5px] leading-[1.6] text-fg-faint">
              You can read everything here and show it on her screen. Changing it is
              {author ? ` ${author}'s` : " an administrator's"} to do.
            </p>
          )}
        </aside>

        {/* Right: tall vertical editorial photo cards in a smooth horizontal strip */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="scroll-thin flex min-h-0 flex-1 snap-x snap-mandatory items-start gap-5 overflow-x-auto overflow-y-hidden pb-3">
            {channel.media.map((item, idx) => (
              <article
                key={item.id}
                className="recall-card-enter group relative flex h-[395px] w-[285px] flex-none snap-start flex-col justify-between overflow-hidden rounded-[24px] xl:h-[420px] xl:w-[300px]"
                style={{
                  ["--enter-i" as string]: idx,
                  background: "#101218",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  boxShadow: "0 18px 42px rgba(6, 8, 13, 0.42)",
                }}
              >
                {/* Full-bleed upper photograph/video melting into deep obsidian lower panel */}
                <div className="pointer-events-none absolute inset-0">
                  {item.url && item.file_type === "video" ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      className="h-[74%] w-full object-cover"
                    />
                  ) : item.url ? (
                    <img
                      src={thumb(item.url, 640)}
                      alt={item.caption ?? ""}
                      loading={idx < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-[74%] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="ws-glass h-[70%] w-full" />
                  )}

                  <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(12,13,18,0.22) 0%, rgba(12,13,18,0.03) 34%, rgba(13,14,19,0.72) 58%, rgba(13,14,19,0.97) 73%, #0d0e13 100%)",
                    }}
                  />
                </div>

                {/* Top-left subtle index pill */}
                <div className="relative z-10 p-4">
                  <span
                    className="rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.08em]"
                    style={{
                      background: "rgba(14, 16, 22, 0.62)",
                      border: "1px solid rgba(255, 255, 255, 0.16)",
                      color: "#f5f4f0",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                </div>

                {/* Bottom caption panel */}
                <div className="relative z-10 flex flex-col px-5 pb-5 pt-4">
                  <p
                    className="line-clamp-4 text-[14px] leading-[1.55]"
                    style={{
                      color: item.caption ? "#f5f4f0" : "rgba(245, 244, 240, 0.48)",
                    }}
                  >
                    {item.caption || "No description yet."}
                  </p>
                </div>
              </article>
            ))}

            {total === 0 && (
              <div className="ws-glass flex h-[240px] w-full items-center justify-center rounded-[22px] text-sm text-fg-faint">
                Nothing in this channel yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
