import { useEffect, useId, useRef, useState } from "react";
import { LANGS, useLang } from "@/lib/publicLang";

/**
 * FR · NL · EN — the one control the public pages share for language.
 *
 * Closed, it is a single disc showing the language you are reading in. Open,
 * a white capsule grows downward with all three inside it as grey circles
 * (owner, 17 Sep 2026: "don't like the black design — do full white with
 * greyish circles").
 *
 * IT LOST ITS `tone` PROP, and that is the point of the change rather than a
 * side effect. There used to be a dark treatment for the landing page's nav
 * and a light one for the paper pages, which meant one control with two
 * appearances and a prop somebody had to remember to pass — it shipped once
 * with nobody passing it at all. White with grey circles reads on both
 * grounds, so there is one drawing now and no prop to forget.
 *
 * It reads from LANGS rather than a list written here, so adding a fourth
 * language is one edit in publicLang and not a hunt for every place that
 * spelled the set out — which is exactly how French went missing from the
 * landing page's own switch while the page itself was already translated.
 *
 * HOW THE CAPSULE STAYS PUT. The shell is absolutely positioned and inset by
 * its own padding and border, inside a wrapper that is exactly one disc big.
 * So the trigger sits at the same point on the screen whether the thing is
 * open or shut — the capsule grows downward around it rather than the disc
 * moving to make room — and the layout around it never shifts, which matters
 * because it hangs in the corner of a nav that wraps.
 */
const SIZE = 40;
const PAD = 6;
const GAP = 8;

/* Warm greys, not neutral ones: the whole site is built on a warm near-black
   and a warm paper, and a true grey reads blue beside them. */
const SHELL = "#fdfcfa";
const SHELL_LINE = "rgba(20,19,15,.14)";
const DISC_ON = "#d9d5cd";
const DISC_OFF = "#edebe6";
/*
  The rings carry the shape, so they are not hairlines.

  Measured on the paper pages: the grey disc against the page came out at
  1.32:1 and a grey circle against the white capsule at 1.16:1 — the letters
  inside are at 12-15:1 and identify each control perfectly well, but at those
  fills you could not see there WAS a control until you looked for it. The
  trigger's ring is the stronger of the two because it is the one that has to
  be findable on a page that is nearly the same colour as it.
*/
const DISC_LINE = "rgba(20,19,15,.2)";
const TRIGGER_LINE = "rgba(20,19,15,.34)";

export function LangToggle() {
  const [lang, setLang] = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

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
    <div ref={box} className="relative inline-block" style={{ width: SIZE, height: SIZE }}>
      <div
        className="absolute flex flex-col items-center transition-[background-color,border-color,box-shadow]"
        style={{
          /* PAD plus the shell's own 1px border, or the trigger sits a pixel
             down and right of the slot its wrapper reserves. */
          top: -(PAD + 1),
          left: -(PAD + 1),
          padding: PAD,
          gap: GAP,
          zIndex: open ? 20 : undefined,
          borderRadius: 999,
          /*
            The ring is always drawn and merely transparent when shut.
            Toggling the border width instead would move the disc by a pixel
            on every open.
          */
          border: `1px solid ${open ? SHELL_LINE : "transparent"}`,
          background: open ? SHELL : "transparent",
          /* The capsule hangs over a photograph on the landing page; without
             a shadow a white shape on a dark picture looks pasted on. */
          boxShadow: open ? "0 14px 34px rgba(11,11,12,.28)" : "none",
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
            background: DISC_ON,
            border: `1px solid ${TRIGGER_LINE}`,
            color: "#14130f",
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
                    background: DISC_OFF,
                    border: `1px solid ${DISC_LINE}`,
                    color: "rgba(20,19,15,.62)",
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
