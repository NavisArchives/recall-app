import { ImageIcon, ArrowUpRight, CreditCard, Monitor, Film } from "lucide-react";
import { Link } from "react-router-dom";
import {
  useChannels,
  useEngagementStream,
  useMissions,
  useNfcCards,
  useScreenState,
  useDeviceStream,
} from "@/hooks/useAdminData";
import { useDisplay } from "@/lib/DisplayContext";
import { durationLabel } from "@/lib/labels";
import { thumb } from "@/lib/thumb";
import { MissionMark } from "./kit";

const CARD = "ws-glass recall-card-enter rounded-[18px] box-border overflow-hidden";
const CAPS = "font-mono text-[10px] uppercase tracking-[0.16em]";

/**
 * Living-room glass Overview bento:
 *   Row 1: [ Living-room screen / Featured channel (2 cols) ] [ Time with archive (1 col) ] [ Missions (row-span-2) ]
 *   Row 2: [ Home hardware & cards (1 col) ]                  [ Memory shelf showcase (2 cols) ]
 *
 * Every card shows real archive data — no empty calendar grids, no hidden
 * single-line accordions, and no jarring light slabs inside the smoked-glass room.
 */
export function OverviewBento() {
  const { subjectName } = useDisplay();
  const { data: channels, isPending: channelsPending, isError: channelsFailed } = useChannels();
  const { data: screen, isError: screenFailed } = useScreenState();
  const { data: missions, isPending: missionsPending, isError: missionsFailed } = useMissions();
  const { data: cards, isPending: cardsPending, isError: cardsFailed } = useNfcCards();
  const { data: device, isPending: devicePending, isError: deviceFailed } = useDeviceStream();
  const {
    data: engagement,
    isPending: engagementPending,
    isError: engagementFailed,
  } = useEngagementStream();

  const deviceUnread = devicePending || deviceFailed;
  const engagementUnread = engagementPending || engagementFailed;
  const missionsUnread = missionsPending || missionsFailed;
  const cardsUnread = cardsPending || cardsFailed;
  const shelfUnread = channelsPending || channelsFailed;

  const watchedSeconds = engagement?.watched_today.seconds ?? 0;
  const bestDaySeconds = Math.max(
    watchedSeconds,
    ...(engagement?.by_day ?? []).map((d) => d.seconds)
  );
  const ringPercent = bestDaySeconds > 0 ? Math.round((watchedSeconds / bestDaySeconds) * 100) : 0;
  const sit = engagement?.longest_sit ?? null;

  const all = channels ?? [];
  // "On her screen now" only while the screen reports within the liveness
  // window (`live`); a channel it showed earlier is featured, not claimed live.
  const live = screen?.live ? (all.find((c) => c.number === screen.current_channel_number) ?? null) : null;
  const lastShown = all.find((c) => c.number === screen?.last_channel_number) ?? null;
  const featured = live ?? lastShown ?? all.find((c) => c.cover_url) ?? all[0] ?? null;
  const subject = subjectName?.trim() || "the archive";

  const rows = missions ?? [];
  const done = rows.filter((m) => m.status === "completed");
  const doing = rows.filter((m) => m.status === "in_progress");
  const open = rows.filter((m) => m.status !== "completed");
  const total = rows.length;
  const percent = total ? Math.round((done.length / total) * 100) : 0;
  const doingPercent = total ? Math.round((doing.length / total) * 100) : 0;

  const shelfPreview = all.filter((c) => c.id !== featured?.id).slice(0, 4);
  const displayStrip = shelfPreview.length >= 4 ? shelfPreview : all.slice(0, 4);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[290px_1fr_1fr_340px] grid-rows-[minmax(0,13fr)_minmax(0,11fr)] gap-4 pb-6">
      {/* ── Row 1, Col 1-2: Living-room display hero card ─────────────── */}
      <div className={`${CARD} col-span-2 row-start-1 flex gap-6 p-5 short:p-4`}>
        <div
          className="relative w-[clamp(120px,36%,240px)] flex-none overflow-hidden rounded-[13px]"
          style={{ border: "1px solid rgba(var(--ink),.12)" }}
        >
          {featured?.cover_url ? (
            <>
              <img
                src={thumb(featured.cover_url, 640)}
                alt=""
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(10,11,14,0.45) 0%, transparent 45%)",
                }}
              />
            </>
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-[rgba(var(--ink),0.03)]">
              <ImageIcon className="h-7 w-7" style={{ color: "rgba(var(--ink-cream),.3)" }} aria-hidden />
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className={`${CAPS} flex items-center gap-2`} style={{ color: "var(--accent-soft)" }}>
            <span
              className="h-[6px] w-[6px] rounded-full"
              style={{
                background: live ? "var(--accent-soft)" : "rgba(var(--ink-cream),.45)",
                boxShadow: live ? "0 0 10px rgba(226,154,104,.85)" : undefined,
              }}
            />
            {live
              ? `ON ${subject.toUpperCase()}'S SCREEN NOW`
              : screenFailed
                ? "SCREEN UNREACHABLE"
                : `FEATURED FOR ${subject.toUpperCase()}`}
          </div>

          {featured ? (
            <>
              <div className="mt-3.5 flex items-baseline gap-3 short:mt-2">
                <span
                  className="flex-none font-mono text-[22px] font-medium italic leading-none short:text-[18px]"
                  style={{ color: "var(--accent-soft)" }}
                >
                  {String(featured.number).padStart(2, "0")}
                </span>
                <span
                  className="line-clamp-2 min-w-0 text-[25px] font-light leading-[1.1] short:text-[20px]"
                  style={{ color: "var(--cream)", letterSpacing: "-.02em" }}
                  title={featured.title}
                >
                  {featured.title}
                </span>
              </div>
              <div
                className="mt-2 truncate font-mono text-[11px] uppercase tracking-[0.12em] short:mt-1"
                style={{ color: "rgba(var(--ink-cream),.56)" }}
              >
                {featured.content_type} ·{" "}
                {featured.content_type === "video"
                  ? featured.media_count ?? 0
                  : featured.photo_count || featured.media_count || 0}{" "}
                {featured.content_type === "video" ? "videos" : "items"}
              </div>

              <div className="mt-auto pt-2">
                {live &&
                  screen?.photo_index !== null &&
                  screen?.photo_index !== undefined &&
                  screen?.photo_count !== null &&
                  screen?.photo_count !== undefined && (
                    <div
                      className="font-mono text-[9px] font-medium tracking-[0.15em]"
                      style={{ color: "var(--accent-soft)" }}
                    >
                      NOW SHOWING · PHOTO {screen.photo_index + 1} OF {screen.photo_count}
                    </div>
                  )}
                <p
                  className="mt-1 line-clamp-3 text-[14px] font-light leading-[1.55] short:line-clamp-2 short:text-[13px]"
                  style={{ color: "rgba(var(--ink-cream),.74)" }}
                  title={featured.description || undefined}
                >
                  {featured.description || "No story added yet."}
                </p>
              </div>
            </>
          ) : (
            <p className="mt-4 text-[14px]" style={{ color: "var(--fg-soft)" }}>
              {screenFailed
                ? "We cannot reach the screen just now."
                : channelsFailed
                  ? "The channels could not be read just now."
                  : channelsPending
                    ? "Reading the channels…"
                    : "No channels in this archive yet."}
            </p>
          )}

          <div className="mt-4 flex flex-none items-center justify-end gap-2 short:mt-2.5">
            {featured && (
              <Link
                to={`/admin/channels/${featured.id}/preview`}
                className="inline-flex h-[38px] items-center gap-2 rounded-full pl-4 pr-1.5 text-[12px] font-medium transition-transform hover:scale-[1.01]"
                style={{
                  background: "var(--accent)",
                  color: "var(--on-chip-on)",
                  boxShadow:
                    "0 8px 22px rgba(var(--accent-channels), 0.3), inset 0 1px 0 rgba(255,255,255,0.28)",
                }}
              >
                <span>Preview channel</span>
                <span
                  className="flex h-[26px] w-[26px] items-center justify-center rounded-full"
                  style={{ background: "rgba(255, 255, 255, 0.22)", color: "var(--on-chip-on)" }}
                  aria-hidden
                >
                  <ArrowUpRight size={13} strokeWidth={2.3} />
                </span>
              </Link>
            )}
            <Link
              to="/admin/shelf"
              className="inline-flex h-[38px] items-center rounded-full px-4 text-[12px] font-medium transition-colors hover:bg-white/10"
              style={{
                border: "1px solid rgba(var(--ink),.18)",
                color: "rgba(var(--ink-cream),.86)",
              }}
            >
              All channels
            </Link>
          </div>
        </div>
      </div>

      {/* ── Row 1, Col 3: Time with the archive ───────────────────────── */}
      <div className={`${CARD} col-start-3 row-start-1 flex flex-col p-5 short:p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <div className={CAPS} style={{ color: "var(--fg-soft)" }}>
              TODAY
            </div>
            <div className="mt-1 text-[16px] font-light short:text-[14px]" style={{ color: "var(--cream)" }}>
              Time with the archive
            </div>
          </div>
          <Link
            to="/admin/insights"
            aria-label="Open Insights"
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(var(--ink),.12)" }}
          >
            <ArrowUpRight size={14} style={{ color: "rgba(var(--ink-cream),.75)" }} aria-hidden />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <DashedRing
            percent={engagementUnread ? 0 : ringPercent}
            label={engagementUnread ? "—" : durationLabel(watchedSeconds)}
            sub={engagementUnread ? "not known" : "watched today"}
          />
        </div>

        <div className="truncate text-[12px]" style={{ color: "rgba(var(--ink-cream),.62)" }}>
          {sit
            ? `Longest sit: ${Math.max(1, Math.round(sit.seconds / 60))} min` +
              (sit.channel_number !== null
                ? ` · Channel ${String(sit.channel_number).padStart(2, "0")}`
                : "")
            : engagementUnread
              ? "Her time at the screen could not be read."
              : "No time at the screen yet today"}
        </div>
      </div>

      {/* ── Row 1-2, Col 4: Family Missions (smoked glass, no beige slab) */}
      <div className={`${CARD} col-start-4 row-span-2 row-start-1 flex flex-col p-5 short:p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <div className={CAPS} style={{ color: "var(--fg-soft)" }}>
              FAMILY TASKS
            </div>
            <div className="mt-1 text-[16px] font-light" style={{ color: "var(--cream)" }}>
              Missions
            </div>
          </div>
          <span
            className="text-[28px] font-light leading-none tabular-nums"
            style={{ color: "var(--accent-soft)", letterSpacing: "-.02em" }}
          >
            {missionsUnread ? "—" : `${percent}%`}
          </span>
        </div>

        {/* Clean thin progress track */}
        <div className="mt-4">
          <div
            className="flex h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: "rgba(var(--ink),.09)" }}
          >
            {!missionsUnread && percent > 0 && (
              <div
                className="h-full"
                style={{ width: `${percent}%`, background: "var(--accent-soft)" }}
              />
            )}
            {!missionsUnread && doingPercent > 0 && (
              <div
                className="h-full"
                style={{
                  width: `${doingPercent}%`,
                  background: "rgba(var(--accent-channels),.38)",
                }}
              />
            )}
          </div>
          <div
            className="mt-2 flex items-center justify-between font-mono text-[10px] tracking-[0.08em]"
            style={{ color: "var(--fg-soft)" }}
          >
            <span>{missionsUnread ? "—" : `${done.length} DONE`}</span>
            <span>{missionsUnread ? "—" : `${open.length} OPEN`}</span>
          </div>
        </div>

        {/* Harmonious recessed smoked-glass task list */}
        <div className="ws-glass-inset mt-4 flex min-h-0 flex-1 flex-col rounded-[13px] p-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-medium" style={{ color: "var(--cream)" }}>
              Up next
            </span>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: "var(--fg-soft)" }}>
              {missionsUnread ? "—" : `${done.length}/${total}`}
            </span>
          </div>

          <ul className="scroll-thin mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {[...open, ...done.slice(0, 1)].slice(0, 6).map((m) => {
              const isDone = m.status === "completed";
              const shortTitle = m.title.replace(/\s+[—–]\s+.+$/, "").trim();
              return (
                <li
                  key={m.id}
                  title={m.title}
                  className="flex items-center gap-2.5 rounded-[10px] px-3 py-2.5"
                  style={{
                    background: "rgba(var(--ink),.04)",
                    border: "1px solid rgba(var(--ink),.08)",
                  }}
                >
                  <MissionMark
                    size={16}
                    state={isDone ? "done" : m.status === "in_progress" ? "doing" : "open"}
                  />
                  <span
                    className="min-w-0 flex-1 truncate text-[13px] font-light leading-none"
                    style={{
                      color: "var(--cream)",
                      textDecoration: isDone ? "line-through" : undefined,
                      opacity: isDone ? 0.5 : 0.92,
                    }}
                  >
                    {shortTitle}
                  </span>
                </li>
              );
            })}
            {!missionsUnread && total === 0 && (
              <li className="py-4 text-center text-[13px] font-light" style={{ color: "var(--fg-soft)" }}>
                Nothing waiting — the archive is in good shape.
              </li>
            )}
          </ul>

          <Link
            to="/admin/missions"
            className="mt-3 inline-flex items-center justify-between border-t pt-2.5 text-[12px] font-medium transition-opacity hover:opacity-80"
            style={{
              borderColor: "rgba(var(--ink),.08)",
              color: "var(--accent-soft)",
            }}
          >
            <span>Open all missions</span>
            <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>
      </div>

      {/* ── Row 2, Col 1: Home hardware & connected cards (always visible) */}
      <div className={`${CARD} col-start-1 row-start-2 flex min-h-0 flex-col justify-between p-5 short:p-4`}>
        <div className={CAPS} style={{ color: "var(--fg-soft)" }}>
          HOME SETUP
        </div>

        <div className="my-auto flex flex-col gap-2.5 pt-2">
          <Link
            to="/admin/devices"
            className="ws-glass-inset flex items-center gap-3 rounded-[12px] p-3 transition-colors hover:border-white/20"
          >
            <span
              className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px]"
              style={{
                background: "rgba(var(--accent-channels),.15)",
                color: "var(--accent-soft)",
              }}
            >
              <Monitor size={16} strokeWidth={1.7} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium" style={{ color: "var(--cream)" }}>
                Living-room display
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[11px]" style={{ color: "var(--fg-soft)" }}>
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    background: deviceUnread
                      ? "rgba(var(--ink),.35)"
                      : device?.display.online
                        ? "var(--live)"
                        : "rgba(var(--ink),.35)",
                  }}
                />
                {deviceUnread ? "Not known" : device?.display.online ? "Online" : "Offline"}
                {device?.software_version ? ` · v${device.software_version}` : ""}
              </span>
            </span>
            <ArrowUpRight size={13} style={{ color: "var(--fg-soft)" }} aria-hidden />
          </Link>

          <Link
            to="/admin/cards"
            className="ws-glass-inset flex items-center gap-3 rounded-[12px] p-3 transition-colors hover:border-white/20"
          >
            <span
              className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px]"
              style={{
                background: "rgba(var(--ink),.07)",
                color: "rgba(var(--ink-cream),.82)",
              }}
            >
              <CreditCard size={16} strokeWidth={1.7} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium" style={{ color: "var(--cream)" }}>
                Connected cards
              </span>
              <span className="mt-0.5 block text-[11px]" style={{ color: "var(--fg-soft)" }}>
                {cardsUnread
                  ? "Not known — could not be read"
                  : `${(cards ?? []).filter((c) => c.channel_id).length} of ${(cards ?? []).length} linked`}
              </span>
            </span>
            <ArrowUpRight size={13} style={{ color: "var(--fg-soft)" }} aria-hidden />
          </Link>
        </div>
      </div>

      {/* ── Row 2, Col 2-3: Memory shelf visual showcase (replaces empty calendar) */}
      <div className={`${CARD} col-span-2 col-start-2 row-start-2 flex min-h-0 flex-col p-5 short:p-4`}>
        <div className="flex items-center justify-between">
          <div>
            <div className={CAPS} style={{ color: "var(--fg-soft)" }}>
              MEMORY SHELF
            </div>
            <div className="mt-0.5 text-[16px] font-light short:text-[14px]" style={{ color: "var(--cream)" }}>
              Channels in {subject}'s living room
            </div>
          </div>
          <Link
            to="/admin/shelf"
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors hover:bg-white/10"
            style={{
              border: "1px solid rgba(var(--ink),.12)",
              color: "var(--accent-soft)",
            }}
          >
            <span>{shelfUnread ? "View shelf" : `All ${all.length}`}</span>
            <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>

        <div className="mt-3.5 grid min-h-0 flex-1 grid-cols-4 gap-3 short:mt-2.5">
          {displayStrip.map((ch) => (
            <Link
              key={ch.id}
              to={`/admin/channels/${ch.id}/preview`}
              className="on-media group relative flex min-h-0 flex-col justify-end overflow-hidden rounded-[12px] p-3 transition-transform hover:-translate-y-0.5"
              style={{
                background: "rgba(var(--ink),.06)",
                border: "1px solid rgba(var(--ink),.11)",
              }}
            >
              {ch.cover_url ? (
                <img
                  src={thumb(ch.cover_url, 320)}
                  alt=""
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center">
                  {ch.content_type === "video" ? (
                    <Film className="h-6 w-6 opacity-35" aria-hidden />
                  ) : (
                    <ImageIcon className="h-6 w-6 opacity-35" aria-hidden />
                  )}
                </span>
              )}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(8,9,12,0.88) 0%, rgba(8,9,12,0.34) 52%, rgba(8,9,12,0.12) 100%)",
                }}
              />
              <div className="relative z-10 min-w-0">
                <div
                  className="font-mono text-[13px] font-medium italic leading-none"
                  style={{ color: "#E29A68" }}
                >
                  {String(ch.number).padStart(2, "0")}
                </div>
                <div className="mt-1 truncate text-[13px] font-medium leading-tight text-white">
                  {ch.title}
                </div>
                <div className="mt-0.5 truncate font-mono text-[10px] text-white/65">
                  {ch.content_type === "video"
                    ? ch.media_count ?? 0
                    : ch.photo_count || ch.media_count || 0}{" "}
                  {ch.content_type === "video" ? "videos" : "items"}
                </div>
              </div>
            </Link>
          ))}
          {!shelfUnread && displayStrip.length === 0 && (
            <div
              className="col-span-4 flex items-center justify-center rounded-[12px] text-[13px]"
              style={{
                border: "1px dashed rgba(var(--ink),.12)",
                color: "var(--fg-soft)",
              }}
            >
              No channels created yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** A static arc — a drawn ring, not a spinner (charter: no motion). */
function DashedRing({ percent, label, sub }: { percent: number; label: string; sub: string }) {
  const r = 60;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative">
      <svg
        width="154"
        height="154"
        viewBox="0 0 154 154"
        className="h-[154px] w-[154px] short:h-[112px] short:w-[112px]"
        aria-hidden
      >
        <circle cx="77" cy="77" r={r} fill="none" stroke="rgba(var(--ink),.09)" strokeWidth="7" />
        <circle
          cx="77"
          cy="77"
          r={r}
          fill="none"
          stroke="var(--accent-soft)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${(c * percent) / 100} ${c}`}
          transform="rotate(-90 77 77)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[28px] font-light tabular-nums short:text-[21px]" style={{ color: "var(--cream)" }}>
          {label}
        </span>
        <span className="text-[11px] short:text-[10px]" style={{ color: "var(--fg-soft)" }}>
          {sub}
        </span>
      </div>
    </div>
  );
}
