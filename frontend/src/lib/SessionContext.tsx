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

export type Role = "viewer" | "contributor" | "admin";

export const CAN_WRITE_CONTENT: Role[] = ["contributor", "admin"];
export const CAN_DELETE: Role[] = ["admin"];
export const CAN_MANAGE_PEOPLE: Role[] = ["admin"];

interface SessionState {
  authenticated: boolean;
  name?: string;
  role?: Role;
}

interface SessionContextValue extends SessionState {
  loading: boolean;
  signIn: (code: string) => Promise<Role>;
  signOut: () => Promise<void>;
  can: (roles: Role[]) => boolean;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ authenticated: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<SessionState>("/auth/session")
      .then(setState)
      .catch(() => setState({ authenticated: false }))
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (code: string) => {
    const res = await api.post<{ name: string; role: Role }>("/auth/sign-in", { code });
    setState({ authenticated: true, name: res.name, role: res.role });
    return res.role;
  }, []);

  const signOut = useCallback(async () => {
    await api.post("/auth/sign-out");
    setState({ authenticated: false });
  }, []);

  const can = useCallback(
    (roles: Role[]) => !!state.role && roles.includes(state.role),
    [state.role]
  );

  const value = useMemo(
    () => ({ ...state, loading, signIn, signOut, can }),
    [state, loading, signIn, signOut, can]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
