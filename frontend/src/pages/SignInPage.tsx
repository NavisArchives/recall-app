import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

/**
 * One sign-in page, one credential (M111).
 *
 * There used to be two doors on two unrelated credential systems: this page
 * asking for the family password, and `/login/device` asking for an
 * "installation username" nobody could explain. Merged, in the signup idiom:
 * a switcher says *where* you are, and both ways in ask for the same family
 * email and password.
 *
 * "I'm on my own device" signs a person in remotely — a revocable family
 * session, then the chooser. "This is our family screen" elects this machine
 * as the one trusted device: the spec's own pairing mechanism
 * (identity-model.md § "The one trusted device"), minting the long-lived
 * device credential and starting the subject's session.
 */
type Where = "remote" | "screen";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-base outline-none focus:border-accent";

export function SignInPage() {
  const navigate = useNavigate();
  const { signInFamily, pairScreen } = useAuth();

  /*
   * "Remote" is first and preselected, though the owner named the screen
   * first, because the cost of a wrong default is asymmetric: a family
   * member who pairs their own laptop by accident has spent the family's
   * one screen slot, and getting it back is the email ceremony. Signing in
   * remotely by accident costs a sign-out.
   */
  const [where, setWhere] = useState<Where>("remote");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /*
   * The way through the "screen already exists" refusal (M117): the page
   * offers to send the replacement link right where the refusal landed.
   * `offer` when the 409 named itself, `sent` once the calm sentence about
   * the family inbox has replaced the form's urgency.
   */
  const [replacement, setReplacement] = useState<"none" | "offer" | "sent">("none");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setReplacement("none");
    try {
      if (where === "screen") {
        await pairScreen(email.trim(), password);
        // The machine is now the family screen; its front door is her display.
        navigate("/", { replace: true });
      } else {
        const { next } = await signInFamily(email.trim(), password);
        // Where to go is the server's answer, not this page's guess: a family
        // goes to its chooser, the platform owner to the page that is theirs.
        navigate(next || "/profiles", { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      if ((err as Error & { code?: string }).code === "screen_taken") {
        setReplacement("offer");
      }
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  async function requestReplacement() {
    setBusy(true);
    try {
      await api.post("/family/replace-screen", { email: email.trim() });
      setReplacement("sent");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The link could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    /*
     * Sized for a phone first and centred on anything larger. Whoever is
     * signing in remotely is most often holding a phone; whoever is pairing
     * the family screen is standing in front of it.
     */
    <div className="flex h-full flex-col items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <p className="text-center text-2xl font-bold tracking-tight">Recall</p>

        {/* The switcher, in the signup idiom (M46): choosing changes only
            what signing in *does*, and nothing typed is lost by toggling. */}
        <div
          className="mt-10 flex gap-1 rounded-xl p-1"
          style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)" }}
        >
          {(
            [
              ["remote", "I'm on my own device"],
              ["screen", "This is our family screen"],
            ] as [Where, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setWhere(key);
                setError(null);
                setReplacement("none");
              }}
              className="flex-1 rounded-[9px] px-2.5 py-3.5 text-center text-sm transition-colors"
              style={
                where === key
                  ? { background: "var(--accent)", color: "#fff", fontWeight: 500 }
                  : { color: "var(--fg-muted)" }
              }
            >
              {label}
            </button>
          ))}
        </div>

        {/* Reserved to two lines, so the words change but the form stays put. */}
        <p className="mt-3 min-h-10 text-center text-[13px] leading-[1.55] text-fg-faint">
          {where === "remote"
            ? "Sign in from anywhere — your session is yours and can be ended any time."
            : "This machine becomes the family's one screen — the display in the living room."}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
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
          </div>

          {/* Reserved, so a wrong password does not move the button under a
              thumb already on its way — but allowed to grow, because the
              "screen already exists" refusal is a sentence, not a word. */}
          <p
            role="alert"
            className="min-h-5 text-sm leading-[1.45] text-destructive"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          {/* The refusal's own door (M117): send the ceremony's link without
              leaving the page. The password proved the family; the email
              proves the household, which is the credential this act needs. */}
          {replacement === "offer" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void requestReplacement()}
              className="w-full rounded-[12px] px-8 py-[13px] text-sm font-medium leading-none disabled:opacity-40"
              style={{ border: "1px solid var(--accent)", color: "var(--accent)" }}
            >
              Email the family a replacement link
            </button>
          )}
          {replacement === "sent" && (
            <p role="status" className="text-sm leading-[1.55] text-fg-muted">
              If that address belongs to a family, the link is on its way. Open
              it <em>on this screen</em> — the old screen is retired the moment
              this one takes over.
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-[12px] bg-accent px-8 py-[15px] text-[15px] font-medium leading-none text-accent-foreground disabled:opacity-40"
          >
            {busy
              ? where === "screen"
                ? "Setting up…"
                : "Signing in…"
              : where === "screen"
                ? "Set up the family screen"
                : "Sign in"}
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
      </div>
    </div>
  );
}
