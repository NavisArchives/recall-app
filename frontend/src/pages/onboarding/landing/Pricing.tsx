import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";

import { Wordmark } from "@/components/Wordmark";
import { useLang } from "@/lib/publicLang";

/**
 * Section 10 — Pricing, from the owner's design ("Recall Website.dc.html",
 * Claude Design project 6d67cd0d, 17 Sep 2026).
 *
 * The section makes one argument and the layout carries it: the monthly fee
 * is the same whichever way you start, so €25 a month is said ONCE, at the
 * top, in the biggest type on the page. The two cards below it differ in
 * exactly one number — the one-time setup — and that is the number each card
 * puts in its own large type. The owner's decision, 17 Sep 2026: €25 must not
 * be printed three times.
 *
 * Full height and vertically centred, like the design's other full-screen
 * sections, so the two cards land together rather than arriving one at a time
 * on a scroll.
 */

/*
  Figures and product names, kept out of COPY.

  They are identical in all three languages, and holding them here means a
  price can only be wrong in one place rather than three. "RECALL · DIGITAL"
  and "RECALL DOCK" are product names, so they are not translated either.
*/
const PRICE = {
  month: "€25",
  year: "€275",
  digital: "€75",
  dock: "€490",
} as const;

const PLAN_NAME = {
  digital: "RECALL · DIGITAL",
  dock: "RECALL DOCK",
} as const;

const COPY = {
  fr: {
    eyebrow: "PRIX",
    title: "Commencez avec l’écran que vous avez déjà.",
    lead: "Recall est avant tout un logiciel. Pas de nouvelle télévision, pas de nouvel ordinateur — une seule installation, puis un abonnement mensuel unique, quelle que soit la façon dont vous commencez.",
    perMonth: "par mois",
    fineYear: "OU {year} PAR AN · TVA 21% COMPRISE",
    fineTerms: "RÉSILIABLE CHAQUE MOIS · SUR FACTURE",
    setup: "installation unique",
    cta: "Demander une invitation",
    digital: {
      body: "Utilisez Recall sur la télévision ou l’écran déjà présent dans la pièce, avec des commandes physiques simples.",
      note: "SUR UN ÉCRAN QUE VOUS AVEZ DÉJÀ",
      items: [
        "Nous l’installons avec vous, à distance",
        "Des cartes pour chaque canal",
        "Fonctionne avec la télécommande qu’ils connaissent déjà",
      ],
    },
    dock: {
      body: "L’expérience physique complète : un boîtier média avec un clavier et un lecteur de cartes connecté.",
      note: "LE DOCK INCLUS · VOUS LE GARDEZ",
      items: [
        "Tout ce que comprend Digital",
        "Le dock, le clavier et le lecteur",
        "Livré configuré, prêt à brancher",
      ],
    },
    includesLabel: "L’ABONNEMENT MENSUEL COMPREND",
    includes: ["L’ARCHIVE", "L’ESPACE DE TRAVAIL FAMILIAL", "LES CARTES POSTALES", "QUELQU’UN À QUI ÉCRIRE"],
  },
  nl: {
    eyebrow: "PRIJZEN",
    title: "Begin met het scherm dat u al heeft.",
    lead: "Recall is in de eerste plaats software. Geen nieuwe televisie, geen nieuwe computer — één installatie en daarna één maandelijks bedrag, hoe u ook begint.",
    perMonth: "per maand",
    fineYear: "OF {year} PER JAAR · INCL. 21% BTW",
    fineTerms: "MAANDELIJKS OPZEGBAAR · MET FACTUUR",
    setup: "eenmalige installatie",
    cta: "Vraag een uitnodiging aan",
    digital: {
      body: "Gebruik Recall op de televisie of het scherm dat al in de kamer staat, met eenvoudige fysieke bediening.",
      note: "OP EEN SCHERM DAT U AL HEEFT",
      items: [
        "Wij zetten het samen met u op, op afstand",
        "Kaarten voor elk kanaal",
        "Werkt met de afstandsbediening die ze al kennen",
      ],
    },
    dock: {
      body: "De volledige fysieke ervaring: een mediahub met een toetsenbord en een aangesloten kaartlezer.",
      note: "HET DOCK INBEGREPEN · BLIJFT VAN U",
      items: [
        "Alles uit Digital",
        "Het dock, het toetsenbord en de lezer",
        "Geleverd, ingesteld en klaar om in te pluggen",
      ],
    },
    includesLabel: "HET MAANDBEDRAG OMVAT",
    includes: ["HET ARCHIEF", "DE FAMILIEWERKRUIMTE", "POSTKAARTEN", "IEMAND OM TE MAILEN"],
  },
  en: {
    eyebrow: "PRICING",
    title: "Start with the screen you already have.",
    lead: "Recall is software-first. No new television, no new computer — one setup, then a single monthly fee whichever way you start.",
    perMonth: "a month",
    fineYear: "OR {year} A YEAR · INCL. 21% VAT",
    fineTerms: "CANCEL ANY MONTH · INVOICED",
    setup: "one-time setup",
    cta: "Request an invitation",
    digital: {
      body: "Use Recall on the television or screen already in the room, with simple physical controls.",
      note: "ON A SCREEN YOU ALREADY HAVE",
      items: [
        "We set it up with you, remotely",
        "Cards for every channel",
        "Works with the remote they already know",
      ],
    },
    dock: {
      body: "The complete physical experience: a media hub with a keyboard and a connected card reader.",
      note: "THE DOCK INCLUDED · YOURS TO KEEP",
      items: [
        "Everything in Digital",
        "The dock, the keyboard and the reader",
        "Delivered set up and ready to plug in",
      ],
    },
    includesLabel: "THE MONTHLY FEE INCLUDES",
    includes: ["THE ARCHIVE", "THE FAMILY WORKSPACE", "POSTCARDS", "A PERSON TO EMAIL"],
  },
} as const;

/* ── the two rooms a card can be in ──────────────────────────────────────── */

type Tone = {
  card: CSSProperties;
  name: string;
  body: string;
  rule: string;
  price: string;
  setup: string;
  note: string;
  item: string;
  tick: string;
};

/*
  The card is written out here rather than built from `.s-card`: the design
  gives it a 24px radius against the kit's 20, a padding that clamps, and two
  different grounds. Overriding three of the class's four properties would
  read as a fight with the kit rather than a use of it — so the shell is one
  local object and the two tones say only how they differ.
*/
const CARD_BASE: CSSProperties = {
  borderRadius: 24,
  padding: "clamp(26px,2.6vw,36px)",
  display: "flex",
  flexDirection: "column",
  boxSizing: "border-box",
};

const TONES: Record<"light" | "dark", Tone> = {
  light: {
    card: { border: "1px solid rgba(var(--s-ink), .14)", background: "rgba(255,255,255,.62)" },
    name: "rgba(var(--s-ink), .8)",
    body: "rgba(var(--s-ink), .72)",
    rule: "1px solid rgba(var(--s-ink), .14)",
    price: "inherit",
    setup: "rgba(var(--s-ink), .68)",
    note: "rgba(var(--s-ink), .62)",
    item: "rgba(var(--s-ink), .78)",
    tick: "var(--s-red)",
  },
  dark: {
    card: {
      border: "1px solid rgba(255,255,255,.16)",
      /*
        The design's #14130F is the page's own ink, not the display's black
        (--s-dark, #131110). The dock card is the page turned over, so it
        takes the ink — which is also why it is not `.s-dark`.
      */
      background: "var(--s-ink-hex)",
      color: "var(--s-paper)",
      boxShadow: "0 30px 70px rgba(20,19,15,.3)",
    },
    name: "rgba(242,241,238,.86)",
    body: "rgba(242,241,238,.78)",
    rule: "1px solid rgba(255,255,255,.16)",
    price: "var(--s-paper)",
    setup: "rgba(242,241,238,.74)",
    note: "rgba(242,241,238,.7)",
    item: "rgba(242,241,238,.82)",
    tick: "var(--s-amber)",
  },
};

/**
 * The tick beside an included item.
 *
 * The stroke is set in `style` and not as the `stroke` attribute: var() is
 * not substituted in presentation attributes, so a token written there is
 * dropped and the tick loses its colour.
 */
function Tick({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      style={{
        flex: "none",
        // Optical, not vertical-align: it lines the tick up with the x-height
        // of the first line of the label beside it.
        marginTop: 3,
        fill: "none",
        stroke: color,
        strokeWidth: 2.6,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }}
    >
      <polyline points="4 12.5 9.5 18 20 6.5" />
    </svg>
  );
}

function Plan({
  tone,
  name,
  badge,
  body,
  price,
  setup,
  note,
  items,
  cta,
}: {
  tone: Tone;
  name: string;
  /** The dock card wears the mark; the digital one does not. */
  badge?: ReactNode;
  body: string;
  price: string;
  setup: string;
  note: string;
  items: readonly string[];
  cta: ReactNode;
}) {
  return (
    <div style={{ ...CARD_BASE, ...tone.card }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <h3 style={{ margin: 0, font: "500 11.5px/1 'Roboto Mono', monospace", letterSpacing: ".2em", color: tone.name }}>
          {name}
        </h3>
        {badge}
      </div>

      {/*
        The floor is the design's: it holds the rule below at the same height
        in both cards when one description runs a line shorter than the other.
      */}
      <p style={{ margin: "16px 0 0", font: "400 15px/1.6 Roboto, sans-serif", color: tone.body, minHeight: "3.2em" }}>
        {body}
      </p>

      <div style={{ marginTop: 26, paddingTop: 24, borderTop: tone.rule }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 9, flexWrap: "wrap" }}>
          <span style={{ font: "600 clamp(34px,3.6vw,46px)/1 Archivo, sans-serif", letterSpacing: "-.02em", color: tone.price }}>
            {price}
          </span>
          <span style={{ font: "400 14px/1 Roboto, sans-serif", color: tone.setup }}>{setup}</span>
        </div>
        <div style={{ font: "400 10.5px/1 'Roboto Mono', monospace", letterSpacing: ".14em", color: tone.note, marginTop: 11 }}>
          {note}
        </div>
      </div>

      {/* A real list: three things are included, and a screen reader should
          be told how many before reading them. */}
      <ul style={{ listStyle: "none", margin: "24px 0 0", padding: 0, display: "grid", gap: 11 }}>
        {items.map((item) => (
          <li key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Tick color={tone.tick} />
            <span style={{ font: "400 14px/1.55 Roboto, sans-serif", color: tone.item }}>{item}</span>
          </li>
        ))}
      </ul>

      {/* `margin-top:auto` is what keeps the two buttons on one line across
          the pair however far the lists above them differ in height. */}
      <div style={{ marginTop: "auto", paddingTop: 26 }}>{cta}</div>
    </div>
  );
}

/* ── the section ─────────────────────────────────────────────────────────── */

export function Pricing() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="s-rule"
      style={{ minHeight: "100vh", boxSizing: "border-box", display: "flex", alignItems: "center" }}
    >
      <div
        className="s-wrap"
        style={{ width: "100%", paddingTop: "clamp(56px,7vw,96px)", paddingBottom: "clamp(56px,7vw,96px)" }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 28, flexWrap: "wrap" }}>
          <div style={{ minWidth: 0 }}>
            <div className="s-eyebrow">{t.eyebrow}</div>
            <h2 id="pricing-title" className="s-h2" style={{ maxWidth: "18ch" }}>
              {t.title}
            </h2>
            <p className="s-lead s-lead--16" style={{ maxWidth: "48ch" }}>
              {t.lead}
            </p>
          </div>

          {/*
            The monthly fee, said once for the whole section. It sits beside
            the heading rather than inside either card because it belongs to
            neither: both cards buy the same €25 a month.
          */}
          <div style={{ textAlign: "right" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, justifyContent: "flex-end", marginTop: 14 }}>
              <span style={{ font: "600 clamp(52px,6vw,84px)/0.9 Archivo, sans-serif", letterSpacing: "-.035em", color: "var(--s-red)" }}>
                {PRICE.month}
              </span>
              <span style={{ font: "500 clamp(16px,1.5vw,20px)/1 Roboto, sans-serif", color: "var(--s-red)" }}>
                {t.perMonth}
              </span>
            </div>
            <div style={{ font: "400 10.5px/1.9 'Roboto Mono', monospace", letterSpacing: ".12em", color: "rgba(var(--s-ink), .62)", marginTop: 14 }}>
              {/* The figure is substituted rather than written into each
                  language, so the three tables cannot drift apart on a price. */}
              {t.fineYear.replace("{year}", PRICE.year)}
              <br />
              {t.fineTerms}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            /*
              The design says minmax(310px,1fr). `min(310px,100%)` is the same
              two columns at every width the design was drawn at, and stops the
              single column overflowing on a 320px phone, where 310px plus the
              gutters is wider than the screen.
            */
            gridTemplateColumns: "repeat(auto-fit, minmax(min(310px, 100%), 1fr))",
            gap: "clamp(16px,2vw,24px)",
            marginTop: "clamp(36px,4vw,54px)",
          }}
        >
          <Plan
            tone={TONES.light}
            name={PLAN_NAME.digital}
            body={t.digital.body}
            price={PRICE.digital}
            setup={t.setup}
            note={t.digital.note}
            items={t.digital.items}
            cta={
              <Link
                to="/request"
                className="s-btn s-btn--sm s-btn--line"
                style={{ display: "block", textAlign: "center", borderColor: "rgba(var(--s-ink), .28)" }}
              >
                {t.cta}
              </Link>
            }
          />

          <Plan
            tone={TONES.dark}
            name={PLAN_NAME.dock}
            badge={
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "6px 12px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,.1)",
                  border: "1px solid rgba(255,255,255,.18)",
                  /*
                    The design draws a dot and the letters R-E-C-A-L-L by hand;
                    this is the shared mark instead. Its dot is `--accent`, and
                    on this near-black card the site's red is the one colour
                    that disappears — so the token is restated as the deep
                    amber the design itself uses here, exactly as the dark
                    workspace restates it.
                  */
                  ["--accent" as string]: "var(--s-amber-deep)",
                } as CSSProperties}
              >
                <Wordmark size={10} />
              </span>
            }
            body={t.dock.body}
            price={PRICE.dock}
            setup={t.setup}
            note={t.dock.note}
            items={t.dock.items}
            cta={
              /*
                The filled red button states its own colour inline: `.site
                a:hover` repaints a link the site red, which on this button
                would be red on red. An inline colour cannot be overridden by
                that rule, which is the point.
              */
              <Link
                to="/request"
                className="s-btn s-btn--sm"
                style={{ display: "block", textAlign: "center", background: "var(--s-red)", color: "var(--s-ground)" }}
              >
                {t.cta}
              </Link>
            }
          />
        </div>

        <div
          className="s-rule"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "clamp(18px,3vw,44px)",
            flexWrap: "wrap",
            marginTop: "clamp(28px,3vw,40px)",
            paddingTop: 24,
            font: "400 10.5px/1 'Roboto Mono', monospace",
            letterSpacing: ".14em",
            color: "rgba(var(--s-ink), .66)",
          }}
        >
          <span>{t.includesLabel}</span>
          {t.includes.map((item) => (
            <span key={item} style={{ color: "rgba(var(--s-ink), .8)" }}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
