import { Fragment, useEffect, useRef, useState } from "react";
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

  // The step count lives in the left column now; the header keeps the hint.
  useEffect(() => {
    if (!items.length) return;
    setStatus({ hint: "Tournez la molette pour l'étape suivante" });
    return () => setStatus(null);
  }, [items.length, setStatus]);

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

  const circle = "clamp(38px, 5vh, 48px)";

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[3vh]" onWheel={handleWheel}>
      {/*
        Overhead tracker: done steps filled amber, the current one haloed with
        MAINTENANT beneath it, steps ahead hollow. The big numeral is gone so
        nothing competes with the channel number in the header.
      */}
      <div className="mx-auto flex w-[80%] flex-none items-center pb-[4vh] pt-[2.5vh]">
        {items.map((item, i) => {
          const done = i < index;
          const now = i === index;
          return (
            <Fragment key={item.id}>
              <span className="relative flex-none">
                <button
                  type="button"
                  aria-label={`Étape ${i + 1}`}
                  aria-current={now ? "step" : undefined}
                  onClick={() => go(i)}
                  className="flex items-center justify-center rounded-full font-medium transition-all"
                  style={{
                    width: circle,
                    height: circle,
                    background: done || now ? "var(--accent)" : "transparent",
                    color: done || now ? "var(--accent-foreground)" : "var(--fg-faint)",
                    border: done || now ? "none" : "1px solid var(--line)",
                    transform: now ? "scale(1.18)" : undefined,
                    boxShadow: now
                      ? "0 0 0 3px var(--bg-deep), 0 0 0 9px oklch(0.68 0.13 55 / 0.35)"
                      : undefined,
                  }}
                >
                  {i + 1}
                </button>
                {now && (
                  <span
                    className="absolute left-1/2 top-full mt-[1.4vh] -translate-x-1/2 font-mono text-[0.65rem] tracking-[0.18em]"
                    style={{ color: "var(--accent-soft)" }}
                  >
                    MAINTENANT
                  </span>
                )}
              </span>

              {i < items.length - 1 && (
                <span
                  aria-hidden
                  className="h-px flex-1"
                  style={{
                    background: i < index ? "var(--accent)" : "var(--line-soft)",
                  }}
                />
              )}
            </Fragment>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 items-center gap-[4vw]">
        <div className="flex w-[38%] flex-none flex-col">
          <p className="t-eyebrow">le guide · {step.name.toLowerCase()}</p>
          <p className="t-position mt-[1.8vh] uppercase tracking-[0.18em]">
            Étape {index + 1} sur {items.length}
          </p>

          <p className="t-instruction mt-[2.5vh]">{current.description}</p>

          {next && <p className="t-body mt-[5vh] text-fg-faint">Ensuite : {next.description}</p>}
        </div>

        <div className="flex h-full min-h-0 flex-1 items-center justify-center py-[3vh]">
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
      </div>
    </div>
  );
}
