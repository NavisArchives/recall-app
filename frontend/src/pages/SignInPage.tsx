import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

/**
 * Signing in from anywhere — a phone, a laptop, a train (M40's other half).
 *
 * The backend has accepted a family password since M40; nothing ever asked
 * for one. So the route existed, the sessions existed, and there was no way
 * in: an admin away from the house could not reach their own archive, and the
 * platform owner could not reach `/owner` at all.
 *
 * This is deliberately **not** the installation login. That one pairs a
 * machine the family trusts, lasts thirty days, and exists so her display is
 * never interrupted — it belongs to the screen in the living room and is
 * reached at `/login/device` when a new one is being set up. This page is
 * about a person, on whatever they are holding, and its session is revocable
 * the moment somebody says so.
 *
 * One password for the family, then a PIN for the person: the password gets
 * you the chooser and nothing more, so a shared password never means a shared
 * identity.
 */
export function SignInPage() {
  const navigate = useNavigate();
  const { signInFamily } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { next } = await signInFamily(email.trim(), password);
      // Where to go is the server's answer, not this page's guess: a family
      // goes to its chooser, the platform owner to the page that is theirs.
      navigate(next || "/profiles", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  return (
    /*
     * Sized for a phone first and centred on anything larger. Whoever is
     * signing in remotely is, by definition, not at the family screen — most
     * often standing up, holding a phone, following a link from an email.
     */
    <div className="flex h-full flex-col items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="text-center text-2xl font-bold tracking-tight">Recall</p>

        <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="label-caps" htmlFor="email">
              Your email
            </label>
            <input
              id="email"
              type="email"
              autoFocus
              required
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-base outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="label-caps" htmlFor="password">
              Family password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-base outline-none focus:border-accent"
            />
          </div>

          {/* Reserved, so a wrong password does not move the button under a
              thumb that is already on its way to it. */}
          <p
            role="alert"
            className="h-5 text-sm text-destructive"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-[12px] bg-accent px-8 py-[15px] text-[15px] font-medium leading-none text-accent-foreground disabled:opacity-40"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-8 text-center text-[13px] leading-[1.6] text-fg-faint">
          Invited by a family member?{" "}
          <button
            type="button"
            onClick={() => navigate("/join")}
            className="underline underline-offset-2 hover:text-fg"
          >
            Use the code from your email
          </button>
          .
        </p>

        <p className="mt-3 text-center text-[13px] text-fg-faint">
          <button
            type="button"
            onClick={() => navigate("/login/device")}
            className="underline underline-offset-2 hover:text-fg"
          >
            Setting up the family screen
          </button>
        </p>
      </div>
    </div>
  );
}
