/**
 * The workspace's appearance, per person (058).
 *
 * The database column `people.workspace_theme` accepts four values:
 *   - `dark`  → Frosted (living blurred memory backdrop + smoked glass cards)
 *   - `blue`  → Solid · Marine Blue (Headquarters Marine palette)
 *   - `green` → Solid · Forest Green (Headquarters updated Forest palette)
 *   - `paper` → Legacy light door palette (kept for pre-auth / owner console)
 *
 * Where it applies: the workspace shells only (AdminLayout, MobileShell, the
 * owner dashboard). Never <html>, never <body> — those are shared with
 * Christine's display, which stays dark unconditionally.
 */

export const WORKSPACE_THEMES = ["dark", "paper", "blue", "green"] as const;
export type WorkspaceTheme = (typeof WORKSPACE_THEMES)[number];

/** Solid palettes offered in workspace Settings (matching Headquarters). */
export const SOLID_THEMES = ["blue", "green"] as const;
export type SolidTheme = (typeof SOLID_THEMES)[number];

const CACHE_KEY = "recall_ws_theme";
const BACKDROP_KEY = "recall_ws_backdrop";

export const THEME_CHANGE_EVENT = "recall:ws-theme-change";
export const BACKDROP_CHANGE_EVENT = "recall:ws-backdrop-change";

export function isWorkspaceTheme(value: unknown): value is WorkspaceTheme {
  return typeof value === "string" && (WORKSPACE_THEMES as readonly string[]).includes(value);
}

/** True when the workspace uses the living blurred-photograph Frosted design. */
export function isFrostedTheme(theme: WorkspaceTheme): boolean {
  return theme === "dark" || theme === "paper";
}

export function cachedWorkspaceThemeOrNull(): WorkspaceTheme | null {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    return isWorkspaceTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** The cached appearance for the first paint, or Frosted ("dark") by default. */
export function cachedWorkspaceTheme(): WorkspaceTheme {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    return isWorkspaceTheme(stored) ? stored : "dark";
  } catch {
    return "dark";
  }
}

/** Remember the appearance locally and broadcast an immediate live update. */
export function cacheWorkspaceTheme(theme: WorkspaceTheme): void {
  try {
    localStorage.setItem(CACHE_KEY, theme);
  } catch {
    /* private mode, full storage: the profile still carries the real answer */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<WorkspaceTheme>(THEME_CHANGE_EVENT, { detail: theme }));
  }
}

/**
 * Chosen frosted backdrop source:
 *   - `"auto"` (default) follows Christine's active or featured channel
 *   - any channel UUID pins that channel's cover photograph as the blurred backdrop
 */
export function cachedWorkspaceBackdrop(): string {
  try {
    return localStorage.getItem(BACKDROP_KEY) || "auto";
  } catch {
    return "auto";
  }
}

export function cacheWorkspaceBackdrop(channelId: string): void {
  const next = channelId || "auto";
  try {
    localStorage.setItem(BACKDROP_KEY, next);
  } catch {
    /* private mode */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<string>(BACKDROP_CHANGE_EVENT, { detail: next }));
  }
}

/**
 * What to spread onto a workspace shell's root element.
 *
 * Frosted ("dark") returns nothing at all so the smoked-glass root cascade
 * applies cleanly. Solid palettes ("blue" / "green") set `data-ws-theme`.
 */
export function workspaceThemeAttr(theme: WorkspaceTheme): { "data-ws-theme"?: WorkspaceTheme } {
  return theme === "dark" ? {} : { "data-ws-theme": theme };
}

/** Swatch metadata for Settings and the Owner console. */
export const THEME_SWATCH: Record<
  WorkspaceTheme,
  { ground: string; card: string; accent: string; label: string; hint: string }
> = {
  dark: {
    ground: "#12151c",
    card: "#1b202b",
    accent: "#e29a68",
    label: "Frosted",
    hint: "Blurred memory backdrop with smoked glass",
  },
  paper: {
    ground: "#f7f3eb",
    card: "#ffffff",
    accent: "#c13b22",
    label: "Paper",
    hint: "Warm paper light palette",
  },
  blue: {
    ground: "#0B1626",
    card: "#122238",
    accent: "#8FC5F2",
    label: "Marine Blue",
    hint: "Deep navy surfaces with crisp sky accent",
  },
  green: {
    ground: "#101613",
    card: "#18211C",
    accent: "#6FBF8F",
    label: "Forest Green",
    hint: "Headquarters deep evergreen with sage accent",
  },
};
