/**
 * Light / dark theme — a per-device preference (frame 13a).
 *
 * The whole app is CSS variables, so `data-theme="light"` on <html> is the
 * entire switch: index.css defines a light palette that overrides the dark one
 * under that attribute. The choice is stored per device in localStorage, so the
 * Settings toggle repaints only the machine it is used on — Christine's kiosk is
 * a different device and keeps its dark display unless light is chosen there.
 *
 * Default is dark, the design's native mode. The same key is read by a tiny
 * inline script in index.html before React mounts, so a light device never
 * flashes dark on load.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "recall_theme";

export function getTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

/** Reflect a theme onto the document. Absence of the attribute IS dark. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === "light") root.setAttribute("data-theme", "light");
  else root.removeAttribute("data-theme");
}

/** Persist and apply. Returns the theme set, for convenience. */
export function setTheme(theme: Theme): Theme {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* Private mode or storage full: still apply for this session. */
  }
  applyTheme(theme);
  return theme;
}
