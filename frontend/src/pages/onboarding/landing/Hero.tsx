import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLang } from "@/lib/publicLang";
import { Wordmark } from "@/components/Wordmark";

/**
 * 01 Hero, and the ground it stands on — "Recall Website.dc.html" (Claude
 * Design project 6d67cd0d, 17 Sep 2026).
 *
 * The rest of the page is the light paper the site is built on. The top of
 * it is not: the nav and the hero share one near-black ground made of a
 * blurred photograph between two gradients, so the page opens inside a
 * memory and then steps out onto paper at "The problem". That is why the
 * ground is a WRAPPER and not part of the hero — the nav has to sit inside
 * the same dark, and it is a separate component.
 *
 * Everything inside the ground is therefore written in light ink. `.site`
 * sets the page's colour to the warm near-black, so the ground restates
 * `color` for its whole subtree; anything that does not say otherwise comes
 * out paper rather than invisible.
 */

const COPY = {
  fr: {
    title: "Un monde numérique encore à leur portée",
    lead: "Recall donne aux personnes touchées par un déclin cognitif un accès simple aux gens, aux souvenirs et aux informations qui comptent — sur un écran à la maison, rassemblés par les personnes qui les connaissent.",
    request: "Demander une invitation",
    how: "Voir comment ça marche",
    mono: ["FAIT POUR UNE SEULE PERSONNE.", "COMPOSÉ PAR CEUX QUI L’AIMENT."],
    channel: "CANAL",
    cardTitle: "NOTRE VOYAGE À BARCELONE",
    typeThis: ["TAPEZ CE", "NUMÉRO"],
    caption: "LA CARTE QU’ELLE TIENT · LE CANAL QU’ELLE OUVRE",
  },
  nl: {
    title: "Een digitale wereld die ze nog kunnen bereiken",
    lead: "Recall geeft mensen met cognitieve achteruitgang eenvoudig toegang tot de mensen, herinneringen en informatie die ertoe doen — op een scherm thuis, samengesteld door wie hen kent.",
    request: "Vraag een uitnodiging aan",
    how: "Bekijk hoe het werkt",
    mono: ["GEMAAKT VOOR ÉÉN PERSOON.", "SAMENGESTELD DOOR WIE VAN HEN HOUDT."],
    channel: "KANAAL",
    cardTitle: "ONZE REIS NAAR BARCELONA",
    typeThis: ["TYP DIT", "NUMMER"],
    caption: "DE KAART DIE ZE VASTHOUDT · HET KANAAL DAT ZE OPENT",
  },
  en: {
    title: "A digital world they can still reach",
    lead: "Recall gives people with cognitive decline simple access to the people, memories and information that matter — on a screen at home, curated by the people who know them.",
    request: "Request an invitation",
    how: "See how it works",
    mono: ["BUILT FOR ONE PERSON.", "CURATED BY THE PEOPLE WHO LOVE THEM."],
    channel: "CHANNEL",
    cardTitle: "OUR TRIP TO BARCELONA",
    typeThis: ["TYPE THIS", "NUMBER"],
    caption: "THE CARD SHE HOLDS · THE CHANNEL IT OPENS",
  },
} as const;

/** The one channel the hero puts on screen. Never translated. */
const CHANNEL = "06";

/**
 * The dark ground behind the nav and the hero.
 *
 * Three layers, in the design's order: a warm amber-to-black wash, the
 * blurred photograph over it, then a second near-black wash over that. The
 * photograph sits in the MIDDLE because the first gradient is what stops
 * the blur reading as a mistake — it gives the blur a colour to be — and
 * the second is what buys the headline its contrast back.
 */
export function HeroGround({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: "relative", overflow: "hidden", background: "var(--s-dark)", color: "var(--s-paper)" }}>
      <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(200,121,65,.32) 0%, rgba(120,86,64,.34) 46%, rgba(19,17,16,.94) 100%)" }} />
        {/*
          Bled 6% past every edge and scaled again, because a 36px blur
          samples nothing outside the element and would otherwise fade to
          transparent along all four sides.
        */}
        <img
          src="/site/geraldine-8.jpg"
          alt=""
          style={{ position: "absolute", inset: "-6%", width: "112%", height: "112%", objectFit: "cover", filter: "blur(36px) saturate(1.06)", transform: "scale(1.08)", display: "block" }}
        />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(196deg, rgba(19,17,16,.55) 0%, rgba(19,17,16,.9) 84%)" }} />
      </div>
      {/* Positioned, so the nav and the hero stack above the layers above. */}
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
}

export function Hero() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section
      id="top"
      className="s-wrap"
      style={{
        position: "relative",
        padding: "64px var(--s-gutter) 90px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
        gap: 56,
        alignItems: "center",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <h1 style={{ margin: 0, font: "600 clamp(38px,4.6vw,62px)/1.08 Archivo, sans-serif", letterSpacing: "-.015em", color: "var(--s-paper)", textWrap: "pretty" }}>
          {t.title}
          <span className="s-dot" />
        </h1>
        <p style={{ margin: "24px 0 0", font: "400 18px/1.65 Roboto, sans-serif", color: "rgba(242,241,238,.78)", maxWidth: "52ch", textWrap: "pretty" }}>
          {t.lead}
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
          {/*
            The design points this at an #invite section. The invitation ask
            is its own page in the product (/request), so it goes there —
            same destination the previous front page used.

            Red on the dark ground is this button's only appearance on the
            site, so it stays inline rather than becoming a shared modifier.
            The inline colour also outranks `.site a:hover`, which would
            otherwise repaint the label red on red.
          */}
          <Link to="/request" className="s-btn" style={{ background: "var(--s-red)", color: "var(--s-ground)" }}>
            {t.request}
          </Link>
          {/* .s-btn--ghost is this button; only the border weight differs
              (.35 against the design's .42), so that one value is restated. */}
          <a href="#how" className="s-btn s-btn--ghost" style={{ borderColor: "rgba(242,241,238,.42)" }}>
            {t.how}
          </a>
        </div>
        <div style={{ marginTop: 26, font: "400 11px/1.7 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(242,241,238,.7)" }}>
          {t.mono[0]}
          <br />
          {t.mono[1]}
        </div>
      </div>

      <div style={{ minWidth: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        {/* The frame the card, the postcard and the caption are all hung
            from. Capped at 430px so the photograph does not grow past the
            headline beside it on a wide screen. */}
        <div style={{ position: "relative", width: "min(100%,430px)" }}>
          <div style={{ position: "relative", aspectRatio: "4 / 5", borderRadius: 18, overflow: "hidden", boxShadow: "0 44px 90px rgba(11,11,12,.55)" }}>
            {/* First screen: no lazy loading. The channel's own label below
                says what this is, so the photograph itself is decorative. */}
            <img src="/site/geraldine-7.jpg" alt="" className="s-img" style={{ position: "absolute", inset: 0 }} />
            <div aria-hidden style={{ position: "absolute", inset: 0, borderRadius: 18, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)" }} />
            <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "46%", background: "linear-gradient(180deg, rgba(11,11,12,0) 0%, rgba(11,11,12,.72) 100%)" }} />
            <div style={{ position: "absolute", left: 24, bottom: 22 }}>
              <div style={{ font: "400 9.5px/1 'Roboto Mono', monospace", letterSpacing: ".26em", color: "rgba(242,241,238,.78)" }}>
                {t.channel} {CHANNEL}
              </div>
              <div style={{ font: "700 21px/1 Roboto, sans-serif", letterSpacing: ".05em", color: "var(--s-paper)", marginTop: 10 }}>
                {t.cardTitle}
              </div>
            </div>
          </div>

          {/*
            The printed card, overhanging the photograph's bottom-left
            corner. The negative offsets and the tilt are the design's: it
            should read as an object lying on top of the picture, not as a
            second panel in a layout. The ground clips whatever pokes past
            the gutter on a narrow screen.
          */}
          <div
            style={{
              position: "absolute",
              left: -30,
              bottom: -26,
              width: 152,
              height: 100,
              borderRadius: 10,
              background: "var(--s-cream)",
              color: "var(--s-ink-hex)",
              transform: "rotate(-6deg)",
              boxShadow: "0 26px 54px rgba(11,11,12,.55)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "13px 15px",
              boxSizing: "border-box",
            }}
          >
            <Wordmark size={12} />
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
              <span style={{ font: "400 7.5px/1.7 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(20,19,15,.62)" }}>
                {t.typeThis[0]}
                <br />
                {t.typeThis[1]}
              </span>
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 5 }}>
                <span style={{ font: "700 34px/1 Archivo, sans-serif", letterSpacing: "-.01em" }}>{CHANNEL}</span>
                <span aria-hidden style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--s-red)" }} />
              </span>
            </div>
          </div>

          <div style={{ position: "absolute", right: 0, bottom: -42, font: "400 9.5px/1 'Roboto Mono', monospace", letterSpacing: ".18em", color: "rgba(242,241,238,.6)" }}>
            {t.caption}
          </div>
        </div>
      </div>
    </section>
  );
}
