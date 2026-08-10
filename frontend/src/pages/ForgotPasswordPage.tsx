import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";

/**
 * "I've forgotten the family password" (M136, frame P1b).
 *
 * The family email is the root of recovery: it owns the subscription, resets
 * the password, and can re-run the trusted-screen ceremony. If everyone
 * forgets everything, that inbox is what saves the archive — so this page is
 * the whole of the way back in, and it asks for nothing but the address.
 *
 * **The answer never changes.** Sent or not sent, known address or unknown,
 * this page says the same sentence. Anything more helpful would turn the form
 * into a way to ask whether a given address belongs to a family caring for
 * someone with dementia (M19's rule; the backend answers identically for the
 * same reason, so the page cannot leak what the server refuses to say).
 */

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-base outline-none focus:border-accent";

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/family/recover", { email: email.trim() });
      setSent(true);
    } catch (err) {
      // Only a failure to *reach* the server lands here — the route answers
      // 200 whether or not the address is known, which is the point.
      setError(err instanceof Error ? err.message : "The email could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="text-center text-2xl font-bold tracking-tight">Recall</p>

        {sent ? (
          <>
            <h1 className="mt-10 text-center text-[22px] font-medium leading-[1.3]">
              Check the family inbox
            </h1>
            <p role="status" className="mt-3 text-center text-[13px] leading-[1.6] text-fg-muted">
              If that address belongs to a family, we have sent the next step.
              The link works once and lasts 30 minutes.
            </p>
            <p className="mt-3 text-center text-[13px] leading-[1.6] text-fg-faint">
              Setting a new password signs everyone out, everywhere — including
              a device the family no longer has. The memories are untouched.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-8 w-full rounded-[12px] px-8 py-[13px] text-sm font-medium leading-none"
              style={{ border: "1px solid var(--accent)", color: "var(--accent)" }}
            >
              Back to sign-in
            </button>
          </>
        ) : (
          <>
            <h1 className="mt-10 text-center text-[22px] font-medium leading-[1.3]">
              Forgotten the family password
            </h1>
            <p className="mt-3 text-center text-[13px] leading-[1.6] text-fg-muted">
              Tell us the family email and we will send a link to set a new one.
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
                {busy ? "Sending…" : "Send the link"}
              </button>
            </form>

            <p className="mt-8 text-center text-[13px] leading-[1.6] text-fg-faint">
              Remembered it?{" "}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="underline underline-offset-2 hover:text-fg"
              >
                Go back to sign-in
              </button>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}
