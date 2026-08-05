import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";

/**
 * Full-screen confirmation after a management action succeeds.
 *
 * One unmissable statement of what just happened, then back to the dashboard
 * on its own — nobody has to find the way out of a form they are done with.
 */
export function SuccessScreen({
  title,
  to = "/admin",
  delayMs = 3000,
}: {
  title: string;
  to?: string;
  delayMs?: number;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate(to, { replace: true }), delayMs);
    return () => clearTimeout(timer);
  }, [navigate, to, delayMs]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] px-[4vw] text-center">
      <span
        className="flex h-24 w-24 items-center justify-center rounded-full"
        style={{ background: "var(--accent-tint)", boxShadow: "0 0 0 3px var(--accent)" }}
      >
        <Check className="h-12 w-12 text-accent" aria-hidden />
      </span>

      <h1 className="t-title uppercase">{title}</h1>

      <p className="hint-mono" role="status">
        Retour au tableau de bord…
      </p>
    </div>
  );
}
