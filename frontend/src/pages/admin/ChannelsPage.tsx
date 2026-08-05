import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import {
  ChannelActionOverlay,
  type OverlayChannel,
} from "@/components/admin/ChannelActionOverlay";
import type { Channel } from "@/types";

/**
 * Every channel as a card. A card someone may edit is alive to the pointer; a
 * card they may only look at is greyed and never reacts to hover — but still
 * opens the overlay, where only View is offered.
 */
export function ChannelsPage() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  const [selected, setSelected] = useState<OverlayChannel | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setStatus({ hint: "CHANNELS" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channels, isLoading } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  if (success) {
    return <SuccessScreen title={success} to="/admin/channels" />;
  }

  const rows = channels ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[2.5vh] pt-[1vh]">
      <div className="flex flex-none items-baseline justify-between gap-4">
        <h1 className="t-title uppercase">Channels</h1>
        {isAdmin && (
          <Link to="/admin/channels/deleted" className="text-sm text-fg-faint hover:text-accent">
            Recently deleted →
          </Link>
        )}
      </div>

      {isLoading && <p className="mt-8 text-fg-muted">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-5">
          <p className="t-body">No channels yet.</p>
          <button
            type="button"
            onClick={() => navigate("/admin/create-entry")}
            className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground"
          >
            + Create your first channel
          </button>
        </div>
      )}

      {rows.length > 0 && (
        <div className="scroll-thin mt-[2.5vh] min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
            {rows.map((channel) => {
              const mine = channel.created_by === profile?.id;
              const canEdit = isAdmin || mine;

              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => setSelected(channel)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line-soft text-left"
                  style={
                    canEdit
                      ? undefined
                      : { opacity: 0.35, cursor: "default" }
                  }
                >
                  {channel.cover_url ? (
                    <img
                      src={channel.cover_url}
                      alt=""
                      className={
                        canEdit
                          ? "h-full w-full object-cover transition-[filter] group-hover:brightness-110"
                          : "h-full w-full object-cover"
                      }
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-white/[0.04] text-fg-faint">
                      {channel.content_type === "video" ? "video" : "album"}
                    </span>
                  )}

                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-2/3"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,.85), transparent)" }}
                  />

                  <span className="absolute inset-x-0 bottom-0 p-4">
                    <span className="t-channel-small block italic">
                      {String(channel.number).padStart(2, "0")}
                    </span>
                    <span className="block truncate">{channel.title}</span>
                    <span className="block text-xs text-fg-faint">
                      {channel.date
                        ? new Date(channel.date).toLocaleDateString("en-GB", { dateStyle: "medium" })
                        : " "}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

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
