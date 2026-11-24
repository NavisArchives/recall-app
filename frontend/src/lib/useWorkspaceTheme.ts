import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  BACKDROP_CHANGE_EVENT,
  THEME_CHANGE_EVENT,
  cacheWorkspaceTheme,
  cachedWorkspaceBackdrop,
  cachedWorkspaceTheme,
  cachedWorkspaceThemeOrNull,
  isFrostedTheme,
  isWorkspaceTheme,
  workspaceThemeAttr,
  type WorkspaceTheme,
} from "./workspaceTheme";

/**
 * Which appearance this workspace paints in (058).
 *
 * The person's own row is the record; the cache decides the FIRST paint and
 * broadcasts instant updates when changed in Settings so the shell repaints
 * immediately without waiting for a session round-trip.
 */
export function useWorkspaceTheme(): {
  theme: WorkspaceTheme;
  frosted: boolean;
  attrs: { "data-ws-theme"?: WorkspaceTheme };
} {
  const { profile } = useAuth();
  const [theme, setTheme] = useState<WorkspaceTheme>(cachedWorkspaceTheme);

  const fromProfile = profile?.workspace_theme;

  useEffect(() => {
    if (!isWorkspaceTheme(fromProfile)) return;
    setTheme(fromProfile);
    cacheWorkspaceTheme(fromProfile);
  }, [fromProfile]);

  useEffect(() => {
    const onTheme = (e: Event) => {
      const next = (e as CustomEvent<WorkspaceTheme>).detail;
      if (isWorkspaceTheme(next)) setTheme(next);
    };
    window.addEventListener(THEME_CHANGE_EVENT, onTheme);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, onTheme);
  }, []);

  // Legacy "paper" resolves to Frosted inside the family workspace shell so
  // nobody gets trapped in an old light skin.
  const effective: WorkspaceTheme = theme === "paper" ? "dark" : theme;

  return {
    theme: effective,
    frosted: isFrostedTheme(effective),
    attrs: workspaceThemeAttr(effective),
  };
}

/**
 * Which channel's cover photo powers the Frosted blurred backdrop (`"auto"`
 * follows the live/featured channel, or a specific channel ID).
 */
export function useWorkspaceBackdrop(): string {
  const [backdrop, setBackdrop] = useState<string>(cachedWorkspaceBackdrop);

  useEffect(() => {
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<string>).detail;
      if (typeof next === "string") setBackdrop(next);
    };
    window.addEventListener(BACKDROP_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(BACKDROP_CHANGE_EVENT, onChange);
  }, []);

  return backdrop;
}

/**
 * The colour for a door — the screens that come before a profile is unlocked.
 */
export function useDoorTheme(): {
  theme: WorkspaceTheme;
  attrs: { "data-ws-theme"?: WorkspaceTheme };
} {
  const { profile } = useAuth();
  const [theme, setTheme] = useState<WorkspaceTheme>(() => cachedWorkspaceThemeOrNull() ?? "paper");

  const fromProfile = profile?.workspace_theme;

  useEffect(() => {
    if (!isWorkspaceTheme(fromProfile)) return;
    setTheme(fromProfile);
    cacheWorkspaceTheme(fromProfile);
  }, [fromProfile]);

  return { theme, attrs: workspaceThemeAttr(theme) };
}
