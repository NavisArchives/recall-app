import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import type { Step } from "@/types";

/**
 * One step at a time.
 *
 * These are instructions for someone who is confused, so the screen shows a
 * single instruction, large and calm, with the next one named quietly
 * underneath — enough to reassure without asking her to hold six things in
 * mind at once.
 */
export function Steps() {
  const { setBackdrop, setStatus } = useDisplay();
  const [index, setIndex] = useState(0);
  const wheelCooldown = useRef(false);

  const { data: steps, isLoading, isError } = useQuery({
    queryKey: ["steps"],
    queryFn: () => api.get<Step[]>("/steps"),
  });

  const step = steps?.[0];
  const items = step?.step_items ?? [];
  const current = items[index];
  const next = items[index + 1];

  useEffect(() => {
    if (current?.image_url) setBackdrop(current.image_url);
    return () => setBackdrop(null);
  }, [current, setBackdrop]);

  useEffect(() => {
    if (!items.length) return;
    setStatus({
      hint: "Tournez la molette pour l'étape suivante",
      current: index + 1,
      total: items.length,
    });
    return () => setStatus(null);
  }, [index, items.length, setStatus]);

  function go(target: number) {
    if (!items.length) return;
    setIndex(Math.min(Math.max(target, 0), items.length - 1));
  }

  function handleWheel(event: React.WheelEvent) {
    if (wheelCooldown.current || items.length < 2) return;
    const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(delta) < 15) return;

    go(index + (delta > 0 ? 1 : -1));
    wheelCooldown.current = true;
    setTimeout(() => {
      wheelCooldown.current = false;
    }, 350);
  }

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (isError || !step || !items.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <p className="t-title">Aucun guide pour le moment.</p>
      </div>
    );
  }

  return (
    <div
      className="flex h-full min-h-0 items-center gap-[4vw] px-[4vw] pb-[3vh]"
      onWheel={handleWheel}
    >
      <div className="flex w-[38%] flex-none flex-col">
        {/* The step number is the anchor: huge, amber, unmissable. */}
        <p className="t-channel-number" style={{ color: "var(--accent)" }}>
          {index + 1}
        </p>
        <p className="t-eyebrow mt-[1vh]">le guide · {step.name.toLowerCase()}</p>

        <p className="t-instruction mt-[3vh]">{current.description}</p>

        {next && <p className="t-body mt-[5vh] text-fg-faint">Ensuite : {next.description}</p>}
      </div>

      <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center gap-[2.5vh] py-[4vh]">
        <div className="flex min-h-0 flex-1 items-center justify-center">
          {current.image_url ? (
            <img
              key={current.id}
              src={current.image_url}
              alt=""
              className="max-h-full max-w-full rounded-xl object-contain"
              style={{ boxShadow: "0 24px 70px rgba(0,0,0,.55)" }}
            />
          ) : (
            <span className="text-fg-faint">Pas d'image pour cette étape.</span>
          )}
        </div>

        <div className="flex flex-none gap-2.5">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Étape ${i + 1}`}
              onClick={() => go(i)}
              className="h-2.5 w-2.5 rounded-full transition-colors"
              style={{
                background: i === index ? "var(--accent-soft)" : "rgba(255,255,255,.32)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
