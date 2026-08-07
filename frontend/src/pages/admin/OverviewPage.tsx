import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useMissions, usePeople, useScreenState } from "@/hooks/useAdminData";
import { ShelfCard, NewChannelCard, type ScreenBadge } from "@/components/admin/ShelfCard";
import { MissionCard } from "@/components/admin/MissionCard";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { MobileOverview } from "@/mobile/MobileOverview";
import { useIsMobile } from "@/mobile/useIsMobile";
import { StatusPill } from "@/components/admin/StatusPill";
import { OverviewMasthead } from "@/components/admin/OverviewMasthead";

import { roleLabel } from "@/lib/labels";

const LABEL = "font-mono text-[12px] tracking-[0.16em] text-fg-muted";

/**
 * The homepage of the management area: what is on her screen, what the
 * family could do next, and who is keeping this archive alive — in that
 * order. Nothing is created from here except a channel, which belongs on
 * the shelf itself rather than in a button floating above everything.
 */
export function OverviewPage() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileOverview /> : <OverviewDesktop />;
}

function OverviewDesktop() {

  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();

  const { data: channels } = useChannels();
  const { data: missions } = useMissions();
  const { data: people } = usePeople();
  const { data: screen } = useScreenState();

  const all = channels ?? [];
  // What she is watching — or came back to last — leads the shelf, then the
  // newest. Six of them, so the empty set that starts a new memory closes the
  // row as its seventh tile rather than dropping to a second row on its own.
  const featured = screen?.current_channel_number ?? screen?.last_channel_number ?? null;
  const shelf = [...all]
    .sort((a, b) => {
      if (a.number === featured) return -1;
      if (b.number === featured) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 6);

  const contributors = (people ?? []).filter((p) => p.role !== "user");
  const openMissions = (missions ?? []).filter((m) => m.status !== "completed").slice(0, 3);

  const badgeFor = (number: number): ScreenBadge => {
    if (screen?.current_channel_number === number) return "live";
    if (!screen?.current_channel_number && screen?.last_channel_number === number) return "last";
    return null;
  };

  const channelsBy = (personId: string) =>
    all.filter((c) => c.author_id === personId || c.created_by === personId).length;

  /*
   * The three keeping this archive going, by how much they keep it going.
   *
   * List order would have shown whoever was added first, which says nothing.
   * Ties fall back to name so the row does not reshuffle between visits —
   * a dashboard that rearranges itself is one nobody learns to read.
   */
  const topContributors = [...contributors]
    .sort((a, b) => channelsBy(b.id) - channelsBy(a.id) || a.name.localeCompare(b.name))
    .slice(0, 3);

  return (
    <div className="scroll-thin flex h-full min-h-0 flex-col gap-6 overflow-y-auto pb-8 pt-2">
      <OverviewMasthead />

      <p className={LABEL}>MEMORY SHELF</p>

      {/* Small enough that the missions and the people fit under them without
          anyone having to scroll to find out who keeps this archive going. */}
      {/* Card width follows the window's height, so a shorter screen gets a
          smaller shelf instead of a clipped one. */}
      {/*
        Seven slots, and the row cannot become two.
        
        Capping the data was not enough once a real family arrived with ten
        channels — a wrapping grid still wrapped. This is a fixed seven-column
        track, so a seventh channel changes nothing except the number behind
        "View all". The column width follows the window's height, so a shorter
        screen gets a smaller shelf rather than a clipped one.
      */}
      <div className="mt-2.5 grid grid-cols-[repeat(7,minmax(0,min(150px,16vh)))] gap-4">
        {shelf.map((channel) => (
          <ShelfCard
            key={channel.id}
            channel={channel}
            badge={badgeFor(channel.number)}
            canEdit={isAdmin || channel.created_by === profile?.id}
            onOpen={() =>
              isAdmin || channel.created_by === profile?.id
                ? navigate(`/admin/edit-channel/${channel.id}`)
                : navigate(`/channel/${String(channel.number).padStart(2, "0")}`, {
                    state: { entry: "direct" },
                  })
            }
          />
        ))}
        <NewChannelCard />
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <p className={LABEL}>MISSIONS</p>
        <Link to="/admin/missions" className="text-[13px] text-fg-faint hover:text-accent">
          View all →
        </Link>
      </div>

      <div className="mt-2.5 grid items-stretch gap-3.5 md:grid-cols-3">
        {openMissions.map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            // Pressing a mission lands on that mission, not merely the page.
            onClick={() => navigate("/admin/missions", { state: { focusId: mission.id } })}
          />
        ))}
        {openMissions.length === 0 && (
          <p className="text-sm text-fg-muted">
            No missions right now.{" "}
            <Link to="/admin/missions" className="text-accent hover:underline">
              Create one
            </Link>{" "}
            to guide the family.
          </p>
        )}
      </div>

      <div
        className="mt-3 pt-3"
        style={{ borderTop: "1px solid rgba(255,255,255,.08)" }}
      >
        <div className="flex items-baseline justify-between">
          <p className={LABEL}>CONTRIBUTORS — KEEPING THIS ARCHIVE ALIVE</p>
          {/* The same words as every other section: the overview is a
              doorway, and each door is labelled alike. */}
          <Link to="/admin/contributors" className="text-[13px] text-fg-faint hover:text-accent">
            View all →
          </Link>
        </div>

        {/* Three across, and only three: the page never scrolls, so a fourth
            contributor lives one press away rather than clipped invisibly
            below the fold. */}
        <div className="mt-2.5 grid gap-4 md:grid-cols-3">
          {topContributors.map((person) => (
            <button
              key={person.id}
              type="button"
              onClick={() => isAdmin && navigate(`/admin/contributors/${person.id}`)}
              className={`flex items-center gap-3.5 rounded-2xl p-3 text-left ${isAdmin ? "pressable" : ""}`}
              style={{ background: "rgba(255,255,255,.08)", cursor: isAdmin ? "pointer" : "default" }}
            >
              {person.profile_picture_url ? (
                <img
                  src={person.profile_picture_url}
                  alt=""
                  className="h-[52px] w-[52px] flex-none rounded-full object-cover"
                />
              ) : (
                <InitialsAvatar name={person.name} size={52} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px] font-bold">{person.name}</span>
                <span className="mt-0.5 block truncate text-[13px] text-fg-muted">
                  {[person.relationship, roleLabel(person.role)].filter(Boolean).join(" · ")}
                </span>
                <span className="block text-xs text-fg-faint">
                  {channelsBy(person.id)} channel{channelsBy(person.id) === 1 ? "" : "s"}
                </span>
              </span>
              <StatusPill status={person.status} />
            </button>
          ))}

          {!isAdmin && contributors.length === 0 && (
            <p className="text-sm text-fg-muted">
              The people who add memories appear here.
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
