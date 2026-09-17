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
import type { Mission } from "@/hooks/useAdminData";
import type { Channel, SubjectProfile } from "@/types";
import { listState } from "@/lib/listState";

/*
 * Overview — the phone's landing screen (wireframes-mobile.md; frame 16h).
 *
 * The sidebar and the desktop Overview, stacked in one scrolling column. The
 * order is a decision, not an accident: whose archive this is, what is on her
 * screen now, what the family could do next, how the archive is doing, what
 * happened lately. Identity first, chores last.
 */

const LABEL = "font-mono text-[10px] tracking-[0.16em] text-fg-faint";

/** "4 photos · “Christine” · with Géraldine" — from fields the API really has. */
function missionMeta(mission: Mission): string {
  const bits: string[] = [];
  if (
    mission.task_count &&
    (mission.task_kind === "describe_photos" || mission.task_kind === "add_photos")
  ) {
    bits.push(`${mission.task_count} photo${mission.task_count === 1 ? "" : "s"}`);
  }
  if (mission.channel) bits.push(`“${mission.channel.title}”`);
  if (mission.assignee) bits.push(`with ${mission.assignee.name}`);
  return bits.join(" · ");
}

/** SUGGESTED SUNDAY / IN PROGRESS — the status plus the day it appeared. */
function missionStatusLabel(mission: Mission): string {
  if (mission.status === "suggested") {
    const day = new Date(mission.created_at)
      .toLocaleDateString("en-GB", { weekday: "long" })
      .toUpperCase();
    return `SUGGESTED ${day}`;
  }
  return "IN PROGRESS";
}

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

/**
 * "Géraldine added 3 photos to “Christine”" → the line without its number,
 * and the number as a +3 mark. Presentation only: when no count is written
 * in the description, there is no mark — never a guessed one.
 */
function splitActivityCount(description: string): { line: string; count: number | null } {
  /*
    The nouns the backend actually writes (M120). "films" was missing, so a
    video upload logged "3 films" and rendered no mark — the same
    unreachable-feature bug this vocabulary was widened to fix, one kind
    over. "photographs" only matched by accident: `photos?` caught the
    "photo" prefix and left "graphs" to be glued back on below. Listing the
    longest forms first makes both explicit instead of lucky.
  */
  const match = description.match(
    /^(.*\b)(\d+)\s+(photographs?|photos?|films?|videos?|memories\b)(.*)$/
  );
  // A "+1" mark is noise, and stripping a singular leaves "added photo" —
  // the mark only earns its place from two upward.
  if (!match || Number(match[2]) < 2) return { line: description, count: null };
  return { line: `${match[1]}${match[3]}${match[4]}`, count: Number(match[2]) };
}

export function MobileOverview() {
  const navigate = useNavigate();
  const { openAdd } = useMobileUI();

  const { data: subject } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });
  const { data: channels } = useChannels();
  const { data: missions, isPending: missionsPending, isError: missionsFailed } = useMissions();
  const { data: suggestions } = useSuggestions();
  /*
    The third surface carrying the same LIVE guard (M213's narrow census).

    M208 gave it to the desktop shelf, M213 to the phone shelf, and the
    phone Overview — the screen a family sees most — never had it. As on
    both shelves: a COLD failure leaves `screen` undefined and the
    comparison is already false, so nothing claims LIVE either way. The
    guard is for the FAILED REFETCH, where React Query keeps the previous
    answer and this card would say a memory is on her screen now when it is
    not.
  */
  const {
    data: screen,
    isPending: screenPending,
    isError: screenFailed,
  } = useScreenState();
  const screenUnread = screenPending || screenFailed;
  /*
    The card beside the one M197 fixed, still doing it (M203's walk).

    M197 guarded the missions card in this very file and left the activity
    card underneath it reading `(activity ?? []).length === 0` — so a failed
    load still said "What the family does shows up here", which is a claim
    that nobody has touched the archive. Two cards, one screen, one commit
    apart. The file-level backstop cannot see it: the file already contains
    `listState`, so it passes.
  */
  const {
    data: activity,
    isPending: activityPending,
    isError: activityFailed,
  } = useActivity(3);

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
  const liveNumber = screenUnread ? null : (screen?.current_channel_number ?? null);
  const lastNumber = screen?.last_channel_number ?? null;
  const strip = [...(channels ?? [])].sort((a, b) => {
    const rank = (c: Channel) =>
      c.number === liveNumber ? 0 : c.number === lastNumber ? 1 : 2;
    return rank(a) - rank(b) || a.number - b.number;
  });

  // The card pair (frame 16h): the suggested one leads, the one already in
  // motion sits second — a suggestion is an invitation, work in progress is
  // merely a fact.
  const open = (missions ?? [])
    .filter((m) => m.status !== "completed")
    .sort((a, b) => (a.status === "suggested" ? 0 : 1) - (b.status === "suggested" ? 0 : 1))
    .slice(0, 2);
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
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[rgba(var(--ink),0.1)] text-3xl font-medium">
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
          <Link to="/admin/missions" className="text-[11px] text-[color:rgba(var(--ink),0.5)]">
            See all →
          </Link>
        </div>
        {/* A pair, not a list: the lead card is filled amber, the second is
            quiet. One invitation at full volume is enough. */}
        <div className={`grid gap-2.5 ${open.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {open.map((mission, index) => {
            const lead = index === 0;
            const meta = missionMeta(mission);
            return (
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
                className="flex flex-col rounded-card border p-4 px-[18px] text-left"
                style={
                  lead
                    ? { background: "var(--accent)", borderColor: "var(--accent)" }
                    : { borderColor: "rgba(var(--ink),.16)" }
                }
              >
                <p className="text-[14px] font-medium leading-[1.4] text-white">
                  {mission.title}
                </p>
                {meta && (
                  <p
                    className="mt-1.5 text-[12px] leading-[1.4]"
                    style={{ color: lead ? "rgba(var(--ink),.8)" : "var(--fgw-quiet)" }}
                  >
                    {meta}
                  </p>
                )}
                <span
                  className="mt-auto pt-2.5 font-mono text-[9px] tracking-[0.14em]"
                  style={{ color: lead ? "rgba(var(--ink),.7)" : "var(--fgw-dim)" }}
                >
                  {missionStatusLabel(mission)}
                </span>
              </button>
            );
          })}
        </div>
        {/*
          Found by M197's widened walk — `src/mobile/` had never been
          scanned, so this said "nothing waiting" whenever the missions
          request failed, on the screen the family sees most.
        */}
        {listState({
          isPending: missionsPending,
          isError: missionsFailed,
          count: open.length,
        }) === "error" && (
          <p className="text-[13px] text-fg-faint">
            The missions could not be loaded just now.
          </p>
        )}
        {listState({
          isPending: missionsPending,
          isError: missionsFailed,
          count: open.length,
        }) === "empty" && (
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
          <Link to="/admin/activity" className="text-[11px] text-[color:rgba(var(--ink),0.5)]">
            See all →
          </Link>
        </div>
        {(activity ?? []).slice(0, 3).map((row) => {
          const { line, count } = splitActivityCount(row.description);
          return (
            <div key={row.id} className="flex items-center justify-between gap-3">
              <p className="min-w-0 text-[13px] leading-[1.5] text-fg-muted">
                {line} · {timeAgo(row.created_at)}
              </p>
              {count !== null && (
                <span
                  className="flex-none rounded-full px-2 py-0.5 font-mono text-[11px] text-[color:rgba(var(--ink),0.7)]"
                  style={{ background: "rgba(var(--ink),.1)" }}
                >
                  +{count}
                </span>
              )}
            </div>
          );
        })}
        {listState({
          isPending: activityPending,
          isError: activityFailed,
          count: (activity ?? []).length,
        }) === "error" && (
          <p className="text-[13px] text-fg-faint">
            The activity could not be loaded just now.
          </p>
        )}
        {listState({
          isPending: activityPending,
          isError: activityFailed,
          count: (activity ?? []).length,
        }) === "empty" && (
          <p className="text-[13px] text-fg-faint">
            What the family does shows up here.
          </p>
        )}
      </section>
    </div>
  );
}

/** The strip's small card — frame 16a's own design, not the desktop tile. */
