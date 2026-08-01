import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaFile } from "@/types";
import { useDarkMode } from "@/lib/DarkModeContext";

export function ImageGallery({ media }: { media: MediaFile[] }) {
  const [index, setIndex] = useState(0);
  const { setBackgroundImage } = useDarkMode();
  const wheelCooldownRef = useRef(false);

  const current = media[index];

  useEffect(() => {
    setBackgroundImage(current?.public_url ?? null);
    return () => setBackgroundImage(null);
  }, [current, setBackgroundImage]);

  function goTo(nextIndex: number) {
    setIndex(Math.min(Math.max(nextIndex, 0), media.length - 1));
  }

  function handleWheel(event: React.WheelEvent) {
    if (wheelCooldownRef.current || media.length < 2) return;

    const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(delta) < 15) return;

    goTo(index + (delta > 0 ? 1 : -1));
    wheelCooldownRef.current = true;
    setTimeout(() => {
      wheelCooldownRef.current = false;
    }, 350);
  }

  if (!media.length) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Aucun média pour le moment.
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      onWheel={handleWheel}
    >
      {current.file_type === "video" ? (
        <video
          key={current.id}
          src={current.public_url}
          controls
          autoPlay
          className="max-h-full max-w-full rounded-lg object-contain"
        />
      ) : (
        <img
          key={current.id}
          src={current.public_url}
          alt=""
          className="max-h-full max-w-full rounded-lg object-contain"
        />
      )}

      {media.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Précédent"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white disabled:opacity-30"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <button
            type="button"
            aria-label="Suivant"
            onClick={() => goTo(index + 1)}
            disabled={index === media.length - 1}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white disabled:opacity-30"
          >
            <ChevronRight className="h-8 w-8" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-sm text-white">
            {index + 1} / {media.length}
          </div>
        </>
      )}
    </div>
  );
}
