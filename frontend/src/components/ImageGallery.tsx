import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaFile } from "@/types";
import { useDarkMode } from "@/lib/DarkModeContext";

export function ImageGallery({ media }: { media: MediaFile[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const { setBackgroundImage } = useDarkMode();
  const wheelCooldownRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  const current = media[index];

  useEffect(() => {
    setBackgroundImage(current?.file_type === "image" ? current.url : null);
    return () => setBackgroundImage(null);
  }, [current, setBackgroundImage]);

  useEffect(() => {
    setFailed(false);
  }, [current?.id]);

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

  function handleTouchStart(event: React.TouchEvent) {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: React.TouchEvent) {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartXRef.current = null;

    if (startX == null || endX == null) return;
    const distance = startX - endX;
    if (Math.abs(distance) < 50) return;

    goTo(index + (distance > 0 ? 1 : -1));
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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {failed || !current.url ? (
        <p className="px-6 text-center text-lg text-muted-foreground">
          Ce souvenir n'a pas pu être chargé.
        </p>
      ) : current.file_type === "video" ? (
        <video
          key={current.id}
          src={current.url}
          controls
          onError={() => setFailed(true)}
          className="max-h-full max-w-full rounded-lg object-contain"
        />
      ) : (
        <img
          key={current.id}
          src={current.url}
          alt={`Souvenir ${index + 1} sur ${media.length}`}
          onError={() => setFailed(true)}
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
            className="absolute left-4 top-1/2 flex h-16 w-16 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white disabled:opacity-30"
          >
            <ChevronLeft className="h-9 w-9" />
          </button>
          <button
            type="button"
            aria-label="Suivant"
            onClick={() => goTo(index + 1)}
            disabled={index === media.length - 1}
            className="absolute right-4 top-1/2 flex h-16 w-16 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white disabled:opacity-30"
          >
            <ChevronRight className="h-9 w-9" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-1.5 text-white">
            {index + 1} / {media.length}
          </div>
        </>
      )}
    </div>
  );
}
