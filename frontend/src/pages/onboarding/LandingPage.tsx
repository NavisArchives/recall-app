import { Images, Nfc, Sprout } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLang } from "@/lib/publicLang";
import { LangToggle } from "@/components/login/LangToggle";
import { PublicFooter } from "@/components/public/PublicFooter";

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
 *
 * The page scrolls (M86, the owner's Q5 decision). The header's two content
 * links used to point at a compact strip already on the first screen — a
 * "How it works" that jumped nowhere. They now resolve to real sections
 * below the hero, and privacy, which was the third step wearing an anchor,
 * has a section of its own.
 */

const EYEBROW = "font-mono text-[11px] leading-none tracking-[0.18em] text-accent";
const RULE = "1px solid rgba(var(--ink),.12)";
const SECTION_LABEL = "font-mono text-[11px] leading-none tracking-[0.18em] text-accent";

/**
 * The three things the product does, in the order they happen — the owner's
 * reframe: Gather, then Access, then Grow. "Grow" replaces the old third
 * panel, which was the privacy line doing double duty as a step; privacy is
 * a section now, not a stage of the work.
 */
/**
 * Both languages, side by side (backlog #7 — Dutch at launch, owner 28 Aug:
 * public pages first, workspace after his native read). The Dutch leans
 * Flemish — "toekomen", "klavier" — because that is who reads it first.
 */
const COPY = {
  en: {
    nav: { how: "How it works", privacy: "Privacy", postcards: "Postcards", pricing: "Pricing", signIn: "Sign in" },
    hero: {
      eyebrow: "FOR ONE PERSON, BUILT BY THE PEOPLE WHO LOVE THEM",
      title: "A shelf of memories that stays alive at home.",
      lead:
        "Recall gathers photos, voices and stories from a family into channels — shown on a screen in the living room, opened by touching everyday objects. Made for people living with memory loss.",
      request: "Request an invitation",
      invited:
        "Recall is invitation only while it is small. Invited by a family member? Open the link in your email — it takes you straight to your seat, and you choose a PIN there.",
      figure: "The Recall display screen in a living room",
      caption: "CHANNEL 01 · THE ORCHARD IN JUNE — ON THE SCREEN AT THE MARTINS'",
    },
    how: {
      label: "HOW IT WORKS",
      title: "Three things, and the family does only the first one.",
      lead:
        "Recall is built so that the person it is for never has to learn anything. The work happens on the family's phones; what reaches her living room is a screen that already knows what to show.",
    },
    privacy: {
      label: "PRIVACY",
      title: "A family's memories are not content.",
      lead:
        "Putting a parent's life on a screen is a decision that deserves a straight answer, so here is what is actually true of how Recall is built.",
    },
    steps: [
      {
        n: "01", title: "Gather", icon: Images,
        body: "Family and friends add photographs, voice messages and films from wherever they are — a phone on the train, a laptop at the kitchen table.",
        aside: "Nothing has to be scanned in one afternoon. The archive fills as people remember.",
      },
      {
        n: "02", title: "Access", icon: Nfc,
        body: "Everyday objects carry a small card. Touching one opens the memories that belong to it on the screen in the living room.",
        aside: "No menus to learn and nothing to remember — the same object opens the same memories every time.",
      },
      {
        n: "03", title: "Grow", icon: Sprout,
        body: "An archive is never finished. New photographs join the rotation the next time the screen changes channels.",
        aside: "The family keeps adding for as long as there is more to remember.",
      },
    ],
    trust: [
      {
        title: "Nothing is public",
        body: "There is no public page, no shareable link and nothing for a search engine to find. Photographs are stored privately and only ever sent to someone who has signed in.",
      },
      {
        title: "The family decides who sees what",
        body: "Every channel is visible to everyone in the family, to chosen people, or to no one but its author. It is set when the memory is added and can be changed at any time.",
      },
      {
        title: "One archive, one family",
        body: "An archive belongs to a single family and is reachable only by the people they invite. Recall is invitation only.",
      },
      {
        title: "Her screen is hers",
        body: "The display in the living room is the one place her own profile exists, paired once by the family. Contact details reach the people managing the archive and never reach that screen.",
      },
    ],
  },
  nl: {
    nav: { how: "Zo werkt het", privacy: "Privacy", postcards: "Postkaarten", pricing: "Prijzen", signIn: "Aanmelden" },
    hero: {
      eyebrow: "VOOR ÉÉN PERSOON, GEMAAKT DOOR WIE VAN HAAR HOUDT",
      title: "Een kast vol herinneringen die thuis blijft leven.",
      lead:
        "Recall verzamelt foto's, stemmen en verhalen van een familie in kanalen — getoond op een scherm in de woonkamer, geopend door alledaagse voorwerpen aan te raken. Gemaakt voor mensen met geheugenverlies.",
      request: "Vraag een uitnodiging aan",
      invited:
        "Recall is enkel op uitnodiging zolang het klein is. Uitgenodigd door familie? Open de link in je e-mail — die brengt je meteen naar je plek, en daar kies je een pincode.",
      figure: "Het Recall-scherm in een woonkamer",
      caption: "KANAAL 01 · DE BOOMGAARD IN JUNI — OP HET SCHERM BIJ DE MARTENS",
    },
    how: {
      label: "ZO WERKT HET",
      title: "Drie dingen, en de familie doet er maar één van.",
      lead:
        "Recall is zo gebouwd dat de persoon voor wie het is niets hoeft te leren. Het werk gebeurt op de telefoons van de familie; wat de woonkamer bereikt, is een scherm dat al weet wat het moet tonen.",
    },
    privacy: {
      label: "PRIVACY",
      title: "De herinneringen van een familie zijn geen content.",
      lead:
        "Het leven van een ouder op een scherm zetten is een beslissing die een eerlijk antwoord verdient. Dit is wat werkelijk waar is over hoe Recall gebouwd is.",
    },
    steps: [
      {
        n: "01", title: "Verzamelen", icon: Images,
        body: "Familie en vrienden voegen foto's, spraakberichten en films toe vanwaar ze ook zijn — een telefoon op de trein, een laptop aan de keukentafel.",
        aside: "Niets moet op één namiddag ingescand worden. Het archief vult zich terwijl mensen zich herinneren.",
      },
      {
        n: "02", title: "Openen", icon: Nfc,
        body: "Alledaagse voorwerpen dragen een kaartje. Eén aanraking opent de herinneringen die erbij horen, op het scherm in de woonkamer.",
        aside: "Geen menu's te leren en niets te onthouden — hetzelfde voorwerp opent elke keer dezelfde herinneringen.",
      },
      {
        n: "03", title: "Groeien", icon: Sprout,
        body: "Een archief is nooit af. Nieuwe foto's draaien mee zodra het scherm van kanaal verandert.",
        aside: "De familie blijft toevoegen zolang er meer te herinneren valt.",
      },
    ],
    trust: [
      {
        title: "Niets is openbaar",
        body: "Er is geen publieke pagina, geen deelbare link en niets wat een zoekmachine kan vinden. Foto's worden privé bewaard en enkel getoond aan wie is aangemeld.",
      },
      {
        title: "De familie beslist wie wat ziet",
        body: "Elk kanaal is zichtbaar voor de hele familie, voor gekozen mensen, of voor niemand behalve de maker. Dat wordt ingesteld bij het toevoegen en kan altijd worden aangepast.",
      },
      {
        title: "Eén archief, één familie",
        body: "Een archief is van één familie en enkel bereikbaar voor wie zij uitnodigen. Recall is enkel op uitnodiging.",
      },
      {
        title: "Haar scherm is van haar",
        body: "Het scherm in de woonkamer is de enige plek waar haar eigen profiel bestaat, één keer gekoppeld door de familie. Contactgegevens bereiken de mensen die het archief beheren en nooit dat scherm.",
      },
    ],
  },
} as const;

export function LandingPage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    /*
      An ordinary anchor scroll, deliberately not a smooth one.

      `scroll-smooth` was tried first and is why this comment exists: inside
      a nested scroll container it makes the anchor land *nowhere* in some
      engines — the animation is scheduled and never advances, so clicking
      "How it works" moved the page nine pixels and stopped. Instant landing
      is what the mission asks for anyway ("transitions beyond an ordinary
      anchor scroll" are out of scope) and it is the behaviour that can
      actually be verified. If the owner wants the glide, it wants a probe
      on a real browser first, not a class.
    */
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

        {/* Postcards and Pricing stay visible at phone width (launch sweep): a
              stranger arriving on a phone had no way to reach the price, and
              every competitor puts it on the first screen. */}
        <nav className="flex items-center gap-3.5 sm:gap-5 md:gap-[26px]">
          <a
            href="#how"
            className="hidden text-[14px] leading-none transition-colors hover:text-fg sm:inline"
            style={{ color: "rgba(var(--ink),.65)" }}
          >
            {t.nav.how}
          </a>
          <a
            href="#privacy"
            className="hidden text-[14px] leading-none transition-colors hover:text-fg sm:inline"
            style={{ color: "rgba(var(--ink),.65)" }}
          >
            {t.nav.privacy}
          </a>
          {/* The two pages the launch adds (backlog #2, #3). */}
          <button
            type="button"
            onClick={() => navigate("/postcards")}
            className="text-[14px] leading-none transition-colors hover:text-fg"
            style={{ color: "rgba(var(--ink-cream),.75)" }}
          >
            {t.nav.postcards}
          </button>
          <button
            type="button"
            onClick={() => navigate("/pricing")}
            className="text-[14px] leading-none transition-colors hover:text-fg"
            style={{ color: "rgba(var(--ink-cream),.75)" }}
          >
            {t.nav.pricing}
          </button>
          <LangToggle />
          {/*
            One door, and it is sign-in (M148).

            This said "Sign in with a code" and led to public code entry,
            which taught the wrong model: a code is not a credential, it is
            how an invited person *claims a seat they were already given*.
            Signing in is the family email and password; the code is entered
            in-app afterwards. The emailed `/join?t=…` link is untouched and
            still lands invitees exactly where it always did.
          */}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="rounded-full px-5 py-2.5 text-[13px] leading-none transition-colors hover:border-fg"
            style={{ border: "1px solid rgba(var(--ink),.3)" }}
          >
            {t.nav.signIn}
          </button>
        </nav>
      </header>

      {/*
       * No `min-h-0` here. That is the kiosk's fixed-viewport idiom — it lets a
       * panel shrink below its content so a screen never scrolls. This page is
       * the opposite: on a phone the hero is taller than the viewport and the
       * page must grow and scroll, not compress and overlap.
       */}
      {/*
       * The hero holds the first screen on a desktop, so the sections below
       * are genuinely below it — reached by scrolling, which is the whole
       * point of the anchors resolving somewhere new. It was `lg:flex-1`,
       * which filled the leftover space of a page that had none to spare
       * once real sections arrived.
       */}
      <div className="flex flex-col items-center gap-12 px-6 py-14 md:px-24 lg:min-h-[calc(100vh-84px)] lg:flex-row lg:gap-20 lg:py-0">
        <div className="flex w-full flex-none flex-col gap-[30px] lg:w-[560px]">
          <p className={EYEBROW}>{t.hero.eyebrow}</p>

          <h1
            className="text-[38px] font-bold leading-[1.12] md:text-[52px]"
            style={{ letterSpacing: "-.015em", textWrap: "balance" }}
          >
            {t.hero.title}
          </h1>

          <p
            className="text-[17px] leading-[1.65] text-fg-muted"
            style={{ textWrap: "pretty" }}
          >
            {t.hero.lead}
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
              {t.hero.request}
            </button>
            {/*
              "I have an invitation" also pointed at public code entry, so
              the landing offered two ways to type a code and no way to sign
              in. An invited person does not arrive here at all — they arrive
              by the link in their email — and anyone who *does* land here
              with an invitation still needs to sign in first. One door.
            */}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-[12px] px-8 py-[17px] text-[15px] leading-none transition-colors hover:border-fg"
              style={{ border: "1px solid rgba(var(--ink),.3)" }}
            >
              Sign in
            </button>
          </div>

          <p className="text-[13px] leading-[1.6]" style={{ color: "rgba(var(--ink),.4)" }}>
            {/*
              It said "no password", which is not true (M69). The family
              credential *is* a password — it opens the chooser, and a PIN
              says which of you is here. What is true, and is the actual
              promise worth making, is that joining costs you a code and a
              PIN rather than a form.
            */}
            {t.hero.invited}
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
            style={{ border: RULE, background: "rgba(var(--ink),.03)" }}
          >
            <span className="px-8 text-center text-[13px] text-fg-faint">
              {t.hero.figure}
            </span>
          </div>
          <figcaption
            className="text-center font-mono text-[12px] leading-[1.5]"
            style={{ color: "rgba(var(--ink),.35)" }}
          >
            {t.hero.caption}
          </figcaption>
        </figure>
      </div>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section
        id="how"
        className="flex-none px-6 py-16 md:px-14 md:py-24"
        style={{ borderTop: RULE }}
      >
        <p className={SECTION_LABEL}>{t.how.label}</p>
        <h2
          className="mt-5 max-w-[720px] text-[30px] font-bold leading-[1.15] md:text-[40px]"
          style={{ letterSpacing: "-.015em", textWrap: "balance" }}
        >
          {t.how.title}
        </h2>
        <p
          className="mt-4 max-w-[620px] text-[16px] leading-[1.65] text-fg-muted"
          style={{ textWrap: "pretty" }}
        >
          {t.how.lead}
        </p>

        <div className="mt-12 grid gap-px overflow-hidden rounded-[18px] md:mt-16 md:grid-cols-3"
          style={{ background: "rgba(var(--ink),.12)", border: RULE }}
        >
          {t.steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="box-border flex flex-col gap-4 px-8 py-9 md:px-9 md:py-11"
                style={{ background: "var(--bg-deep)" }}
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full"
                  style={{ border: RULE, background: "rgba(var(--ink),.03)" }}
                >
                  <Icon
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.6}
                    style={{ color: "var(--accent-soft)" }}
                    aria-hidden
                  />
                </span>

                <div className="flex items-baseline gap-2.5">
                  <span
                    className="font-mono text-[11px] leading-none tracking-[0.16em]"
                    style={{ color: "rgba(var(--ink),.35)" }}
                  >
                    {step.n}
                  </span>
                  <h3 className="text-[21px] font-semibold" style={{ letterSpacing: "-.01em" }}>
                    {step.title}
                  </h3>
                </div>

                <p className="text-[15px] leading-[1.65] text-fg-muted" style={{ textWrap: "pretty" }}>
                  {step.body}
                </p>
                <p
                  className="mt-auto pt-1 text-[13px] leading-[1.6]"
                  style={{ color: "rgba(var(--ink),.4)", textWrap: "pretty" }}
                >
                  {step.aside}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Privacy ──────────────────────────────────────────────────────── */}
      <section
        id="privacy"
        className="flex-none px-6 py-16 md:px-14 md:py-24"
        style={{ borderTop: RULE }}
      >
        <div className="flex flex-col gap-12 lg:flex-row lg:gap-20">
          <div className="lg:w-[420px] lg:flex-none">
            <p className={SECTION_LABEL}>{t.privacy.label}</p>
            <h2
              className="mt-5 text-[30px] font-bold leading-[1.15] md:text-[40px]"
              style={{ letterSpacing: "-.015em", textWrap: "balance" }}
            >
              {t.privacy.title}
            </h2>
            <p
              className="mt-4 text-[16px] leading-[1.65] text-fg-muted"
              style={{ textWrap: "pretty" }}
            >
              {t.privacy.lead}
            </p>
          </div>

          <dl className="flex min-w-0 flex-1 flex-col">
            {t.trust.map((item, i) => (
              <div
                key={item.title}
                className="flex flex-col gap-2 py-6 first:pt-0 last:pb-0"
                style={i > 0 ? { borderTop: RULE } : undefined}
              >
                <dt className="text-[17px] font-medium">{item.title}</dt>
                <dd
                  className="text-[15px] leading-[1.65] text-fg-muted"
                  style={{ textWrap: "pretty" }}
                >
                  {item.body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
