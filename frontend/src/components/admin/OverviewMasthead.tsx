import { ChevronDown, Mic, Plus, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import {
  useChannels,
  useContentStream,
  useDeviceStream,
  useMissions,
  useNfcCards,
  usePeople,
  useSuggestions,
} from "@/hooks/useAdminData";
import { agoLabel } from "@/lib/labels";

const CAPS = "font-mono text-[9px] tracking-[0.14em]";

/** A stat pill's label sits above it, quiet and small. */
function Pill({
  label,
  children,
  width,
  pushRight = false,
}: {
  label: string;
  children: React.ReactNode;
  width?: number;
  /** The first pill carries the gap: the group sits opposite the ask bar. */
  pushRight?: boolean;
}) {
  return (
    <div
      style={{
        /* A width is a preference, not a floor: the pill may shrink and it
           may wrap, but it may never push a neighbour out of the row. */
        ...(width ? { width, maxWidth: "100%", flex: "0 1 auto", minWidth: 0 } : null),
        ...(pushRight ? { marginLeft: "auto" } : null),
      }}
    >
      <div className={`${CAPS} px-1 pb-2`} style={{ color: "var(--fg-soft)" }}>
        {label}
      </div>
      {children}
    </div>
  );
}

/**
 * The top of the 20a Overview: who is back, whose archive, how far along.
 *
 * The counts used to live in a left sidebar that 20a does away with — the
 * design gives every page its full width and puts the archive's size here
 * instead, beside the greeting, where it reads as context rather than as a
 * permanent instrument panel.
 *
 * Every number is the archive's own. The design frame shows 6 / 34 / 3 and a
 * described 71%; those are the mockup's example family, and rendering them
 * literally would be a dashboard that lies to whoever is looking at it.
 */
export function OverviewMasthead() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { subjectName } = useDisplay();
  const { data: channels, isPending: channelsPending, isError: channelsFailed } = useChannels();
  const { data: people, isPending: peoplePending, isError: peopleFailed } = usePeople();
  const { data: missions, isPending: missionsPending, isError: missionsFailed } = useMissions();
  const { data: cards, isPending: cardsPending, isError: cardsFailed } = useNfcCards();
  const { data: suggestions } = useSuggestions();
  const { data: content, isPending: contentPending, isError: contentFailed } = useContentStream();
  const { data: device } = useDeviceStream();

  /*
    Every figure here waits for its own load (F87/M205).

    Measured on screen in the states harness: with the archive unreachable
    this masthead read "0 Channels · 0 Photographs · 0 Contributors",
    "NFC LINKED 0 of 0", "MISSIONS 0 of 0 done" — at 40px, on the first
    screen an administrator sees. Beside the same page in `ready` it reads
    8, 10, 5. Four separate claims about how much a family has gathered,
    every one of them invented from `?? []`.

    Each count is gated on ITS OWN query rather than on a page-wide flag:
    these are four different requests, and one failing says nothing about
    the other three. Showing what did arrive is right; the dash is only for
    the figure that is genuinely not known.
  */
  const unknown = "—";
  const shelfUnread = channelsPending || channelsFailed;
  const peopleUnread = peoplePending || peopleFailed;
  const cardsUnread = cardsPending || cardsFailed;
  const missionsUnread = missionsPending || missionsFailed;

  const all = channels ?? [];
  const photographs = all.reduce((n, c) => n + (c.photo_count ?? c.media_count ?? 0), 0);
  const contributors = (people ?? []).filter((p) => p.role !== "user").length;

  const allCards = cards ?? [];
  const linked = allCards.filter((c) => c.channel_id).length;

  const openMissions = (missions ?? []).filter((m) => m.status !== "completed").length;
  const doneMissions = (missions ?? []).filter((m) => m.status === "completed").length;
  const totalMissions = openMissions + doneMissions;
  const missionPercent = totalMissions ? Math.round((doneMissions / totalMissions) * 100) : 0;

  /*
   * Fed by M103's streams: the described share and the week's additions from
   * `content`, the synced line from `device`. Their placeholder-register
   * entries are retired — these are the archive's own numbers now.
   */
  const described = content?.described.pct ?? null;
  const lastSeen = device?.display.last_seen_at ?? null;
  void suggestions;

  const first = (profile?.name ?? "").trim().split(/\s+/)[0];
  const subject = subjectName?.trim() || null;

  return (
    <div className="flex-none">
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1
            className="text-[42px] font-light leading-[1.06] short:text-[34px]"
            style={{ color: "var(--cream)", letterSpacing: "-.02em" }}
          >
            Welcome back,{" "}
            <span style={{ color: "var(--accent-soft)" }}>{first || "there"}</span>
          </h1>
          <div className="mt-2.5 flex items-center gap-[9px] text-[13px]">
            <button
              type="button"
              /* "Christine's archive ⌄" opens the archive, not the profile
                 selector (owner-directed): pressing the archive's name was
                 answering "who am I" when the question is "whose archive is
                 this". Switching profiles is one explicit action on /users. */
              onClick={() => navigate("/admin/users")}
              className="inline-flex items-center gap-[7px] font-medium"
              style={{ color: "var(--cream)" }}
            >
              {subject ? `${subject}'s archive` : "This archive"}
              <ChevronDown size={11} strokeWidth={2} style={{ color: "rgba(var(--ink-cream),.65)" }} />
            </button>
            {/* Silent while loading rather than wrong for a frame. */}
            {device && (
              <span style={{ color: "var(--fg-soft)" }}>
                {lastSeen ? `· synced ${agoLabel(lastSeen)}` : "· ready to pair"}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-end gap-9">
          {[
            [shelfUnread ? unknown : all.length, all.length === 1 ? "Channel" : "Channels"],
            [
              shelfUnread ? unknown : photographs,
              photographs === 1 ? "Memory" : "Memories",
            ],
            [
              peopleUnread ? unknown : contributors,
              contributors === 1 ? "Contributor" : "Contributors",
            ],
          ].map(([value, label], idx) => (
            <div
              key={String(label)}
              className={idx > 0 ? "pl-8" : ""}
              style={idx > 0 ? { borderLeft: "1px solid rgba(var(--ink),.1)" } : undefined}
            >
              <span
                className="text-[36px] font-light leading-none tabular-nums short:text-[30px]"
                style={{ color: "var(--cream)", letterSpacing: "-.025em" }}
              >
                {value}
              </span>
              <div className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--fg-soft)" }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/*
        Unified smoked-glass utility bar: Ask bar + restrained glass metric pills
        + primary "New channel" action. Wraps cleanly on narrower viewports.
      */}
      <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-3 short:mt-4">
        <button
          type="button"
          onClick={() => navigate("/admin/ask")}
          aria-label={subject ? `Ask about ${subject}'s archive` : "Ask about this archive"}
          className="ws-chip flex h-[48px] w-full min-w-[220px] max-w-[380px] flex-1 items-center gap-2.5 rounded-full pl-5 pr-1.5 text-left transition-colors hover:border-white/25"
        >
          <Search size={15} strokeWidth={1.7} style={{ color: "var(--fg-soft)" }} aria-hidden />
          <span
            className="w-full text-[13px] font-light"
            style={{ color: "var(--fg-hint)" }}
          >
            {subject ? `Search ${subject}'s archive…` : "Search this archive…"}
          </span>
          <span
            aria-hidden
            className="ml-auto flex h-[36px] w-[36px] flex-none items-center justify-center rounded-full"
            style={{ background: "rgba(var(--accent-channels),.2)", color: "var(--accent-soft)" }}
          >
            <Mic size={16} strokeWidth={1.8} />
          </span>
        </button>

        <Pill label="DESCRIBED" pushRight>
          <div
            className="ws-chip flex h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-medium leading-none tabular-nums"
            style={{ color: "var(--cream)" }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--accent-soft)" }}
              aria-hidden
            />
            {described === null ? "—" : `${described}%`}
          </div>
        </Pill>

        <Pill label="CARDS LINKED">
          <div
            className="ws-chip flex h-[40px] items-center rounded-full px-4 text-[13px] font-medium leading-none tabular-nums"
            style={{ color: "var(--cream)" }}
          >
            {cardsUnread ? unknown : `${linked} of ${allCards.length}`}
          </div>
        </Pill>

        <Pill label="MISSIONS" width={210}>
          <div className="ws-chip relative flex h-[40px] items-center overflow-hidden rounded-full px-4">
            <span
              className="absolute inset-y-0 left-0"
              style={{
                width: missionsUnread ? "0%" : `${missionPercent}%`,
                background: "rgba(var(--accent-channels),.24)",
              }}
            />
            <span
              className="relative text-[13px] font-medium leading-none tabular-nums"
              style={{ color: "var(--cream)" }}
            >
              {missionsUnread ? unknown : `${doneMissions} of ${totalMissions} done`}
            </span>
          </div>
        </Pill>

        <Pill label="THIS WEEK">
          <WeekAdditions
            added={content?.additions.this_week ?? 0}
            unknown={contentPending || contentFailed}
          />
        </Pill>

        <Link
          to="/admin/create-channel"
          className="inline-flex h-[42px] items-center gap-2.5 rounded-full pl-4 pr-1.5 text-[13px] font-medium leading-none shadow-lg transition-transform hover:scale-[1.01]"
          style={{
            background: "var(--accent)",
            color: "var(--on-chip-on)",
            boxShadow: "0 8px 24px rgba(var(--accent-channels), 0.32), inset 0 1px 0 rgba(255,255,255,0.28)",
          }}
        >
          <span>New channel</span>
          <span
            className="flex h-[30px] w-[30px] items-center justify-center rounded-full"
            style={{ background: "rgba(255, 255, 255, 0.22)", color: "var(--on-chip-on)" }}
            aria-hidden
          >
            <Plus size={14} strokeWidth={2.4} />
          </span>
        </Link>
      </div>
    </div>
  );
}

/** Photographs and videos added this week — the content stream's own count. */
function WeekAdditions({ added, unknown }: { added: number; unknown: boolean }) {
  return (
    <div
      className="ws-chip flex h-[40px] items-center rounded-full px-4 text-[13px] font-medium leading-none tabular-nums"
      style={{ color: added > 0 ? "var(--accent-soft)" : "rgba(var(--ink-cream),.78)" }}
    >
      {unknown ? "—" : added > 0 ? `+${added} memories` : "None this week"}
    </div>
  );
}
