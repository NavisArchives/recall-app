import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ImageGallery } from "@/components/ImageGallery";
import { ChannelNotFound } from "@/components/ChannelNotFound";
import { Guide } from "@/components/Guide";
import { VideoScreen } from "@/components/display/VideoScreen";
import { rememberChannel } from "@/lib/lastChannel";
import { api } from "@/lib/api";
import { startVisit, endVisit, noteMediaViewed, type EntryMethod } from "@/lib/sessionTracker";
import type { ChannelWithMedia, MediaFile } from "@/types";

export function Channel() {
  const { number } = useParams<{ number: string }>();
  const location = useLocation();
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const firstPhoto = useRef(true);

  const handleActiveChange = useCallback((item: MediaFile | null) => {
    setActivePhoto(item);
    // The first photograph arrives with the channel and is already counted;
    // every one after it is another she chose to look at.
    if (firstPhoto.current) firstPhoto.current = false;
    else noteMediaViewed();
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

  /*
    Which photograph is up (040), debounced. The gallery calls on every
    position change; arrows and the wheel can move several times a second,
    and each report is a database write, so the report waits 400ms for the
    browsing to settle. Fire-and-forget with a swallowed catch, exactly like
    the channel report below — her screen never surfaces a reporting error.
  */
  const positionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handlePositionChange = useCallback(
    (index: number, total: number) => {
      if (!number) return;
      if (positionTimer.current) clearTimeout(positionTimer.current);
      positionTimer.current = setTimeout(() => {
        void api
          .post("/screen-state", {
            number: Number(number),
            photo_index: index,
            photo_count: total,
          })
          .catch(() => {});
      }, 400);
    },
    [number]
  );
  useEffect(
    () => () => {
      if (positionTimer.current) clearTimeout(positionTimer.current);
    },
    []
  );

  // What her screen is showing, so the dashboard can say so, and one visit
  // recorded for as long as this channel stays open.
  useEffect(() => {
    if (!channel || !number) return;

    const entry = ((location.state as { entry?: EntryMethod } | null)?.entry ??
      "direct") as EntryMethod;

    /*
      The channel report, carrying this build's version (041). This POST is
      the display's only regular contact with the backend — there is no
      separate heartbeat — so it is where the machine says what it is
      running. Once per channel open is plenty: a version changes on deploy,
      not between photographs, and the position reports below deliberately
      leave it out rather than rewriting an unchanged string all evening.
    */
    void api
      .post("/screen-state", { number: Number(number), software_version: __APP_VERSION__ })
      .catch(() => {});
    void startVisit(channel.id, Number(number), entry);

    return () => {
      void endVisit();
    };
    // Only the channel identity matters here; re-running on state changes
    // would split one visit into several.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel?.id, number]);

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Loading…</p>;
  }

  if (error || !channel) {
    return <ChannelNotFound number={number} />;
  }

  // Per-photo detail when the active photo has its own; otherwise the channel's.
  const displayDate = activePhoto?.taken_on ?? channel.date;
  const formattedDate = displayDate
    ? new Date(displayDate).toLocaleDateString("en-GB", {
        ...(activePhoto?.taken_on ? { day: "numeric" } : {}),
        month: "long",
        year: "numeric",
      })
    : null;

  /*
   * An instruction channel is a guide, not an album (M91).
   *
   * The family could create this content type from the day M38 landed; the
   * display never learned to show it, so "Making coffee" arrived as nine
   * thumbnails — which is the one thing a guide must not be, because a grid
   * asks you to choose and choosing is the hard part. Each photograph and its
   * caption is one step, in the order the channel already stores.
   *
   * This sits below every hook and below the loading and not-found returns,
   * so the visit, the screen-state and the last-channel memory are recorded
   * exactly as they are for any other channel.
   */
  if (channel.content_type === "instruction") {
    const steps = [...channel.media]
      .sort((a, b) => a.display_order - b.display_order)
      .map((item) => ({ id: item.id, text: item.caption, imageUrl: item.url }));

    return (
      <Guide
        label={channel.title}
        steps={steps}
        // The first step arrives with the channel and is already counted;
        // every one after it is another she chose to look at.
        onStepChange={() => {
          if (firstPhoto.current) firstPhoto.current = false;
          else noteMediaViewed();
        }}
      />
    );
  }

  /*
    A film gets its own screen (spec 24d), and `documentary` is the same
    screen — the type is retired visually, so a family that chose it is not
    shown a second, slightly different way of watching one video.
  */
  if (channel.content_type === "video" || channel.content_type === "documentary") {
    return <VideoScreen channel={channel} />;
  }

  const displayText = activePhoto?.caption ?? channel.description;

  /*
   * The eyebrow says what the channel actually is.
   *
   * It used to be `album ? "album" : "video"`, so a documentary announced
   * itself as a video and an instruction did too. The type is already the
   * display's own vocabulary — album, video, documentary, instruction — so
   * there is nothing to translate.
   */
  const kind = channel.content_type;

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
              alt={`Photo of ${channel.author.name}`}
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
            <p className="t-person-role">Added by</p>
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
        <ImageGallery
          media={channel.media}
          onActiveChange={handleActiveChange}
          onPositionChange={handlePositionChange}
        />
      </div>
    </div>
  );
}
