import { useNavigate } from "react-router-dom";

/**
 * The front door, frame 15a.
 *
 * The first thing a stranger sees, so it answers three questions before it
 * asks anything: what this is, who it is for, and what happens to the
 * photographs. The privacy answer sits on the page rather than behind a link —
 * a family deciding whether to put their mother's life on a screen should not
 * have to go looking for it.
 *
 * Two doors, deliberately: people arrive here either to start an archive or
 * because someone already invited them, and the second group has a code in an
 * email and nothing else to fill in.
 */

const EYEBROW = "font-mono text-[11px] leading-none tracking-[0.18em] text-accent";
const RULE = "1px solid rgba(255,255,255,.12)";

/** The three things the product does, in the order they happen. */
const STEPS = [
  {
    label: "01 — GATHER",
    body: "Family and friends add photos, voice messages and films from anywhere.",
  },
  {
    label: "02 — TOUCH",
    body: "Everyday objects with NFC cards open the right memories on the home screen.",
  },
  {
    label: "03 — PRIVATE",
    body: "Nothing is public. Every memory is only visible to the people the family chooses.",
  },
];

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      className="scroll-thin flex h-full flex-col overflow-y-auto"
      style={{ background: "var(--bg-deep)" }}
    >
      <header
        className="flex h-[84px] flex-none items-center justify-between px-6 md:px-14"
        style={{ borderBottom: RULE }}
      >
        <div className="flex items-baseline gap-3.5">
          <span className="text-[17px] font-medium">Recall</span>
          <span className="hidden text-[13px] font-light italic text-fg-faint sm:inline">
            A living archive
          </span>
        </div>

        <nav className="flex items-center gap-5 md:gap-[26px]">
          <a
            href="#how"
            className="hidden text-[14px] leading-none transition-colors hover:text-fg sm:inline"
            style={{ color: "rgba(255,255,255,.65)" }}
          >
            How it works
          </a>
          <a
            href="#privacy"
            className="hidden text-[14px] leading-none transition-colors hover:text-fg sm:inline"
            style={{ color: "rgba(255,255,255,.65)" }}
          >
            Privacy
          </a>
          <button
            type="button"
            onClick={() => navigate("/join")}
            className="rounded-full px-5 py-2.5 text-[13px] leading-none transition-colors hover:border-fg"
            style={{ border: "1px solid rgba(255,255,255,.3)" }}
          >
            Sign in with a code
          </button>
        </nav>
      </header>

      {/*
       * No `min-h-0` here. That is the kiosk's fixed-viewport idiom — it lets a
       * panel shrink below its content so a screen never scrolls. This page is
       * the opposite: on a phone the hero is taller than the viewport and the
       * page must grow and scroll, not compress and overlap.
       */}
      <div className="flex flex-col items-center gap-12 px-6 py-14 md:px-24 lg:flex-1 lg:flex-row lg:gap-20 lg:py-0">
        <div className="flex w-full flex-none flex-col gap-[30px] lg:w-[560px]">
          <p className={EYEBROW}>FOR ONE PERSON, BUILT BY THE PEOPLE WHO LOVE THEM</p>

          <h1
            className="text-[38px] font-bold leading-[1.12] md:text-[52px]"
            style={{ letterSpacing: "-.015em", textWrap: "balance" }}
          >
            A shelf of memories that stays alive at home.
          </h1>

          <p
            className="text-[17px] leading-[1.65] text-fg-muted"
            style={{ textWrap: "pretty" }}
          >
            Recall gathers photos, voices and stories from a family into channels — shown on a
            screen in the living room, opened by touching everyday objects. Made for people
            living with memory loss.
          </p>

          {/*
            Three doors, and none of them is "create an archive" (M44).

            Family creation is invitation-only now, so a button promising it
            to anyone who presses would be a promise the transaction refuses
            to keep. Asking is what a stranger can actually do here, and it
            is stated as such rather than dressed up as sign-up.
          */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/request")}
              className="rounded-[12px] bg-accent px-8 py-[17px] text-[15px] font-medium leading-none text-accent-foreground transition-opacity hover:opacity-90"
            >
              Request an invitation
            </button>
            <button
              type="button"
              onClick={() => navigate("/join")}
              className="rounded-[12px] px-8 py-[17px] text-[15px] leading-none transition-colors hover:border-fg"
              style={{ border: "1px solid rgba(255,255,255,.3)" }}
            >
              I have an invitation
            </button>
          </div>

          <p className="text-[13px] leading-[1.6]" style={{ color: "rgba(255,255,255,.4)" }}>
            {/*
              It said "no password", which is not true (M69). The family
              credential *is* a password — it opens the chooser, and a PIN
              says which of you is here. What is true, and is the actual
              promise worth making, is that joining costs you a code and a
              PIN rather than a form.
            */}
            Recall is invitation only while it is small. Invited by a family member? Open your
            email, enter your code and choose a PIN — no sign-up form to fill in.{" "}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="underline underline-offset-2 transition-colors hover:text-fg"
            >
              Sign in
            </button>
            .
          </p>
        </div>

        <figure className="flex w-full min-w-0 flex-1 flex-col gap-3.5">
          {/*
           * The caption names an invented family, and must keep doing so
           * (M84). It read "ON THE SCREEN AT CHRISTINE'S" — mock copy, not
           * live state, but a real person's name on a public marketing page
           * that anyone who finds the domain can read. The M57 sweep that
           * took her name out of the product missed this one because it is
           * not product copy; it is an advertisement.
           *
           * Reserved for a real photograph of the display in a living room.
           * The design leaves it empty on purpose: a rendering of the product
           * would undersell the one thing this page is selling, which is a
           * screen sitting in somebody's actual home.
           */}
          <div
            className="flex h-[280px] items-center justify-center rounded-[18px] md:h-[460px]"
            style={{ border: RULE, background: "rgba(255,255,255,.03)" }}
          >
            <span className="px-8 text-center text-[13px] text-fg-faint">
              The Recall display screen in a living room
            </span>
          </div>
          <figcaption
            className="text-center font-mono text-[12px] leading-[1.5]"
            style={{ color: "rgba(255,255,255,.35)" }}
          >
            CHANNEL 01 · THE ORCHARD IN JUNE — ON THE SCREEN AT THE MARTINS'
          </figcaption>
        </figure>
      </div>

      <div
        id="how"
        className="flex flex-none flex-col sm:flex-row"
        style={{ borderTop: RULE }}
      >
        {STEPS.map((step, i) => (
          <div
            key={step.label}
            id={step.label.startsWith("03") ? "privacy" : undefined}
            // Stacked on a phone the divider is a bottom edge; in a row it is a
            // right edge. The last panel has neither.
            className={`box-border flex-1 px-10 py-7 ${
              i < STEPS.length - 1
                ? "border-b border-line-soft sm:border-b-0 sm:border-r sm:border-line-soft"
                : ""
            }`}
          >
            <p className="font-mono text-[10px] leading-none tracking-[0.16em] text-accent">
              {step.label}
            </p>
            <p className="mt-2 text-[14px] leading-[1.55] text-fg-muted">{step.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
