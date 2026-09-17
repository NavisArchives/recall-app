import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import "./onboarding/site.css";
import { HelpCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Wordmark } from "@/components/Wordmark";
import { useDoorTheme } from "@/lib/useWorkspaceTheme";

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

/* The fill is an ink wash, not a white one: this card is white now. */
const FIELD =
  "w-full rounded-md border border-input bg-black/[0.03] px-4 py-3.5 text-base outline-none focus:border-accent";

export function SignInPage() {
  const navigate = useNavigate();
  /* Every door follows the colour the person chose (owner, 17 Sep 2026). */
  const { attrs: doorAttrs } = useDoorTheme();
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
      /* The door is light now (owner, 17 Sep 2026), in the website's own
         palette — and still hard-coded rather than themed, which is what
         M220 was actually protecting: surface and ink agree whatever the
         device or the person's workspace colour says. */
      {...doorAttrs}
      style={{ background: "var(--ground)" }}
      className="door-contrast flex h-full flex-col overflow-y-auto px-5 pb-4 pt-4 lg:px-[34px] lg:pb-[30px] lg:pt-[26px]"
    >
      {/*
        The mark sits centred at the top of the door, with help in the
        corner beside it — three columns, so the wordmark is centred on the
        page rather than on whatever is left over after the help icon.

        It is the real wordmark now (design 16a–16f): RECALL in Roboto Bold
        with the dot after the last L. The dot is `--accent`, which on this
        light door resolves to the website's vermillion and in the dark
        workspace to amber — one component, the right colour in each place.
        The italic "A living archive" line that used to sit beside it is
        gone from here: 16f is explicit that beside the mark, the dot and
        the tagline compete for the same spot.
      */}
      <div className="grid flex-none grid-cols-[1fr_auto_1fr] items-center">
        <span aria-hidden />
        <Wordmark size={20} style={{ color: "var(--fg)" }} />
        {/*
          Help stays top right, out of the one action's way — as a mark, not
          a sentence.

          It used to read "Need help? recall.family/help", which on a phone
          wrapped onto two lines and crowded the wordmark beside it: the
          longest text on the screen was the least important thing on it, and
          it spelled out a URL nobody was going to retype. The icon says the
          same thing in the corner where help always lives, and carries its
          words in the accessible name instead.
        */}
        <a
          href="/help"
          aria-label="Need help?"
          title="Need help?"
          className="-mr-2 flex h-11 w-11 flex-none items-center justify-center justify-self-end rounded-full transition-[color] hover:text-fg"
          style={{ color: "rgba(var(--ink-cream),.55)" }}
        >
          <HelpCircle className="h-[22px] w-[22px]" strokeWidth={1.8} aria-hidden />
        </a>
      </div>

      {/*
        Centred across, never centred down (the phone overlap).

        This was `justify-center` in both directions. On a column flex whose
        content is taller than the box, centring spills the overflow *equally
        at both ends* — and a scroll container cannot scroll above its own
        start, so the top of the overflow is not merely ugly, it is
        unreachable. At 375x667 the headline sat at y=-6, forty-seven pixels
        of it underneath the wordmark, with `scrollTop` already 0.

        Below `lg` the page is a scrolling column and belongs at the top; the
        centring that matters there is horizontal, which `items-center`
        already does. `lg:justify-center` keeps the desktop's two columns
        centred across the frame, which is the axis it was written for.
      */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-start gap-5 py-4 lg:flex-row lg:justify-center lg:gap-20 lg:py-10">
        <div className="w-full max-w-[430px] flex-none">
          <h1
            className="text-[29px] font-light leading-[1.08] lg:text-[52px] lg:leading-[1.05]"
            style={{ color: "var(--fg)", letterSpacing: "-.02em" }}
          >
            One archive,
            <br />
            one family key.
          </h1>
          <p
            className="mt-2.5 max-w-[360px] text-[13px] leading-[1.5] lg:mt-5 lg:text-[14px] lg:leading-[1.6]"
            style={{ color: "rgba(var(--ink-cream),.6)" }}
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
          className="w-full max-w-[480px] flex-none rounded-[26px] p-[22px_20px_20px] lg:p-[38px_40px_34px]"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            boxShadow: "0 24px 60px rgba(20,19,15,.10)",
          }}
        >
          <h2 className="text-[20px] font-medium" style={{ color: "var(--fg)" }}>
            Sign in
          </h2>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4 lg:mt-[22px] lg:gap-[22px]">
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
              <label className="label-caps" htmlFor="password">
                Family password
              </label>
              <span className="relative block">
                <input
                  id="password"
                  type={reveal ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={FIELD}
                  /*
                    Room for the reveal control, so a long password runs to
                    the edge of the text and stops — never underneath the
                    word that is sitting on top of it.
                  */
                  style={{ paddingRight: 74 }}
                />
                {/* Typing a shared password on a shared machine is exactly when
                    people mistype it — the frame gives them a way to look. */}
                <button
                  type="button"
                  onClick={() => setReveal((r) => !r)}
                  aria-label={reveal ? "Hide the password" : "Show the password"}
                  /*
                    A hit area, not just a word (M218).

                    This measured 31x19 — under WCAG's 24x24 floor, on the
                    control someone reaches for at the moment the password is
                    already going wrong, one-handed. The padding grows the
                    target while `right-2` holds the visible text exactly
                    where it was: the weight is deliberate and should not
                    compete with Sign in, so the fix is area, not type size.
                  */
                  className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center px-3 py-3 text-[12.5px]"
                  style={{ color: "var(--fg-quiet)" }}
                >
                  {reveal ? "Hide" : "Show"}
                </button>
              </span>

              {/*
                Under the field, not above it.

                It sat in the label row, so the recovery route was offered
                before the password had been typed — an answer arriving ahead
                of the question, level with the field's own name. Underneath,
                it reads in the order the trouble happens: try, then fail,
                then here is the way out. `self-start` keeps the underline the
                width of the words, and the padded row gives it a hit area a
                thumb can find on the screen where it is needed most.
              */}
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                /* Right-aligned under the field it rescues — off the reading
                   line of the labels, where a stray link read as clutter. */
                className="-my-1 self-end py-1 text-[12.5px] underline underline-offset-2"
                style={{ color: "var(--fg-quiet)" }}
              >
                Forgotten it?
              </button>
            </div>

            {/*
              Only present when there is an error. The reserved always-there
              line read as a stray gap between the password and the button —
              the layout shift on failure is the smaller cost here, because
              failure is the rare path and the resting page is what everyone
              sees.
            */}
            {error && (
              <p role="alert" className="text-sm leading-[1.45] text-destructive-soft">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              /* The one pressable thing on the page reads as one (owner:
                 "edit how the sign in button looks"): the workspace's pill
                 shape, a real height, and a press that answers the finger.
                 Amber stays — it is the corridor's single call to action. */
              className="pressable w-full rounded-full bg-accent px-8 py-[17px] text-[15.5px] font-medium leading-none text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {busy ? "Signing in…" : "Sign in"}
            </button>

            <p
              className="text-center text-[12px] leading-[1.6]"
              /* --fg-hint, not a hand-written .38: at that alpha this line
                 measured 2.45:1 on the light door and 3.3:1 in dark. It is a
                 sentence a family reads, not a decoration. */
              style={{ color: "var(--fg-hint)" }}
            >
              Profiles and PINs come after this — the family key only opens the door.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
