import { ChevronDown, Mic, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { placeholderProps } from "@/lib/placeholder";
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
        ...(width ? { width, flex: "none" } : null),
        ...(pushRight ? { marginLeft: "auto" } : null),
      }}
    >
      <div className={`${CAPS} px-1 pb-2`} style={{ color: "rgba(242,241,238,.6)" }}>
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
  const { data: channels } = useChannels();
  const { data: people } = usePeople();
  const { data: missions } = useMissions();
  const { data: cards } = useNfcCards();
  const { data: suggestions } = useSuggestions();
  const { data: content } = useContentStream();
  const { data: device } = useDeviceStream();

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
      <div className="flex items-end justify-between">
        <div>
          <h1
            className="text-[44px] font-light leading-[1.05]"
            style={{ color: "var(--cream)", letterSpacing: "-.01em" }}
          >
            Welcome back, <em className="italic">{first || "there"}</em>
          </h1>
          <div className="mt-3 flex items-center gap-[9px] text-[13px]">
            <button
              type="button"
              onClick={() => navigate("/profiles", { state: { from: "/admin" } })}
              className="inline-flex items-center gap-[7px] font-medium"
              style={{ color: "var(--cream)" }}
            >
              {subject ? `${subject}'s archive` : "This archive"}
              <ChevronDown size={11} strokeWidth={2} style={{ color: "rgba(242,241,238,.7)" }} />
            </button>
            {/* Silent while loading rather than wrong for a frame. */}
            {device && (
              <span style={{ color: "rgba(242,241,238,.6)" }}>
                {lastSeen ? `· synced ${agoLabel(lastSeen)}` : "· not synced yet"}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-end gap-11">
          {[
            [all.length, all.length === 1 ? "Channel" : "Channels"],
            [photographs, photographs === 1 ? "Photograph" : "Photographs"],
            [contributors, contributors === 1 ? "Contributor" : "Contributors"],
          ].map(([value, label]) => (
            <div key={String(label)}>
              <span
                className="text-[40px] font-medium leading-none"
                style={{ color: "var(--cream)", letterSpacing: "-.02em" }}
              >
                {value}
              </span>
              <div className="mt-1.5 text-[12px]" style={{ color: "rgba(242,241,238,.6)" }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-end gap-3.5">
        {/*
          The ask bar is a real field that is honestly not ready (F26).

          It was a span dressed as an input — the most inviting element on the
          page, and pressing it did nothing at all. A control that looks
          usable and is not is the fault the placeholder register exists to
          catch, and this one had slipped past it. It is now a genuine input
          and a genuine button, both `disabled`, both registered, so the
          cursor, the screen reader and the register all say the same thing:
          this arrives with M104.
        */}
        <div
          {...placeholderProps("ask.retrieval")}
          className="flex h-[52px] w-[390px] flex-none items-center gap-2.5 rounded-full pl-5 pr-1.5"
          style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.14)" }}
        >
          <Search size={15} strokeWidth={1.7} style={{ color: "rgba(242,241,238,.6)" }} aria-hidden />
          <input
            disabled
            placeholder={subject ? `Ask about ${subject}'s archive…` : "Ask about this archive…"}
            aria-label="Ask about the archive — not yet available"
            className="w-full cursor-not-allowed bg-transparent text-[13px] outline-none placeholder:font-light placeholder:italic"
            style={{ color: "var(--cream)" }}
          />
          <button
            type="button"
            disabled
            aria-label="Ask by voice — not yet available"
            className="ml-auto flex h-[42px] w-[42px] flex-none cursor-not-allowed items-center justify-center rounded-full"
            style={{ background: "#efeae2" }}
          >
            <Mic size={18} strokeWidth={1.7} color="#000" aria-hidden />
          </button>
        </div>

        <Pill label="DESCRIBED" pushRight>
          {/* An archive with no photographs has no share to describe: "—". */}
          <div
            className="rounded-full px-5 py-[13px] text-[13px] font-medium leading-none"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            {described === null ? "—" : `${described}%`}
          </div>
        </Pill>

        <Pill label="NFC LINKED">
          <div
            className="rounded-full px-5 py-[13px] text-[13px] font-medium leading-none"
            style={{ background: "rgba(255,255,255,.09)", color: "var(--cream)" }}
          >
            {linked} of {allCards.length}
          </div>
        </Pill>

        <Pill label="MISSIONS" width={270}>
          {/*
            Hatched, not filled: the bar is a texture with the done share laid
            over it, so a low number reads as "early" rather than as a gauge
            sitting near empty. Static — the charter defers motion.
          */}
          <div
            className="relative h-[41px] overflow-hidden rounded-full"
            style={{
              border: "1px solid rgba(255,255,255,.13)",
              backgroundImage:
                "repeating-linear-gradient(115deg, rgba(255,255,255,.09) 0 2px, transparent 2px 8px)",
            }}
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${missionPercent}%`, background: "rgba(200,121,65,.28)" }}
            />
            <span
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[13px] font-medium leading-none"
              style={{ color: "var(--cream)" }}
            >
              {doneMissions} of {totalMissions} done
            </span>
          </div>
        </Pill>

        <Pill label="THIS WEEK">
          <WeekAdditions added={content?.additions.this_week ?? 0} />
        </Pill>
      </div>
    </div>
  );
}

/** Photographs and videos added this week — the content stream's own count. */
function WeekAdditions({ added }: { added: number }) {
  return (
    <div
      className="rounded-full px-5 py-[13px] text-[13px] font-medium leading-none"
      style={{ border: "1px solid rgba(255,255,255,.16)", color: "rgba(242,241,238,.85)" }}
    >
      {added > 0 ? `+${added} photos` : "None this week"}
    </div>
  );
}
