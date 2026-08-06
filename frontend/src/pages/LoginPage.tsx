import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-lg text-fg placeholder:text-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Level 1 — the installation.
 *
 * Deliberately bare: no clock, no header, no hint of Christine or anyone
 * else. Nothing about who lives here should be visible before the machine is
 * trusted.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const { signInInstallation } = useAuth();

  const [username, setUsername] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await signInInstallation(username, secret);
      navigate("/profiles", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
      setSecret("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-12 bg-[#0a0a0a] px-6">
      <p className="text-2xl font-bold tracking-tight">Recall</p>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
        <div className="space-y-2">
          <label className="label-caps" htmlFor="username">
            Installation
          </label>
          <input
            id="username"
            autoFocus
            autoComplete="username"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={FIELD}
          />
        </div>

        <div className="space-y-2">
          <label className="label-caps" htmlFor="secret">
            Code d'accès
          </label>
          <input
            id="secret"
            type="password"
            autoComplete="current-password"
            spellCheck={false}
            placeholder="XXXX-XXXXXXXX"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className={`${FIELD} font-mono tracking-[0.15em]`}
          />
        </div>

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !username.trim() || !secret.trim()}
          className="w-full rounded-md bg-accent px-6 py-3.5 text-lg font-medium text-accent-foreground disabled:opacity-40"
        >
          {submitting ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      {/* The two doors that need no installation: starting an archive, or
          joining one with an emailed code. */}
      <div className="flex gap-8 font-mono text-xs text-fg-faint">
        <a href="/signup" className="hover:text-fg">
          Create a new archive →
        </a>
        <a href="/join" className="hover:text-fg">
          I have an invite code →
        </a>
      </div>
    </div>
  );
}
