import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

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
 * 9a — one card, one action, no side doors.
 *
 * The public front door now knows nothing about who is behind it: no family
 * named, no faces, no contributor count. That is the redraw's point. A page
 * that greets you by your family's name is a page that confirms your family
 * exists to anyone who guesses the address, and these are households caring
 * for someone with dementia.
 *
 * Two side doors that used to live here are gone. "Email the family a setup
 * link" — the ceremony that moves Recall to a new screen — now sits behind
 * sign-in on the chooser, because setup belongs to someone the archive has
 * already recognised (F44). "Use the code from your email" is gone because
 * invitees no longer arrive here at all: they arrive by the link in their
 * invitation, which lands on the claim sheet. Deleting a door is only safe
 * once its room has another entrance, so the ceremony link moved before this
 * one was removed — it is on ProfilesPage's foot.
 *
 * The families count the frame draws is deliberately NOT here. The design
 * says it "must be a live count at page load, never a hardcoded number", and
 * the companion frame 9c is the same page without it — the version that ships
 * until the number is both real and large enough to reassure. Nothing in the
 * layout leans on it, so turning it on later adds a row and moves nothing.
 */

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.04] px-4 py-3.5 text-base outline-none focus:border-accent";

export function SignInPage() {
  const navigate = useNavigate();
  const { signInFamily } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false);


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

  return (
    /*
      Two columns on a desktop, stacked on a phone. The frame is 1440-wide
      and centres the pair; below `lg` the left column's argument sits above
      the card rather than beside it, because a 430px column and a 480px card
      cannot share a phone.
    */
    <div
      className="flex h-full flex-col overflow-y-auto px-[34px] pb-[30px] pt-[26px]"
      style={{
        background: "#0B0B0C",
        backgroundImage:
          "radial-gradient(900px 520px at 88% -12%, rgba(200,121,65,.16), transparent 62%)," +
          "radial-gradient(760px 460px at 4% 112%, rgba(200,121,65,.09), transparent 60%)",
      }}
    >
      <div className="flex flex-none items-center justify-between">
        <span
          className="flex items-baseline gap-[9px] rounded-full px-5 py-[11px]"
          style={{ border: "1px solid rgba(255,255,255,.13)" }}
        >
          <span className="text-[16px] font-medium" style={{ color: "var(--cream, #F2F1EE)" }}>
            Recall
          </span>
          <span className="text-[11px] font-light italic" style={{ color: "rgba(242,241,238,.6)" }}>
            A living archive
          </span>
        </span>
        {/* Help stays top right, out of the one action's way. */}
        <span className="text-[12.5px]" style={{ color: "rgba(242,241,238,.45)" }}>
          Need help?{" "}
          <a
            href="https://recall.family/help"
            className="underline underline-offset-2"
            style={{ color: "rgba(242,241,238,.7)" }}
          >
            recall.family/help
          </a>
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-12 py-10 lg:flex-row lg:gap-20">
        <div className="w-full max-w-[430px] flex-none">
          <h1
            className="text-[38px] font-light leading-[1.05] lg:text-[52px]"
            style={{ color: "#F2F1EE", letterSpacing: "-.02em" }}
          >
            One archive,
            <br />
            one family key.
          </h1>
          <p
            className="mt-5 max-w-[360px] text-[14px] leading-[1.6]"
            style={{ color: "rgba(242,241,238,.6)" }}
          >
            Sign in with your family email and password. Everyone picks their own
            profile on the next screen.
          </p>
          {/*
            9a draws a live families count here, on a hairline rule. It is not
            rendered: the number must be real at page load, and nothing serves
            it publicly today. Frame 9c — this page without the row — is what
            ships until it is both real and reassuring. Adding it later is one
            row; the composition does not lean on it.
          */}
        </div>

        <div
          className="w-full max-w-[480px] flex-none rounded-[26px] p-[38px_40px_34px]"
          style={{
            background: "#151517",
            border: "1px solid rgba(255,255,255,.12)",
            boxShadow: "0 30px 80px rgba(0,0,0,.5)",
          }}
        >
          <h2 className="text-[20px] font-medium" style={{ color: "#F2F1EE" }}>
            Sign in
          </h2>

          <form onSubmit={handleSubmit} className="mt-[22px] flex flex-col gap-[22px]">
            <div className="flex flex-col gap-[9px]">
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

            <div className="flex flex-col gap-[9px]">
              <span className="flex items-baseline justify-between">
                <label className="label-caps" htmlFor="password">
                  Family password
                </label>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-[12.5px] underline underline-offset-2"
                  style={{ color: "rgba(242,241,238,.5)" }}
                >
                  Forgotten it?
                </button>
              </span>
              <span className="relative block">
                <input
                  id="password"
                  type={reveal ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={FIELD}
                />
                {/* Typing a shared password on a shared machine is exactly when
                    people mistype it — the frame gives them a way to look. */}
                <button
                  type="button"
                  onClick={() => setReveal((r) => !r)}
                  aria-label={reveal ? "Hide the password" : "Show the password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[12.5px]"
                  style={{ color: "rgba(242,241,238,.5)" }}
                >
                  {reveal ? "Hide" : "Show"}
                </button>
              </span>
            </div>

            <p
              role="alert"
              className="min-h-5 text-sm leading-[1.45] text-destructive-soft"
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

            <p className="text-[12.5px] leading-[1.6]" style={{ color: "rgba(242,241,238,.45)" }}>
              Profiles and PINs come after this — the family key only opens the door.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
