import { useEffect, useRef } from "react";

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
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  state?: "idle" | "error" | "success";
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (value.length === 6) onComplete?.(value);
  }, [value, onComplete]);

  const dotColour =
    state === "error"
      ? "var(--destructive)"
      : state === "success"
        ? "oklch(0.72 0.16 150)"
        : "var(--accent)";

  return (
    <div
      className={state === "error" ? "animate-[shake_0.4s]" : undefined}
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
        aria-label="Code à six chiffres"
      />

      <div className="flex justify-center gap-4" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="h-4 w-4 rounded-full transition-colors"
            style={{
              background: i < value.length ? dotColour : "transparent",
              border: `2px solid ${i < value.length ? dotColour : "rgba(255,255,255,.3)"}`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
