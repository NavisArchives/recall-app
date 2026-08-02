import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useSession } from "@/lib/SessionContext";

/**
 * The single entry point. One code identifies both who you are and what you
 * may do, so the same screen serves Christine and the family, and the same
 * device can be handed between them.
 */
export function SignIn() {
  const navigate = useNavigate();
  const { signIn } = useSession();

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const role = await signIn(code);
      navigate(role === "viewer" ? "/" : "/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
      setCode("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-[4vw] text-center">
      <h1 className="t-title uppercase">Recall</h1>
      <p className="t-body mt-4 max-w-lg">Entrez votre code pour continuer.</p>

      <form onSubmit={handleSubmit} className="mt-[5vh] w-full max-w-md space-y-4">
        <label htmlFor="code" className="label-caps block text-left">
          Votre code
        </label>
        <input
          id="code"
          name="code"
          autoFocus
          autoComplete="one-time-code"
          spellCheck={false}
          placeholder="XXXX-XXXXXXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-md border border-input bg-white/[0.03] px-4 py-4 text-center font-mono text-2xl uppercase tracking-[0.2em] text-fg placeholder:text-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || code.trim().length < 12}
          className="w-full rounded-md bg-accent px-6 py-4 text-lg font-medium text-accent-foreground disabled:opacity-40"
        >
          {submitting ? "Vérification…" : "Entrer"}
        </button>
      </form>
    </div>
  );
}
