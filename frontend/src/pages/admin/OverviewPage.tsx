import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useMissions, usePeople, useScreenState } from "@/hooks/useAdminData";
import { ShelfCard, NewChannelCard, type ScreenBadge } from "@/components/admin/ShelfCard";
import { MissionCard } from "@/components/admin/MissionCard";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { StatusPill } from "@/components/admin/StatusPill";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import {
  ChannelActionOverlay,
  type OverlayChannel,
} from "@/components/admin/ChannelActionOverlay";
import { roleLabel } from "@/lib/labels";

const LABEL = "font-mono text-[12px] tracking-[0.16em] text-fg-muted";

/**
 * The homepage of the management area: what is on her screen, what the
 * family could do next, and who is keeping this archive alive — in that
 * order. Nothing is created from here except a channel, which belongs on
 * the shelf itself rather than in a button floating above everything.
 */
export function OverviewPage() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();

  const { data: channels } = useChannels();
  const { data: missions } = useMissions();
  const { data: people } = usePeople(isAdmin);
  const { data: screen } = useScreenState();

  const [selected, setSelected] = useState<OverlayChannel | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (success) return <SuccessScreen title={success} to="/admin" />;

  const all = channels ?? [];
  // What she is watching — or came back to last — leads the shelf, then the
  // newest. Four of them, so the empty set that starts a new memory sits
  // beside them rather than falling to a second row on its own.
  const featured = screen?.current_channel_number ?? screen?.last_channel_number ?? null;
  const shelf = [...all]
    .sort((a, b) => {
      if (a.number === featured) return -1;
      if (b.number === featured) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 4);

  const contributors = (people ?? []).filter((p) => p.role !== "user");
  const openMissions = (missions ?? []).filter((m) => m.status !== "completed").slice(0, 3);

  const badgeFor = (number: number): ScreenBadge => {
    if (screen?.current_channel_number === number) return "live";
    if (!screen?.current_channel_number && screen?.last_channel_number === number) return "last";
    return null;
  };

  const channelsBy = (personId: string) =>
    all.filter((c) => c.author_id === personId || c.created_by === personId).length;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden pt-5">
      <p className={LABEL}>MEMORY SHELF</p>

      {/* Small enough that the missions and the people fit under them without
          anyone having to scroll to find out who keeps this archive going. */}
      <div className="mt-3 grid grid-cols-[repeat(5,minmax(0,164px))] gap-5">
        {shelf.map((channel) => (
          <ShelfCard
            key={channel.id}
            channel={channel}
            badge={badgeFor(channel.number)}
            canEdit={isAdmin || channel.created_by === profile?.id}
            onOpen={() => setSelected(channel)}
          />
        ))}
        <NewChannelCard />
      </div>

      <div className="mt-6 flex items-baseline justify-between">
        <p className={LABEL}>MISSIONS</p>
        <Link to="/admin/missions" className="text-[13px] text-fg-faint hover:text-accent">
          View all →
        </Link>
      </div>

      <div className="mt-3 grid items-stretch gap-3.5 md:grid-cols-3">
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
        className="mt-6 pt-4"
        style={{ borderTop: "1px solid rgba(255,255,255,.08)" }}
      >
        <div className="flex items-baseline justify-between">
          <p className={LABEL}>CONTRIBUTORS — KEEPING THIS ARCHIVE ALIVE</p>
          {isAdmin && (
            <Link to="/admin/contributors" className="text-[13px] text-fg-faint hover:text-accent">
              Manage →
            </Link>
          )}
        </div>

        {/* Three across, so nobody falls onto a second row and out of sight. */}
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {contributors.map((person) => (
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

      {selected && (
        <ChannelActionOverlay
          channel={selected}
          mode="active"
          canEdit={isAdmin || selected.created_by === profile?.id}
          isAdmin={isAdmin}
          onClose={() => setSelected(null)}
          onDone={(message) => {
            setSelected(null);
            setSuccess(message);
          }}
        />
      )}
    </div>
  );
}
