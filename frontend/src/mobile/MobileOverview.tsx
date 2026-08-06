import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import {
  useActivity,
  useChannels,
  useMissions,
  useScreenState,
  useSuggestions,
} from "@/hooks/useAdminData";
import { useMobileUI } from "./MobileShell";
import type { Channel, SubjectProfile } from "@/types";

/*
 * Overview — the phone's landing screen (wireframes-mobile.md; frame 16a).
 *
 * The sidebar and the desktop Overview, stacked in one scrolling column. The
 * order is a decision, not an accident: whose archive this is, what is on her
 * screen now, what the family could do next, how the archive is doing, what
 * happened lately. Identity first, chores last.
 */

const LABEL = "font-mono text-[10px] tracking-[0.16em] text-fg-faint";

export function MobileOverview() {
  const navigate = useNavigate();
  const { openAdd } = useMobileUI();

  const { data: subject } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });
  const { data: channels } = useChannels();
  const { data: missions } = useMissions();
  const { data: suggestions } = useSuggestions();
  const { data: screen } = useScreenState();
  const { data: activity } = useActivity(3);

  const name = subject?.full_name || subject?.display_name || "—";
  const born = subject?.birth_date
    ? new Date(subject.birth_date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;
  const identity = [born && `Born ${born}`, subject?.residence].filter(Boolean).join(" · ");

  // Live or last-watched first, then the shelf order the desktop uses.
  const liveNumber = screen?.current_channel_number ?? null;
  const lastNumber = screen?.last_channel_number ?? null;
  const strip = [...(channels ?? [])].sort((a, b) => {
    const rank = (c: Channel) =>
      c.number === liveNumber ? 0 : c.number === lastNumber ? 1 : 2;
    return rank(a) - rank(b) || a.number - b.number;
  });

  const open = (missions ?? []).filter((m) => m.status !== "completed").slice(0, 3);
  const lines = (suggestions?.groups ?? []).slice(0, 3);

  return (
    <div className="flex flex-col gap-[26px] px-[22px] pb-8 pt-2.5">
      <section className="flex flex-col items-center gap-3 pt-1.5 text-center">
        {subject?.photo_url ? (
          <img
            src={subject.photo_url}
            alt=""
            className="h-24 w-24 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/10 text-3xl font-medium">
            {name.charAt(0)}
          </span>
        )}
        <div>
          <h1 className="text-[24px] font-bold leading-[1.15] tracking-[-0.01em]">{name}</h1>
          {identity && <p className="mt-1 text-[12px] text-fg-faint">{identity}</p>}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <span className={LABEL}>MEMORY SHELF</span>
        <div className="thumb-strip -mx-[22px] flex gap-2.5 overflow-x-auto px-[22px]">
          {strip.map((channel) => (
            <StripCard
              key={channel.id}
              channel={channel}
              live={channel.number === liveNumber}
              onOpen={() => navigate("/admin/shelf")}
            />
          ))}
          <button
            type="button"
            onClick={() => openAdd({ kind: "new" })}
            className="flex h-[200px] w-[150px] flex-none flex-col items-center justify-center rounded-card border border-dashed"
            style={{ borderColor: "rgba(255,255,255,.25)" }}
          >
            <span className="text-[26px] font-light text-white/50">+</span>
            <span className="mt-1 text-[10px] text-fg-faint">New channel</span>
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className={LABEL}>MISSIONS</span>
          <Link to="/admin/missions" className="text-[11px] text-white/50">
            View all →
          </Link>
        </div>
        {open.map((mission) => (
          <button
            key={mission.id}
            type="button"
            onClick={() =>
              mission.channel_id
                ? navigate(`/admin/edit-channel/${mission.channel_id}`, {
                    state: { missionId: mission.id },
                  })
                : navigate("/admin/missions")
            }
            className="rounded-card border p-4 px-[18px] text-left"
            style={{ borderColor: "rgba(255,255,255,.16)" }}
          >
            <p className="text-[14px] font-medium leading-[1.4]">{mission.title}</p>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] text-white/50">
                {mission.channel
                  ? `CHANNEL ${String(mission.channel.number).padStart(2, "0")}`
                  : mission.assignee
                    ? `FOR ${mission.assignee.name.toUpperCase()}`
                    : "OPEN"}
              </span>
              <span className="text-[12px] font-medium text-accent-soft">Start →</span>
            </div>
          </button>
        ))}
        {open.length === 0 && (
          <p className="text-[13px] text-fg-faint">
            Nothing waiting — new missions appear here.
          </p>
        )}
      </section>

      {/* No score, on either surface (M63) — see the note in Sidebar.tsx. */}
      {lines.length > 0 && (
        <section className="flex flex-col gap-3">
          <span className={LABEL}>NEEDS ATTENTION</span>
          {lines.map((group) => (
            <Link
              key={group.rule_key}
              to="/admin/missions"
              className="text-[13px] leading-[1.5] text-fg-muted"
            >
              • {group.label}
            </Link>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-3">
        {/* View all sits top-right, aligned with the section label, exactly as
            MISSIONS does — one shape for "there is more, over here". */}
        <div className="flex items-baseline justify-between">
          <span className={LABEL}>RECENT ACTIVITY</span>
          <Link to="/admin/activity" className="text-[11px] text-white/50">
            View all →
          </Link>
        </div>
        {(activity ?? []).slice(0, 3).map((row) => (
          <p key={row.id} className="text-[13px] leading-[1.5] text-fg-muted">
            · {row.description}
          </p>
        ))}
        {(activity ?? []).length === 0 && (
          <p className="text-[13px] text-fg-faint">
            What the family does shows up here.
          </p>
        )}
      </section>
    </div>
  );
}

/** The strip's small card — frame 16a's own design, not the desktop tile. */
function StripCard({
  channel,
  live,
  onOpen,
}: {
  channel: Channel;
  live: boolean;
  onOpen: () => void;
}) {
  const number = String(channel.number).padStart(2, "0");
  return (
    /*
     * Full-bleed, from design frame 16h (M64).
     *
     * This was a small thumbnail sitting in a bordered box with the text in
     * another box below it — boxes inside boxes, and the photograph the
     * smallest thing on a card that is entirely about a photograph. Now the
     * picture is the card and the words sit on it.
     */
    <button
      type="button"
      onClick={onOpen}
      className="relative h-[200px] w-[150px] flex-none overflow-hidden rounded-card text-left"
      style={{ background: "rgba(255,255,255,.06)" }}
    >
      {channel.cover_url && (
        <img src={channel.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}

      {/*
        The scrim is what makes white text safe on a photograph nobody has
        seen yet — a bright sky at the foot of the card would otherwise take
        the title with it. One of the two literals frame 16h specifies.
      */}
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,.82) 0%, rgba(0,0,0,.25) 45%, transparent 65%)",
        }}
      />

      {/* Only the channel actually on her screen right now. */}
      {live && (
        <span
          className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full px-2 py-1 font-mono text-[9px] tracking-[0.14em] text-white"
          style={{ background: "rgba(200,121,65,.92)" }}
        >
          <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-white" />
          LIVE
        </span>
      )}

      <span className="absolute inset-x-[14px] bottom-[13px]">
        <span className="block text-[15px] font-bold italic leading-none text-white/65">
          {number}
        </span>
        <span className="mt-1 block truncate text-[15px] font-medium leading-[1.25] text-white">
          {channel.title}
        </span>
      </span>
    </button>
  );
}
