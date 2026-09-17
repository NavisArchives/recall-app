import { Link } from "react-router-dom";

import { Wordmark } from "@/components/Wordmark";
import { useLang } from "@/lib/publicLang";
import { SELLER, sellerRegion } from "@/lib/seller";

/**
 * 12 Final CTA, and the page's footer — "Recall Website.dc.html" (Claude
 * Design project 6d67cd0d, 17 Sep 2026).
 *
 * The page opened inside a memory — the hero's blurred photograph under two
 * washes — walked out onto paper, and closes back in the same dark. That is
 * why this section carries its own ground rather than the flat `.s-dark`
 * panel sections 05 and 06 use: it is the bookend to the hero, not another
 * dark card.
 *
 * It is NOT `HeroGround` from Hero.tsx. The design gives the closing ground a
 * different photograph (Geraldine_7, not _8), a shorter blur and steeper
 * washes, so sharing one component would mean three props for the three
 * things that differ and nothing shared but the stacking order.
 *
 * The footer sits INSIDE this ground but OUTSIDE the section element. A
 * `<footer>` nested in a `<section>` belongs to that section and stops being
 * the page's contentinfo landmark; nested in plain divs it still is one.
 */

const COPY = {
  fr: {
    title: "Remettez leur monde numérique à leur portée.",
    lead: "Recall donne aux personnes touchées par un déclin cognitif une façon plus simple de rester en lien avec les gens, les souvenirs et les informations qui comptent.",
    cta: "Demander une invitation",
    how: "Comment ça marche",
    mono: "PERSONNE N’EST LAISSÉ DE CÔTÉ.",
    footerNav: "Liens du site",
    links: { how: "Comment ça marche", postcards: "Cartes postales", pricing: "Prix" },
    legal: { privacy: "Politique de confidentialité", terms: "Conditions", help: "Aide" },
    runBy: "géré par",
    from: "depuis",
  },
  nl: {
    title: "Breng hun digitale wereld weer binnen bereik.",
    lead: "Recall geeft mensen met cognitieve achteruitgang een eenvoudiger manier om in contact te blijven met de mensen, herinneringen en informatie die ertoe doen.",
    cta: "Vraag een uitnodiging aan",
    how: "Zo werkt het",
    mono: "NIEMAND BLIJFT ACHTER.",
    footerNav: "Sitelinks",
    links: { how: "Zo werkt het", postcards: "Postkaarten", pricing: "Prijzen" },
    legal: { privacy: "Privacybeleid", terms: "Voorwaarden", help: "Hulp" },
    runBy: "gerund door",
    from: "vanuit",
  },
  en: {
    title: "Bring their digital world back within reach.",
    lead: "Recall gives people with cognitive decline a simpler way to stay connected to the people, memories and information that matter.",
    cta: "Request an invitation",
    how: "How it works",
    mono: "NOBODY LEFT BEHIND.",
    footerNav: "Site links",
    links: { how: "How it works", postcards: "Postcards", pricing: "Pricing" },
    legal: { privacy: "Privacy policy", terms: "Terms", help: "Help" },
    runBy: "run by",
    from: "from",
  },
} as const;

/**
 * The year and the languages on offer, in every language. The design writes
 * "EN / NL"; the site speaks three since 17 Sep 2026, and the list is codes,
 * so it is the same string whichever one you are reading in.
 */
const COPYRIGHT = "© RECALL 2026 · FR / NL / EN";

/** The design's footer link: one size, one weight, colour inherited (see below). */
const FOOT_LINK = { font: "400 12.5px/1 Roboto, sans-serif" } as const;

export function FinalCta() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <div className="s-dark" style={{ position: "relative", overflow: "hidden" }}>
      {/*
        Three layers, in the hero's order: a warm wash, the blurred
        photograph, then a near-black wash. The photograph is in the middle
        because the first gradient gives the blur a colour to be, and the
        second buys the headline its contrast back.
      */}
      <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(200,121,65,.3) 0%, rgba(120,86,64,.34) 46%, rgba(19,17,16,.94) 100%)" }} />
        {/* Bled 6% past every edge and scaled again: a 34px blur samples
            nothing outside the element and would fade to transparent along
            all four sides. */}
        <img
          src="/site/geraldine-7.jpg"
          alt=""
          loading="lazy"
          style={{ position: "absolute", inset: "-6%", width: "112%", height: "112%", objectFit: "cover", filter: "blur(34px) saturate(1.06)", transform: "scale(1.08)", display: "block" }}
        />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(186deg, rgba(19,17,16,.6) 0%, rgba(19,17,16,.92) 80%)" }} />
      </div>

      {/* Positioned, so everything below stacks above those three layers. */}
      <div className="s-wrap" style={{ position: "relative", paddingTop: 100, paddingBottom: 56 }}>
        <section style={{ textAlign: "center" }}>
          <h2 style={{ margin: "0 auto", font: "600 clamp(30px,3.6vw,50px)/1.15 Archivo, sans-serif", letterSpacing: "-.01em", color: "var(--s-paper)", maxWidth: "20ch", textWrap: "pretty" }}>
            {t.title}
          </h2>
          <p style={{ margin: "20px auto 0", font: "400 16px/1.65 Roboto, sans-serif", color: "rgba(242,241,238,.72)", maxWidth: "50ch", textWrap: "pretty" }}>
            {t.lead}
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 32, flexWrap: "wrap" }}>
            {/*
              The design points this at an #invite section. The ask is its own
              page in the product, so it goes to /request — the same
              destination the hero's button uses.

              The red is inline rather than a kit modifier because it appears
              exactly twice on the site, and an inline colour also outranks
              `.site a:hover`, which would otherwise repaint the label red on
              red.
            */}
            <Link to="/request" className="s-btn" style={{ background: "var(--s-red)", color: "var(--s-ground)" }}>
              {t.cta}
            </Link>
            <a href="#how" className="s-btn s-btn--ghost">
              {t.how}
            </a>
          </div>

          <div style={{ marginTop: 40, font: "400 11px/1 'Roboto Mono', monospace", letterSpacing: ".3em", color: "rgba(242,241,238,.72)" }}>
            {t.mono}
          </div>
        </section>

        <footer style={{ marginTop: 72, paddingTop: 26, borderTop: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20, flexWrap: "wrap", textAlign: "left" }}>
          {/* The shared mark: the word takes the panel's paper, the dot takes
              --accent, which inside `.site` is the red the design draws. */}
          <Wordmark size={15} />

          {/*
            The colour lives on this span, not on each link.

            An inline `color` on an anchor cannot be overridden by a `:hover`
            rule, and the one rule that would reach them — `.site a:hover` —
            turns a link the site red, which against this near-black is a
            change nobody can see. With the colour inherited from here,
            `.s-dark a:hover` wins instead and the links lift to amber, the
            same hover the other dark panels use.
          */}
          <nav aria-label={t.footerNav} style={{ display: "flex", gap: 22, flexWrap: "wrap", color: "rgba(242,241,238,.72)" }}>
            <a href="#how" style={FOOT_LINK}>{t.links.how}</a>
            <a href="#postcards" style={FOOT_LINK}>{t.links.postcards}</a>
            <a href="#pricing" style={FOOT_LINK}>{t.links.pricing}</a>
            {/* The pages every public page owes a stranger: GDPR Art. 13 and
                WER XII.6. They are routes, so they are router links. */}
            <Link to="/privacy" style={FOOT_LINK}>{t.legal.privacy}</Link>
            <Link to="/terms" style={FOOT_LINK}>{t.legal.terms}</Link>
            <Link to="/help" style={FOOT_LINK}>{t.legal.help}</Link>
          </nav>

          {/*
            Who is selling, where from, and how to reach him — WER XII.6 wants
            all three within reach of the page where a family decides to buy.
            The words come from lib/seller.ts so that /terms and /privacy
            cannot drift away from the footer, and the design's capitals are a
            text-transform rather than shouted strings: the mailto and the
            stored name stay as written.
          */}
          <span style={{ font: "400 11px/1.9 'Roboto Mono', monospace", color: "rgba(242,241,238,.72)", textAlign: "right", textTransform: "uppercase" }}>
            {COPYRIGHT}
            <br />
            {SELLER.tradeName} · {t.runBy} {SELLER.operator} {t.from} {sellerRegion(lang)}
            <br />
            <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a>
          </span>
        </footer>
      </div>
    </div>
  );
}
