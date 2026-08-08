import { useEffect, useRef, useState } from "react";

/**
 * Six dots that fill as digits are typed. A single hidden input holds the
 * value so hardware keyboards, on-screen keyboards and paste all work; the
 * dots are only the visual.
 */
export function PinInput({
  value,
  onChange,
  onComplete,
  state = "idle",
  disabled,
  variant = "dots",
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  state?: "idle" | "error" | "success";
  disabled?: boolean;
  /**
   * Two skins over one mechanism. `dots` is the kiosk chooser's halo
   * language (M66); `cells` is frame 2b's ask-overlay vocabulary — dark
   * boxes, a dot per entered digit, a static orange cursor in the active
   * cell. One component, so the judged-once rule above holds everywhere.
   */
  variant?: "dots" | "cells";
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  /*
   * A wrong code is judged once, not worn for the next attempt (M72).
   *
   * The parents cleared the error on a *timer*, so for the window afterwards
   * every fresh digit painted solid red under a stale "That PIN is not
   * right." — telling the person who had just fumbled that they were still
   * wrong while they typed a code that might be perfectly good. The halo M66
   * built to reassure exactly that person was unreachable to them.
   *
   * Guarding it here rather than only in the parents is deliberate: both
   * choosers own their own `state`, and a rule that lives in two places is a
   * rule that will hold in one of them. The component remembers the value
   * the error was about, and the moment the value differs the error is
   * somebody else's history.
   */
  const [judged, setJudged] = useState<string | null>(null);
  useEffect(() => {
    if (state === "error") setJudged(value);
    else if (state === "idle") setJudged(null);
    // Only when the verdict changes; a keystroke must not re-arm it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const stale = state === "error" && judged !== null && value !== judged;
  const shown = stale ? "idle" : state;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (value.length === 6) onComplete?.(value);
  }, [value, onComplete]);

  /*
   * The chooser's halo, echoed at dot scale (M66).
   *
   * The owner named the thing they liked: "the low-opacity orange circle
   * around the profile is really nice — you can also have it for the pin
   * that is inserted." So an entered digit stops being a solid amber pellet
   * and becomes the same shape as a face on the chooser: a quiet tinted
   * centre, a half-strength accent ring, and the soft glow beyond it. The
   * ring is a `box-shadow`, so it costs no layout and the dots stay where
   * they were.
   *
   * Error and success keep their solid fills. They are the two states that
   * must read instantly and unambiguously, and warmth is exactly the wrong
   * language for "that code is wrong".
   */
  const filled = {
    idle: {
      background: "var(--accent-tint)",
      border: "1px solid oklch(0.68 0.13 55 / 0.5)",
      boxShadow: "0 0 0 4px var(--accent-tint), 0 0 18px var(--accent-tint)",
    },
    error: {
      background: "var(--destructive)",
      border: "2px solid var(--destructive)",
      boxShadow: "none",
    },
    success: {
      background: "oklch(0.72 0.16 150)",
      border: "2px solid oklch(0.72 0.16 150)",
      boxShadow: "none",
    },
  }[shown];

  if (variant === "cells") {
    const active = !disabled && shown !== "success" ? value.length : -1;
    return (
      <div
        className={shown === "error" ? "animate-[shake_0.4s]" : undefined}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="sr-only"
          aria-label="Six-digit code"
        />
        {/* Six cells, not four: the mockup's 4 was illustrative, the PIN is
            six digits everywhere (identity-model, isValidPinFormat). The
            cursor is a standing bar — the charter defers motion, so it does
            not blink. */}
        <div className="flex justify-center gap-3" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className="inline-flex h-16 w-[54px] items-center justify-center rounded-[14px]"
              style={{
                background: "rgba(255,255,255,.05)",
                border:
                  shown === "error"
                    ? "1.5px solid var(--destructive)"
                    : i === active
                      ? "1.5px solid rgba(200,121,65,.65)"
                      : "1px solid rgba(255,255,255,.14)",
              }}
            >
              {i < value.length ? (
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    background:
                      shown === "success" ? "oklch(0.72 0.16 150)" : "var(--cream, #F2F1EE)",
                  }}
                />
              ) : i === active ? (
                <span className="h-[22px] w-[2px]" style={{ background: "var(--accent-soft)" }} />
              ) : null}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={shown === "error" ? "animate-[shake_0.4s]" : undefined}
      onClick={() => inputRef.current?.focus()}
    >
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="sr-only"
        aria-label="Six-digit code"
      />

      <div className="flex justify-center gap-4" aria-hidden>
        {/*
          No new motion. The owner parked transitions — "transitions will be
          for tomorrow" — so the resting look changed and nothing else. The
          `transition-colors` here predates this and does not reach a
          box-shadow, so the ring simply appears.
        */}
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="h-4 w-4 rounded-full transition-colors"
            style={
              i < value.length
                ? filled
                : {
                    background: "transparent",
                    border: "2px solid rgba(255,255,255,.3)",
                    boxShadow: "none",
                  }
            }
          />
        ))}
      </div>
    </div>
  );
}
