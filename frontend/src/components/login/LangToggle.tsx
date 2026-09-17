import { LANGS, useLang } from "@/lib/publicLang";

/**
 * FR · NL · EN — the one control the public pages share for language.
 *
 * A thin outlined track with the chosen language sitting in it as a filled
 * near-black pill. The three are always visible: a dropdown would hide two of
 * them behind a press, and on a Belgian product the other two languages are
 * the reassurance, not a setting.
 *
 * It reads from LANGS rather than a list written here, so adding a fourth
 * language is one edit in publicLang and not a hunt for every place that
 * spelled the set out — which is exactly how French went missing from the
 * landing page's own switch while the page itself was already translated.
 */
export function LangToggle() {
  const [lang, setLang] = useLang();

  return (
    <div
      role="radiogroup"
      aria-label="Language"
      className="inline-flex items-center gap-1 rounded-full p-1"
      style={{
        border: "1px solid rgba(20,19,15,.14)",
        background: "rgba(255,255,255,.55)",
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
                ? { background: "#14130f", color: "#f7f3eb" }
                : { color: "rgba(20,19,15,.5)" }
            }
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
