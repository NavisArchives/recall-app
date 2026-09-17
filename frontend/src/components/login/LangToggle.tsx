import { LANGS, useLang } from "@/lib/publicLang";

/**
 * FR · NL · EN — the one control the public pages share for language.
 *
 * A thin outlined track with the chosen language sitting in it as a filled
 * pill. The three are always visible: a dropdown would hide two of them
 * behind a press, and on a Belgian product the other two languages are the
 * reassurance, not a setting.
 *
 * It reads from LANGS rather than a list written here, so adding a fourth
 * language is one edit in publicLang and not a hunt for every place that
 * spelled the set out — which is exactly how French went missing from the
 * landing page's own switch while the page itself was already translated.
 *
 * TWO GROUNDS. The secondary public pages are paper; the landing page's nav
 * sits on a dark photograph. Same control, inverted — on ink the track is a
 * light hairline and the chosen language is a cream pill with dark type, so
 * the "filled = chosen" reading survives the flip.
 */
export function LangToggle({ tone = "paper" }: { tone?: "paper" | "ink" }) {
  const [lang, setLang] = useLang();
  const ink = tone === "ink";

  return (
    <div
      role="radiogroup"
      aria-label="Language"
      className="inline-flex items-center gap-1 rounded-full p-1"
      style={{
        border: `1px solid ${ink ? "rgba(242,241,238,.3)" : "rgba(20,19,15,.14)"}`,
        background: ink ? "transparent" : "rgba(255,255,255,.55)",
      }}
    >
      {LANGS.map((l) => {
        const on = lang === l;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setLang(l)}
            className="rounded-full px-4 py-2 font-mono text-[12px] uppercase leading-none tracking-[0.12em] transition-colors"
            style={
              on
                ? { background: ink ? "#f2f1ee" : "#14130f", color: ink ? "#14130f" : "#f7f3eb" }
                : { color: ink ? "rgba(242,241,238,.72)" : "rgba(20,19,15,.5)" }
            }
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
