import { useEffect, useId, useRef, useState } from "react";
import { LANGS, useLang } from "@/lib/publicLang";

/**
 * FR · NL · EN — the one control the public pages share for language.
 *
 * Closed, it is a single disc showing the language you are reading in. Open,
 * a capsule grows downward around all three of them (owner, 17 Sep 2026:
 * "when the drop-down is activated I still want it wrapped into a bigger
 * circular border that covers the three of them").
 *
 * It reads from LANGS rather than a list written here, so adding a fourth
 * language is one edit in publicLang and not a hunt for every place that
 * spelled the set out — which is exactly how French went missing from the
 * landing page's own switch while the page itself was already translated.
 *
 * HOW THE CAPSULE STAYS PUT. The shell is absolutely positioned and inset by
 * its own padding, inside a wrapper that is exactly one disc big. So the
 * trigger sits at the same point on the screen whether the thing is open or
 * shut — the capsule grows downward around it rather than the disc moving to
 * make room — and the layout around it never shifts, which matters because
 * it hangs in the corner of a nav that wraps.
 *
 * TWO GROUNDS. The secondary public pages are paper; the landing page's nav
 * sits on a dark photograph. Same control, inverted — on ink the ring is a
 * light hairline and the chosen language is a cream disc with dark type, so
 * the "filled = chosen" reading survives the flip.
 */
const SIZE = 40;
const PAD = 6;
const GAP = 8;

export function LangToggle({ tone = "paper" }: { tone?: "paper" | "ink" }) {
  const [lang, setLang] = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const ink = tone === "ink";

  /*
    Escape closes and gives the focus back; a press anywhere else closes
    without stealing it. Both listeners only exist while the panel is open,
    so a page with this control on it carries no handlers at rest.
  */
  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    function onDown(event: MouseEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const disc = {
    width: SIZE,
    height: SIZE,
    borderRadius: "50%",
    font: "400 12px/1 'Roboto Mono', ui-monospace, monospace",
    letterSpacing: "0.08em",
  } as const;

  const others = LANGS.filter((l) => l !== lang);

  return (
    <div
      ref={box}
      className="relative inline-block"
      style={{ width: SIZE, height: SIZE }}
    >
      <div
        className="absolute flex flex-col items-center transition-[background-color,border-color]"
        style={{
          /* PAD + the shell's own 1px border, or the trigger sits a pixel
             down and right of the slot its wrapper reserves. */
          top: -(PAD + 1),
          left: -(PAD + 1),
          padding: PAD,
          gap: GAP,
          zIndex: open ? 20 : undefined,
          borderRadius: 999,
          /*
            The ring is always drawn, transparent when shut. Toggling
            border-width instead would move the disc by a pixel every time
            the thing opens.
          */
          border: `1px solid ${
            open ? (ink ? "rgba(242,241,238,.34)" : "rgba(20,19,15,.2)") : "transparent"
          }`,
          background: open ? (ink ? "rgba(19,17,16,.82)" : "rgba(255,255,255,.92)") : "transparent",
          backdropFilter: open ? "blur(6px)" : undefined,
        }}
      >
        <button
          ref={trigger}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={`Language — ${lang.toUpperCase()}`}
          onClick={() => setOpen((o) => !o)}
          className="pressable inline-flex flex-none items-center justify-center uppercase transition-colors"
          style={{
            ...disc,
            background: ink ? "#f2f1ee" : "#14130f",
            color: ink ? "#14130f" : "#f7f3eb",
          }}
        >
          {lang}
        </button>

        {open && (
          <ul
            id={panelId}
            role="listbox"
            aria-label="Language"
            className="m-0 flex list-none flex-col p-0"
            style={{ gap: GAP }}
          >
            {others.map((l) => (
              <li key={l} className="contents">
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    setLang(l);
                    setOpen(false);
                    trigger.current?.focus();
                  }}
                  className="pressable inline-flex flex-none items-center justify-center uppercase transition-colors"
                  style={{
                    ...disc,
                    /* A ring of their own. The capsule draws the outer shape,
                       but without this the two alternatives were bare words
                       floating in it while the current one was a solid disc —
                       three circles was the whole ask. */
                    border: `1px solid ${ink ? "rgba(242,241,238,.34)" : "rgba(20,19,15,.22)"}`,
                    color: ink ? "rgba(242,241,238,.86)" : "rgba(20,19,15,.7)",
                  }}
                >
                  {l}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
