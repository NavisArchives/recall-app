import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";

export type Role = "user" | "admin" | "co_author";

export interface ActiveProfile {
  id: string;
  name: string;
  role: Role;
}

interface SessionResponse {
  device: boolean;
  profile: ActiveProfile | null;
}

interface AuthContextValue {
  /** Level 1: is this a trusted machine? */
  hasDevice: boolean;
  /** Level 2: who is at the keyboard right now? */
  profile: ActiveProfile | null;
  role: Role | null;
  isAdmin: boolean;
  isCoAuthor: boolean;
  isUser: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  signInInstallation: (username: string, secret: string) => Promise<void>;
  unlockProfile: (id: string, pin?: string) => Promise<{ role: Role; redirect_to: string }>;
  /** Leaves the machine trusted; the next person only needs their PIN. */
  switchProfile: () => Promise<void>;
  /** Signs the whole installation out. */
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * A device where the subject's profile has been opened is her screen.
 *
 * The mark decides what "leaving" means there: a helper's session is a visit,
 * and the way out leads back to her display — never to a signed-out kiosk.
 * On a device she has never used (a helper's own laptop), signing out is
 * signing out. The mark survives profile switches and dies with the
 * installation sign-out.
 */
const SUBJECT_DEVICE_KEY = "recall:subject-device";

export function isSubjectDevice(): boolean {
  try {
    return localStorage.getItem(SUBJECT_DEVICE_KEY) === "1";
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionResponse>({ device: false, profile: null });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setState(await api.get<SessionResponse>("/auth/session"));
    } catch {
      setState({ device: false, profile: null });
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const signInInstallation = useCallback(
    async (username: string, secret: string) => {
      await api.post("/auth/installation/sign-in", { username, secret });
      await refresh();
    },
    [refresh]
  );

  const unlockProfile = useCallback(
    async (id: string, pin?: string) => {
      const res = await api.post<{ role: Role; redirect_to: string }>(
        `/auth/profiles/${id}/unlock`,
        pin ? { pin } : {}
      );
      if (res.role === "user") {
        try {
          localStorage.setItem(SUBJECT_DEVICE_KEY, "1");
        } catch {
          /* a device that cannot remember stays an ordinary one */
        }
      }
      await refresh();
      return res;
    },
    [refresh]
  );

  const switchProfile = useCallback(async () => {
    await api.post("/auth/profiles/sign-out");
    await refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await api.post("/auth/sign-out");
    try {
      localStorage.removeItem(SUBJECT_DEVICE_KEY);
    } catch {
      /* nothing to forget */
    }
    await refresh();
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      hasDevice: state.device,
      profile: state.profile,
      role: state.profile?.role ?? null,
      isAdmin: state.profile?.role === "admin",
      isCoAuthor: state.profile?.role === "co_author",
      isUser: state.profile?.role === "user",
      loading,
      refresh,
      signInInstallation,
      unlockProfile,
      switchProfile,
      signOut,
    }),
    [state, loading, refresh, signInInstallation, unlockProfile, switchProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
