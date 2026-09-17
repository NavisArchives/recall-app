import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  cacheWorkspaceTheme,
  cachedWorkspaceTheme,
  isWorkspaceTheme,
  workspaceThemeAttr,
  type WorkspaceTheme,
} from "./workspaceTheme";

/**
 * Which colour this workspace paints in (058).
 *
 * The person's own row is the record; the cache decides the FIRST paint only,
 * so a reload does not flash dark before the session answers. Once the
 * profile arrives, it wins and the cache is brought into line — including
 * when another device changed it, which is the case the cache would
 * otherwise get wrong forever.
 *
 * Returns the props a workspace shell spreads onto its root element. For
 * dark that is an empty object: no attribute, no override, the original
 * cascade (see workspaceTheme.ts).
 */
export function useWorkspaceTheme(): {
  theme: WorkspaceTheme;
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

  return { theme, attrs: workspaceThemeAttr(theme) };
}
