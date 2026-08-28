import { useLang, type Lang } from "@/lib/publicLang";

/** EN · NL — the one control the public pages share for language. */
export function LangToggle() {
  const [lang, setLang] = useLang();
  return (
    <div
      className="flex items-center gap-0.5 rounded-full p-0.5"
      style={{ border: "1px solid rgba(var(--ink),.14)" }}
      role="radiogroup"
      aria-label="Language"
    >
      {(["en", "nl"] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className="rounded-full px-2.5 py-1.5 font-mono text-[11px] uppercase leading-none"
          style={
            lang === l
              ? { background: "var(--cream)", color: "var(--on-cream)" }
              : { color: "rgba(var(--ink-cream),.6)" }
          }
        >
          {l}
        </button>
      ))}
    </div>
  );
}
