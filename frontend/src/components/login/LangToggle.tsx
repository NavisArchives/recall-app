import { LANGS, useLang } from "@/lib/publicLang";

/**
 * FR · NL · EN — the one control the public pages share for language.
 *
 * It reads from LANGS rather than a list written here, so adding a fourth
 * language is one edit in publicLang and not a hunt for every place that
 * spelled the set out.
 */
export function LangToggle() {
  const [lang, setLang] = useLang();
  return (
    <div
      className="flex items-center gap-0.5 rounded-full p-0.5"
      style={{ border: "1px solid rgba(var(--ink),.14)" }}
      role="radiogroup"
      aria-label="Language"
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className="rounded-full px-2.5 py-1.5 font-mono text-[11px] uppercase leading-none"
          style={
            lang === l
              ? { background: "var(--chip-on)", color: "var(--on-chip-on)" }
              : { color: "var(--fg-soft)" }
          }
        >
          {l}
        </button>
      ))}
    </div>
  );
}
