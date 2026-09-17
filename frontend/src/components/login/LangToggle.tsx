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
 *
 * TWO ORIENTATIONS. Laid along a header bar it is a row; stood in the corner
 * of the landing page it is a column (owner, 17 Sep 2026). Only the axis and
 * the pill's shape change — a stacked pill is a rounded rectangle rather than
 * a lozenge, because three lozenges in a column read as three buttons that
 * have come apart.
 */
export function LangToggle({
  tone = "paper",
  orientation = "horizontal",
}: {
  tone?: "paper" | "ink";
  orientation?: "horizontal" | "vertical";
}) {
  const [lang, setLang] = useLang();
  const ink = tone === "ink";
  const column = orientation === "vertical";

  return (
    <div
      role="radiogroup"
      aria-label="Language"
      className={`inline-flex gap-1 p-1 ${column ? "flex-col items-stretch rounded-[16px]" : "items-center rounded-full"}`}
      style={{
        border: `1px solid ${ink ? "rgba(242,241,238,.3)" : "rgba(20,19,15,.14)"}`,
        background: ink ? "rgba(19,17,16,.35)" : "rgba(255,255,255,.55)",
        backdropFilter: ink ? "blur(6px)" : undefined,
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
            className={`font-mono text-[12px] uppercase leading-none tracking-[0.12em] transition-colors ${
              column ? "rounded-[11px] px-3 py-2.5 text-center" : "rounded-full px-4 py-2"
            }`}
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
