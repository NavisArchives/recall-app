import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ImageGallery } from "@/components/ImageGallery";
import { ChannelNotFound } from "@/components/ChannelNotFound";
import { rememberChannel } from "@/lib/lastChannel";
import { api } from "@/lib/api";
import type { ChannelWithMedia, MediaFile } from "@/types";

export function Channel() {
  const { number } = useParams<{ number: string }>();
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);

  const handleActiveChange = useCallback((item: MediaFile | null) => {
    setActivePhoto(item);
  }, []);

  const {
    data: channel,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["channel", number],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/${number}`),
    enabled: !!number,
  });

  // Home shows the last memory she opened glowing behind the welcome. This
  // must sit above the early returns — a hook cannot run conditionally.
  useEffect(() => {
    if (channel && number) rememberChannel(number);
  }, [channel, number]);

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (error || !channel) {
    return <ChannelNotFound number={number} />;
  }

  // Per-photo detail when the active photo has its own; otherwise the channel's.
  const displayDate = activePhoto?.taken_on ?? channel.date;
  const formattedDate = displayDate
    ? new Date(displayDate).toLocaleDateString("fr-FR", {
        ...(activePhoto?.taken_on ? { day: "numeric" } : {}),
        month: "long",
        year: "numeric",
      })
    : null;

  const displayText = activePhoto?.caption ?? channel.description;

  const kind = channel.content_type === "album" ? "album" : "vidéo";

  return (
    // Both columns start at the top: the title sits level with the top of the
    // photograph, and every element below holds a reserved place so changing
    // text never moves anything else on the screen.
    <div className="flex h-full min-h-0 gap-[4vw] px-[4vw] pb-[3vh]">
      <div className="flex w-[32.5%] flex-none flex-col pt-[3vh]">
        {/* Type only — who added it lives with their photo, bottom-left. */}
        <p className="t-eyebrow">{kind}</p>

        <h1 className="t-title mt-[1.5vh] uppercase">{channel.title}</h1>

        <p
          className="t-subtitle mt-[2.2vh] capitalize"
          style={{ visibility: formattedDate ? "visible" : "hidden" }}
        >
          {formattedDate || " "}
        </p>

        {/* Fixed slot: captions change with each photo, the space does not. */}
        <p
          className="t-body mt-[3vh] overflow-hidden"
          style={{ height: "calc(1.5em * 5)" }}
        >
          {displayText || " "}
        </p>

        <div
          className="mt-auto flex items-center gap-[1.2vw]"
          style={{ visibility: channel.author ? "visible" : "hidden" }}
        >
          {channel.author?.profile_picture_url ? (
            <img
              src={channel.author.profile_picture_url}
              alt={`Photo de ${channel.author.name}`}
              className="h-[8vh] max-h-[72px] w-[8vh] max-w-[72px] flex-none rounded-full object-cover"
            />
          ) : (
            <div
              aria-hidden
              className="flex h-[8vh] max-h-[72px] w-[8vh] max-w-[72px] flex-none items-center justify-center rounded-full bg-white/10"
            >
              {channel.author?.name.charAt(0) ?? " "}
            </div>
          )}
          <div>
            <p className="t-person-role">Ajouté par</p>
            <p className="t-person-name">{channel.author?.name ?? " "}</p>
            <p
              className="t-person-role mt-0.5"
              style={{ visibility: channel.author?.relationship ? "visible" : "hidden" }}
            >
              {channel.author?.relationship || " "}
            </p>
          </div>
        </div>
      </div>

      <div className="h-full min-h-0 min-w-0 flex-1 py-[3vh]">
        <ImageGallery media={channel.media} onActiveChange={handleActiveChange} />
      </div>
    </div>
  );
}
