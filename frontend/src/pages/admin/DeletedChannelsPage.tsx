import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ImageIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import {
  ChannelActionOverlay,
  type OverlayChannel,
} from "@/components/admin/ChannelActionOverlay";

type ArchivedChannel = OverlayChannel & { archived_at: string };

/**
 * Recently deleted. Nothing here disappears on its own — a channel stays
 * until an administrator restores it or removes it for good, and only that
 * second act is unrecoverable.
 */
export function DeletedChannelsPage() {
  const { isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  const [selected, setSelected] = useState<ArchivedChannel | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setStatus({ hint: "RECENTLY DELETED" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channels, isLoading } = useQuery({
    queryKey: ["channels-archived"],
    queryFn: () => api.get<ArchivedChannel[]>("/channels/archived/list"),
  });

  if (success) {
    return <SuccessScreen title={success} to="/admin/channels/deleted" />;
  }

  const rows = channels ?? [];

  return (
    <div className="flex min-h-full flex-col md:h-full md:min-h-0">
      <div className="flex-none">
        {/* Desktop-only (M82) — the More sheet reaches this page on a phone,
            so the back link would only repeat the nav. */}
        <Link
          to="/admin/shelf"
          className="hidden font-mono text-xs text-fg-faint hover:text-fg md:inline"
        >
          ← Memory Shelf
        </Link>
        <h1 className="mt-1 text-[26px] font-bold tracking-[-0.01em]">Recently deleted</h1>
        <p className="mt-1 text-sm text-fg-faint">
          Channels are kept here until an administrator removes them permanently.
        </p>
      </div>

      {isLoading && <p className="mt-8 text-fg-muted">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-fg-muted">No recently deleted channels.</p>
        </div>
      )}

      {rows.length > 0 && (
        <div className="scroll-thin mt-[2.5vh] min-h-0 flex-1 md:overflow-y-auto pr-1">
          <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
            {rows.map((channel) => (
              <button
                key={channel.id}
                type="button"
                onClick={() => setSelected(channel)}
                className="pressable relative aspect-[4/3] overflow-hidden rounded-xl border border-line-soft text-left"
              >
                {channel.cover_url ? (
                  <img
                    src={channel.cover_url}
                    alt=""
                    className="h-full w-full object-cover"
                    style={{ filter: "grayscale(0.7) brightness(0.7)" }}
                    // A deleted channel's files may already be gone; a broken
                    // image icon is a worse answer than a quiet empty frame.
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-white/[0.03]">
                    <ImageIcon className="h-7 w-7 text-fg-faint" aria-hidden />
                  </span>
                )}

                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-2/3"
                  style={{ background: "linear-gradient(to top, rgba(0,0,0,.9), transparent)" }}
                />

                <span className="absolute inset-x-0 bottom-0 p-4">
                  <span className="t-channel-small block italic opacity-80">
                    {String(channel.number).padStart(2, "0")}
                  </span>
                  <span className="block truncate opacity-90">{channel.title}</span>
                  <span className="block text-xs" style={{ color: "var(--accent-soft)" }}>
                    Deleted{" "}
                    {new Date(channel.archived_at).toLocaleDateString("en-GB", {
                      dateStyle: "medium",
                    })}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <ChannelActionOverlay
          channel={selected}
          mode="deleted"
          canEdit={false}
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
