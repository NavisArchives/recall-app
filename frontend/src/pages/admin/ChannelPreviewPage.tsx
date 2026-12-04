import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { isGenuinelyMissing } from "@/lib/missingOrUnreachable";
import { PageFrame, PageHeader, GhostPill } from "@/components/admin/kit";
import { ChannelReadOnly } from "./ChannelReadOnly";
import type { ChannelWithMedia } from "@/types";

/**
 * A channel, seen and not touched — the preview the create flow promised
 * (M147).
 *
 * 2e's last line offered to show the family what they had just made, and
 * had nowhere honest to send them: `/channel/NN` is Christine's display,
 * guarded by the device session, so a mother on her phone pressing it would
 * have been refused; the editor is the opposite mistake, opening a page of
 * controls to somebody who only asked to look. So the read-only view the
 * shelf already uses for a channel that is not yours gets a route of its
 * own, reachable by an ordinary signed-in family session.
 *
 * It changes nothing on her screen. Opening a preview is a private act in
 * the workspace: no channel change is issued, no visit is recorded, and the
 * living room carries on with whatever it was showing.
 */
export function ChannelPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasDevice, isAdmin, profile } = useAuth();
  const { setStatus } = useDisplay();

  useEffect(() => {
    setStatus({ hint: "PREVIEW" });
    return () => setStatus(null);
  }, [setStatus]);

  const {
    data: channel,
    isLoading,
    error,
  } = useQuery({
    // The archive comes from the session on the server; a channel id from
    // another family is simply not found (M02).
    queryKey: ["channel", id],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/detail/${id}`),
    enabled: !!id,
    retry: false,
  });

  const number = channel ? String(channel.number).padStart(2, "0") : null;
  const author = channel?.created_by_name ?? channel?.author?.name;
  // The same rule as the shelf (MobileShelf canEdit): admins, and whoever made it.
  const canEdit = !!channel && (isAdmin || (!!profile?.id && channel.created_by === profile.id));

  return (
    <PageFrame
      type="roster"
      header={
        <PageHeader
          title={channel && number ? `Channel ${number}` : "Preview"}
          subtitle={
            channel
              ? `${channel.content_type} · ${channel.media.length} ${channel.media.length === 1 ? "item" : "items"}`
              : error
                ? ""
                : "Loading the channel…"
          }
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              {channel && canEdit && (
                <GhostPill onClick={() => navigate(`/admin/edit-channel/${channel.id}`)}>Edit channel</GhostPill>
              )}
              {channel && !canEdit && (
                <span
                  className="ws-chip inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px]"
                  style={{ color: "var(--fg-muted)" }}
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden />
                  {author
                    ? `Only ${author} and the admins can change this`
                    : "Only the admins can change this"}
                </span>
              )}
              {channel && hasDevice && number && (
                <GhostPill
                  onClick={() => navigate(`/channel/${number}`, { state: { entry: "direct" } })}
                >
                  ▶ Open on screen
                </GhostPill>
              )}
              <GhostPill onClick={() => navigate("/admin/shelf")}>Back to the shelf</GhostPill>
            </div>
          }
        />
      }
    >
      {isLoading && <p style={{ color: "var(--fg-soft)" }}>Loading…</p>}

      {error && !isLoading && (
        <p style={{ color: "var(--fg-soft)" }}>
          {isGenuinelyMissing(error)
            ? "That channel is not in this archive."
            : "This channel could not be loaded, so we cannot say whether it is here."}
        </p>
      )}

      {channel && <ChannelReadOnly channel={channel} embedded canEdit={canEdit} />}
    </PageFrame>
  );
}
