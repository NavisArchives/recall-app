import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth, type Role } from "@/context/AuthContext";

/**
 * Route protection. This is a UX gate only — the backend independently
 * rejects anything a role may not do, so bypassing it grants nothing.
 *
 * `requireProfile: false` covers the display, which needs a trusted machine
 * but no particular person signed in.
 */
export function AuthGuard({
  children,
  allow,
  requireProfile = true,
}: {
  children: ReactNode;
  allow?: Role[];
  requireProfile?: boolean;
}) {
  const { hasDevice, role, loading } = useAuth();

  if (loading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (!hasDevice) return <Navigate to="/login" replace />;
  if (!requireProfile) return <>{children}</>;
  if (!role) return <Navigate to="/profiles" replace />;

  // A page this role cannot open is not explained, it is simply not where
  // they are: the tab was never rendered for them either.
  if (allow && !allow.includes(role)) {
    return <Navigate to={role === "user" ? "/" : "/admin"} replace />;
  }

  return <>{children}</>;
}
