import { useCallback, useSyncExternalStore } from "react";

/**
 * The public pages' two languages (backlog #7 — Dutch at launch).
 *
 * Deliberately NOT an i18n framework: the bilingual surface is the handful
 * of public pages, each of which keeps its own copy table next to its own
 * layout. A keyed catalogue with interpolation would be machinery for a
 * problem this product does not have — and the workspace stays English until
 * the owner has read the Dutch as a Fleming (his call, 28 Aug).
 *
 * The choice is per-browser, remembered, and defaults to Dutch only when the
 * browser itself says Dutch — a Flemish family sees their language first, and
 * nobody else is guessed at.
 */
export type Lang = "en" | "nl";

const KEY = "recall-lang";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "en" || stored === "nl") return stored;
  } catch {
    /* storage can be unavailable; the default below covers it */
  }
  return navigator.language?.toLowerCase().startsWith("nl") ? "nl" : "en";
}

export function setLang(next: Lang): void {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* nothing to do — the subscribers still re-render with the new value */
  }
  listeners.forEach((fn) => fn());
}

export function useLang(): [Lang, (next: Lang) => void] {
  const lang = useSyncExternalStore(
    useCallback((onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    }, []),
    read,
    () => "en" as Lang
  );
  return [lang, setLang];
}

/** The little EN·NL switch every public page wears in its nav. */
export function langLabel(l: Lang): string {
  return l.toUpperCase();
}
