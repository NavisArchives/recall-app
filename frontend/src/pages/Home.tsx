import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScanLine, Hash } from "lucide-react";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import { LAST_CHANNEL_KEY } from "@/lib/lastChannel";
import type { ChannelWithMedia } from "@/types";

export function Home() {
  const { setBackdrop, subjectName } = useDisplay();

  /*
   * Her own name, or none at all.
   *
   * This line held a string literal from the single-family era, so every
   * family's screen said good evening to Christine — the Fourniers' display
   * greeted her by name on Margaret's own television. While the name loads,
   * or if it cannot be read, the greeting simply drops it: nameless is
   * impersonal, wrong is somebody else's mother.
   */
  const hour = new Date().getHours();
  const timeOfDay = hour >= 18 ? "Good evening" : "Good morning";
  const greeting = subjectName ? `${timeOfDay}, ${subjectName}` : timeOfDay;

  // The last memory she looked at glows behind the welcome, so this screen
  // feels like a room she has been in rather than an empty one.
  const lastNumber = localStorage.getItem(LAST_CHANNEL_KEY);

  const { data: last } = useQuery({
    queryKey: ["channel", lastNumber],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/${lastNumber}`),
    enabled: !!lastNumber,
    retry: false,
  });

  useEffect(() => {
    const photo = last?.media?.find((m) => m.file_type === "image");
    if (photo?.url) setBackdrop(photo.url);
    return () => setBackdrop(null);
  }, [last, setBackdrop]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] px-[4vw] text-center">
      <div className="space-y-[1.5vh]">
        <p className="t-subtitle not-italic">{greeting}</p>
        <h1 className="t-hero uppercase">Welcome to Recall</h1>
        <p className="t-body">Where would you like to start?</p>
      </div>

      <div className="relative grid w-full max-w-4xl gap-6 sm:grid-cols-2">
        {/*
          A short rule standing in the gap between the two options (M85):
          two-thirds of the row's height, centered top-to-bottom, so it
          separates them without drawing an edge down the whole screen.

          Only where there are two columns to separate — once the options
          stack, the line would be an orphan lying across them, so it goes.
        */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 hidden h-2/3 w-px -translate-x-1/2 -translate-y-1/2 sm:block"
          style={{ background: "var(--line)" }}
        />

        <div className="surface-card flex items-start gap-4 p-7 text-left">
          <ScanLine className="mt-1 h-8 w-8 flex-shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-xl font-medium">Option 1</p>
            <p className="mt-1 text-lg leading-relaxed text-fg-muted">
              Put one of your objects on the reader to open its memories.
            </p>
          </div>
        </div>

        <div className="surface-card flex items-start gap-4 p-7 text-left">
          <Hash className="mt-1 h-8 w-8 flex-shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-xl font-medium">Option 2</p>
            <p className="mt-1 text-lg leading-relaxed text-fg-muted">
              Type a channel number to look around.
            </p>
          </div>
        </div>
      </div>

      {last && (
        <p className="label-caps">
          Seen recently — channel {String(last.number).padStart(2, "0")} · {last.title}
        </p>
      )}
    </div>
  );
}
