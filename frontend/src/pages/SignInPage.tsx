import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

/**
 * One door, one credential, one form (M136, frame P1).
 *
 * This page has lost its switcher. M111 merged two unrelated credential
 * systems into one page but kept a toggle on it — "I'm on my own device" or
 * "This is our family screen" — so the first thing a signing-in family met
 * was a question about *where they were standing*, asked before anything had
 * identified them. Whichever they picked, they typed the same email and the
 * same password; the toggle only changed what happened next, which is the
 * server's business and not a thing to ask a person at the door.
 *
 * So: email, family password, in. Where this browser goes afterwards is the
 * server's answer (`next`) — a family to its chooser, the platform owner to
 * the one page that is theirs. Whether *this machine* becomes the family
 * screen is decided later, in the chooser, by someone the archive has already
 * recognised (F44: the setup lives behind sign-in, never in front of it).
 *
 * Two doors sit under the form, deliberately quiet, because both are for the
 * day something has gone wrong: a forgotten password, and the ceremony that
 * moves Recall to a new screen.
 */

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-base outline-none focus:border-accent";

/**
 * One sentence for every outcome, sent or not (M19's rule, this door's turn).
 * Whether an address belongs to a family is exactly what these two doors must
 * not answer — a family caring for someone with dementia is not a fact a form
 * gets to confirm to a stranger.
 */
const CEREMONY_SENT =
  "If that address belongs to a family, the link is on its way. Open it on this screen — the old screen is retired the moment this one takes over.";

export function SignInPage() {
  const navigate = useNavigate();
  const { signInFamily } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /*
   * The replacement ceremony's door (M117), kept reachable.
   *
   * It used to open only when pairing was refused with `screen_taken` — the
   * switcher's 409. With the switcher gone that refusal can no longer happen
   * here, and this was the only place in the product that could *request* the
   * emailed link, so the ceremony would have become a page you can only reach
   * if you are already holding a link to it. It is a plain link now rather
   * than a second way to sign in: it changes nothing about the form, asks for
   * no password, and is gated by the family inbox exactly as before.
   */
  const [ceremony, setCeremony] = useState<"idle" | "asking" | "sent">("idle");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { next } = await signInFamily(email.trim(), password);
      // Where to go is the server's answer, not this page's guess.
      navigate(next || "/profiles", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  async function requestCeremonyLink() {
    const address = email.trim();
    if (!address) {
      setCeremony("asking");
      setError("Enter the family email first — the link is sent there.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.post("/family/replace-screen", { email: address });
      setCeremony("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The link could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    /*
     * Sized for a phone first and centred on anything larger — whoever is
     * signing in is most often holding one.
     */
    <div className="flex h-full flex-col items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="text-center text-2xl font-bold tracking-tight">Recall</p>

        <p className="mt-4 text-center text-[13px] leading-[1.6] text-fg-faint">
          Sign in with your family email and password.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="label-caps" htmlFor="email">
              Family email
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
              className={FIELD}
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
              className={FIELD}
            />
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="self-end text-[13px] text-fg-faint underline underline-offset-2 hover:text-fg"
            >
              Forgotten it?
            </button>
          </div>

          {/* Reserved, so a wrong password does not move the button under a
              thumb already on its way — but allowed to grow, because some
              refusals here are a sentence rather than a word. */}
          <p
            role="alert"
            className="min-h-5 text-sm leading-[1.45] text-destructive"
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

        {ceremony === "sent" ? (
          <p role="status" className="mt-8 text-center text-[13px] leading-[1.6] text-fg-muted">
            {CEREMONY_SENT}
          </p>
        ) : (
          <p className="mt-8 text-center text-[13px] leading-[1.6] text-fg-faint">
            Moving Recall to this screen?{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => void requestCeremonyLink()}
              className="underline underline-offset-2 hover:text-fg disabled:opacity-40"
            >
              Email the family a setup link
            </button>
            .
          </p>
        )}

        <p className="mt-4 text-center text-[13px] leading-[1.6] text-fg-faint">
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
      </div>
    </div>
  );
}
