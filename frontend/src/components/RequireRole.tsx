import { Navigate, useLocation } from "react-router-dom";
import { useSession, type Role } from "@/lib/SessionContext";

/**
 * Route guard. This is a UX gate only — the backend independently rejects any
 * request the role isn't allowed to make, so bypassing it grants no access.
 */
export function RequireRole({
  allow,
  children,
}: {
  allow: Role[];
  children: React.ReactNode;
}) {
  const { authenticated, role, loading } = useSession();
  const location = useLocation();

  if (loading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (!authenticated) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }

  if (!role || !allow.includes(role)) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-[4vw] text-center">
        <p className="t-title">Accès refusé</p>
        <p className="t-body max-w-lg">
          Votre code ne permet pas d'accéder à cette page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
