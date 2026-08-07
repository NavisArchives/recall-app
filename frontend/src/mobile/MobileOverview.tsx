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
import { ShelfCardFull, NewChannelCard } from "./ShelfCardFull";
import { ArchiveProgress } from "@/components/admin/ArchiveProgress";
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
    // The shell frames this page (M75); it carries content only.
    <div className="flex flex-col gap-[26px]">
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
        {/*
          The first card is whole; the peek is on the right (M70).

          The strip is pulled to the screen edges to go full-bleed, and the
          symmetric `px` meant the *first* card sat half-cut at the left —
          which reads as a rendering fault, not as an invitation. A leading
          gutter and a trailing spacer put the cut where it means something:
          the next card, hinting there is more that way.
        */}
        <div className="thumb-strip -mx-[22px] flex gap-2.5 overflow-x-auto pl-[22px]">
          {strip.map((channel) => (
            <ShelfCardFull
              key={channel.id}
              channel={channel}
              live={channel.number === liveNumber}
              onPress={() => navigate("/admin/shelf")}
              // A strip: fixed 150×200, as frame 16h sizes it.
              className="h-[200px] w-[150px] flex-none"
            />
          ))}
          <NewChannelCard
            onPress={() => openAdd({ kind: "new" })}
            className="h-[200px] w-[150px] flex-none"
          />
          {/* Trailing padding on a horizontal scroller is unreliable across
              browsers; a spacer is not. */}
          <span aria-hidden className="w-[7px] flex-none" />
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

      {/* Same number, same component, same reading as the desktop (M97). */}
      {typeof suggestions?.health === "number" && (
        <ArchiveProgress health={suggestions.health} />
      )}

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
