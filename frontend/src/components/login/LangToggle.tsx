import { useEffect, useId, useRef, useState } from "react";
import { LANGS, useLang } from "@/lib/publicLang";

/**
 * FR · NL · EN — the one control the public pages share for language.
 *
 * A circle showing the language you are reading in. Press it and the other
 * two drop below it, as circles of the same size (owner, 17 Sep 2026: "make
 * it more circle and also make it a dropdown").
 *
 * It reads from LANGS rather than a list written here, so adding a fourth
 * language is one edit in publicLang and not a hunt for every place that
 * spelled the set out — which is exactly how French went missing from the
 * landing page's own switch while the page itself was already translated.
 *
 * THE PANEL SHOWS THE OTHERS, NOT ALL THREE. The trigger is already the
 * current language and stays visible while the panel is open, so listing it
 * again below itself would be the same word twice in a column of three
 * circles. With three languages that leaves exactly two to choose from,
 * which is the whole menu.
 *
 * TWO GROUNDS. The secondary public pages are paper; the landing page's nav
 * sits on a dark photograph. Same control, inverted — on ink the ring is a
 * light hairline and the chosen language is a cream disc with dark type, so
 * the "filled = chosen" reading survives the flip.
 */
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

  const SIZE = 40;
  const disc = {
    width: SIZE,
    height: SIZE,
    borderRadius: "50%",
    font: "400 12px/1 'Roboto Mono', ui-monospace, monospace",
    letterSpacing: "0.08em",
  } as const;

  const others = LANGS.filter((l) => l !== lang);

  return (
    <div ref={box} className="relative inline-block">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`Language — ${lang.toUpperCase()}`}
        onClick={() => setOpen((o) => !o)}
        className="pressable inline-flex items-center justify-center uppercase transition-colors"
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
          className="absolute left-0 z-20 m-0 flex list-none flex-col gap-2 p-0"
          style={{ top: SIZE + 8 }}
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
                className="pressable inline-flex items-center justify-center uppercase transition-colors"
                style={{
                  ...disc,
                  border: `1px solid ${ink ? "rgba(242,241,238,.34)" : "rgba(20,19,15,.2)"}`,
                  /* Opaque, not a wash: these discs hang over a photograph on
                     the landing page, and a translucent one let the picture
                     read straight through the letters. */
                  background: ink ? "rgba(19,17,16,.82)" : "rgba(255,255,255,.92)",
                  color: ink ? "rgba(242,241,238,.86)" : "rgba(20,19,15,.7)",
                  backdropFilter: "blur(6px)",
                }}
              >
                {l}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
