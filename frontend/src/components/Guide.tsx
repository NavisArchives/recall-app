import { Fragment, useEffect, useRef, useState } from "react";
import { useDisplay } from "@/lib/DisplayContext";
import { useRemoteKeys } from "@/hooks/useGlobalKeyboardControls";

/**
 * One step of a guide: a picture of the thing, and a sentence about it.
 *
 * Deliberately not `MediaFile` or `StepItem` — the two callers store their
 * steps in different tables, and the presentation should not care which.
 */
export interface GuideStep {
  id: string;
  text: string | null;
  imageUrl: string | null;
}

/**
 * One step at a time.
 *
 * These are instructions for someone who is confused, so the screen shows a
 * single instruction, large and calm, with the next one named quietly
 * underneath — enough to reassure without asking her to hold six things in
 * mind at once. Never a grid of thumbnails: a guide that shows you all nine
 * steps at once is asking you to choose, and choosing is the hard part.
 *
 * Extracted from the legacy `Steps` page (M91) so a real instruction channel
 * can wear it. `Steps` fed it from the `steps` table; a channel feeds it its
 * own ordered media, each photograph and caption becoming one step.
 */
export function Guide({
  label,
  steps,
  onStepChange,
}: {
  /** The eyebrow's second half — the guide's own name. */
  label: string;
  steps: GuideStep[];
  /** Fires on every step the viewer arrives at, the first one included. */
  onStepChange?: (index: number) => void;
}) {
  const { setBackdrop, setStatus } = useDisplay();
  const [index, setIndex] = useState(0);
  const wheelCooldown = useRef(false);

  const current = steps[index];
  const next = steps[index + 1];

  useEffect(() => {
    if (current?.imageUrl) setBackdrop(current.imageUrl);
    return () => setBackdrop(null);
  }, [current, setBackdrop]);

  // The step count lives in the left column; the header keeps the hint.
  useEffect(() => {
    if (!steps.length) return;
    setStatus({ hint: "Press the arrows for the next step" });
    return () => setStatus(null);
  }, [steps.length, setStatus]);

  useEffect(() => {
    if (steps.length) onStepChange?.(index);
    // The caller is told which step, not asked to re-run this on its own
    // identity — an inline handler would fire this on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, steps.length]);

  function go(target: number) {
    if (!steps.length) return;
    setIndex(Math.min(Math.max(target, 0), steps.length - 1));
  }

  // The remote: arrows walk the routine, one step at a time (M27).
  useRemoteKeys({
    onPrev: steps.length > 1 ? () => go(index - 1) : undefined,
    onNext: steps.length > 1 ? () => go(index + 1) : undefined,
  });

  function handleWheel(event: React.WheelEvent) {
    if (wheelCooldown.current || steps.length < 2) return;
    const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(delta) < 15) return;

    go(index + (delta > 0 ? 1 : -1));
    wheelCooldown.current = true;
    setTimeout(() => {
      wheelCooldown.current = false;
    }, 350);
  }

  if (!steps.length || !current) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <p className="t-title">No steps yet.</p>
      </div>
    );
  }

  const circle = "clamp(38px, 5vh, 48px)";

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[3vh]" onWheel={handleWheel}>
      {/*
        Overhead tracker: done steps filled amber, the current one haloed with
        NOW beneath it, steps ahead hollow. No big numeral — nothing should
        compete with the channel number in the header.
      */}
      <div className="mx-auto flex w-[80%] flex-none items-center pb-[4vh] pt-[2.5vh]">
        {steps.map((step, i) => {
          const done = i < index;
          const now = i === index;
          return (
            <Fragment key={step.id}>
              <span className="relative flex-none">
                <button
                  type="button"
                  aria-label={`Step ${i + 1}`}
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
                    boxShadow: now ? "0 0 0 7px oklch(0.68 0.13 55 / 0.35)" : undefined,
                  }}
                >
                  {i + 1}
                </button>
                {now && (
                  <span
                    className="absolute left-1/2 top-full mt-4 -translate-x-1/2 whitespace-nowrap font-mono text-[0.65rem] tracking-[0.18em]"
                    style={{ color: "var(--accent-soft)" }}
                  >
                    NOW
                  </span>
                )}
              </span>

              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="h-px flex-1"
                  style={{ background: i < index ? "var(--accent)" : "var(--line-soft)" }}
                />
              )}
            </Fragment>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 gap-[4vw]">
        <div className="flex w-[38%] flex-none flex-col pt-[8vh]">
          <p className="t-eyebrow">instruction · {label.toLowerCase()}</p>
          <p className="t-position mt-[1.8vh] uppercase tracking-[0.18em]">
            Step {index + 1} of {steps.length}
          </p>

          <p className="t-instruction mt-[2.5vh]">{current.text}</p>

          {next?.text && <p className="t-body mt-[5vh] text-fg-faint">Next: {next.text}</p>}
        </div>

        <div className="flex h-full min-h-0 flex-1 items-center justify-center py-[3vh]">
          {current.imageUrl ? (
            <img
              key={current.id}
              src={current.imageUrl}
              alt=""
              className="max-h-full max-w-full rounded-xl object-contain"
              style={{ boxShadow: "0 24px 70px rgba(0,0,0,.55)" }}
            />
          ) : (
            <span className="text-fg-faint">No picture for this step.</span>
          )}
        </div>
      </div>
    </div>
  );
}
