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
  const health = suggestions?.health;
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
            className="flex h-[135px] w-[118px] flex-none flex-col items-center justify-center rounded-card border border-dashed"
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

      {health != null && (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className={LABEL}>ARCHIVE HEALTH</span>
            <span className="text-[15px] font-bold">{health}%</span>
          </div>
          <div className="h-[5px] overflow-hidden rounded-[3px] bg-white/10">
            <div
              className="h-full rounded-[3px] bg-accent"
              style={{ width: `${health}%` }}
            />
          </div>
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
    <button
      type="button"
      onClick={onOpen}
      className="flex w-[118px] flex-none flex-col gap-2 rounded-card p-3 text-left"
      style={{
        border: live ? "1.5px solid var(--accent)" : "1px solid rgba(255,255,255,.16)",
      }}
    >
      <span className="block h-[72px] w-full overflow-hidden rounded-[14px] bg-white/[.06]">
        {channel.cover_url && (
          <img src={channel.cover_url} alt="" className="h-full w-full object-cover" />
        )}
      </span>
      <span>
        <span
          className="block font-mono text-[9px] leading-none"
          style={{ color: live ? "var(--accent)" : "rgba(255,255,255,.5)" }}
        >
          {number} · {live ? "LIVE" : channel.content_type.toUpperCase()}
        </span>
        <span className="mt-1 block truncate text-[12px] font-medium leading-[1.3]">
          {channel.title}
        </span>
      </span>
    </button>
  );
}
