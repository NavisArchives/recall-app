import { useEffect, useRef, useState } from "react";
import type { MediaFile } from "@/types";
import { useBackdrop } from "@/lib/BackdropContext";

export function ImageGallery({ media }: { media: MediaFile[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const { setImage } = useBackdrop();
  const wheelCooldownRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  const current = media[index];

  // The blurred background follows whichever photo is showing.
  useEffect(() => {
    if (current?.file_type === "image") setImage(current.url);
    return () => setImage(null);
  }, [current, setImage]);

  useEffect(() => {
    setFailed(false);
  }, [current?.id]);

  function goTo(next: number) {
    setIndex(Math.min(Math.max(next, 0), media.length - 1));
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
      <div className="flex h-full items-center justify-center text-xl text-fg-muted">
        Aucun souvenir pour le moment.
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-8"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex min-h-0 flex-1 items-center justify-center">
        {failed || !current.url ? (
          <p className="px-6 text-center text-xl text-fg-muted">
            Ce souvenir n'a pas pu être chargé.
          </p>
        ) : current.file_type === "video" ? (
          <video
            key={current.id}
            src={current.url}
            controls
            onError={() => setFailed(true)}
            className="max-h-full max-w-full rounded-lg shadow-2xl"
          />
        ) : (
          <img
            key={current.id}
            src={current.url}
            alt={`Souvenir ${index + 1} sur ${media.length}`}
            onError={() => setFailed(true)}
            className="max-h-full max-w-full rounded-lg shadow-2xl"
          />
        )}
      </div>

      {media.length > 1 && (
        <div className="flex items-center gap-3" role="tablist" aria-label="Souvenirs">
          {media.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Souvenir ${i + 1}`}
              onClick={() => goTo(i)}
              className="h-3 w-3 rounded-full transition-colors"
              style={{
                background: i === index ? "var(--accent)" : "rgba(255,255,255,.3)",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
