import { useNavigate } from "react-router-dom";

import { Wordmark } from "@/components/Wordmark";
import { LangToggle } from "@/components/login/LangToggle";
import { useLang } from "@/lib/publicLang";

/**
 * The landing page's nav bar (design "Recall Website.dc.html", Nav).
 *
 * It rides on the hero's dark ground — a near-black panel with a blurred
 * photograph and two gradients over it — so every link in here is drawn in
 * paper, not in the page's ink. That is the only reason this bar's colours
 * are stated at all instead of inherited.
 *
 * The bar is the page's own and scrolls away with the hero, as the design
 * draws it: no fixed lid over a page this short.
 *
 * The two repeated drawings — the link and the pill — live in site.css as
 * `.s-nav-link` and `.s-btn--nav`, not inline. An inline colour cannot be
 * overridden by a `:hover` rule, and `.site a:hover` turns a link the site
 * red, which against near-black is a change nobody can see.
 */

const COPY = {
  fr: {
    navLabel: "Navigation principale",
    tagline: "Une archive vivante",
    how: "Comment ça marche",
    postcards: "Cartes postales",
    pricing: "Prix",
    signIn: "Se connecter",
  },
  nl: {
    navLabel: "Hoofdnavigatie",
    tagline: "Een levend archief",
    how: "Zo werkt het",
    postcards: "Postkaarten",
    pricing: "Prijzen",
    /* "Inloggen", not "Aanmelden". Aanmelden also reads as "sign up", and on
       an invitation-only product that is the wrong promise on the one button
       a family presses to get back in. HelpPage already says Inloggen. */
    signIn: "Inloggen",
  },
  en: {
    navLabel: "Main navigation",
    tagline: "A living archive",
    how: "How it works",
    postcards: "Postcards",
    pricing: "Pricing",
    signIn: "Sign in",
  },
} as const;

export function SiteNav() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    /*
      The bar is a full-width band with the 1220px row inside it, rather than
      the row being the band. The switch stands in the PAGE's corner, and the
      page is wider than the column — pinned to the column it sat 176px short
      of the edge on a 1440 screen, which is not a corner.
    */
    <div style={{ position: "relative" }}>
    <nav
      aria-label={t.navLabel}
      className="s-wrap"
      style={{
        /*
          The hero ground stacks two absolutely-positioned overlays over its
          photograph. Without a position of its own the bar would be painted
          under them and come out a shade of fog.
        */
        position: "relative",
        /*
          Extra room on the right for the switch standing outside this row.
          Without it the Sign in button runs under the switch as soon as the
          window narrows to about the column's own width.
        */
        padding: "26px calc(var(--s-gutter) + 62px) 26px var(--s-gutter)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
      }}
    >
      {/*
        The lockup: the shared wordmark with the tagline set beside it. The
        design draws RECALL in Archivo 600 tracked +.06em; the shipped mark is
        Roboto 700 tracked -.025em with the dot on the baseline (components/
        Wordmark), and one mark everywhere beats one page's redrawing of it.
      */}
      <a href="#top" style={{ display: "inline-flex", alignItems: "baseline", gap: 10 }}>
        <Wordmark size={18} style={{ color: "var(--s-paper)" }} />
        <span style={{ font: "italic 300 12px/1 Roboto, sans-serif", color: "rgba(242,241,238,.72)" }}>
          {t.tagline}
        </span>
      </a>

      <div style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap" }}>
        <a href="#how" className="s-nav-link">{t.how}</a>
        <a href="#postcards" className="s-nav-link">{t.postcards}</a>
        <a href="#pricing" className="s-nav-link">{t.pricing}</a>

        {/*
          Sign in is a real button because it goes to a route, not to an
          anchor on this page. It is the kit's ghost pill at the nav's size —
          the design's 10px/20px, which is smaller than any size the kit had.
        */}
        <button type="button" className="s-btn s-btn--ghost s-btn--nav" onClick={() => navigate("/login")}>
          {t.signIn}
        </button>
      </div>

      {/*
        The language switch stands in the corner, not in the row (owner,
        17 Sep 2026: "move this to the extreme right corner and make it
        vertical").

        Absolute against the nav rather than fixed to the viewport, and that
        is deliberate: this page runs from a near-black hero into warm paper,
        so a switch pinned to the window would carry its dark treatment down
        over the light half. Held to the nav, it stays on the ground it was
        drawn for.

        It sits outside the flex row, so the nav's wrapping at narrow widths
        no longer has to find room for it.
      */}
    </nav>

      {/*
        The language switch stands in the corner, not in the row (owner,
        17 Sep 2026: "move this to the extreme right corner and make it
        vertical").

        Absolute against the band rather than fixed to the viewport, and that
        is deliberate: this page runs from a near-black hero into warm paper,
        so a switch pinned to the window would carry its dark treatment down
        over the light half. Held here, it stays on the ground it was drawn
        for.
      */}
      <div className="absolute" /* The capsule is 54 wide inside a 40 slot, so it reaches 7px further
            right than this value suggests — at 12px that left a 4px gutter on a
            phone, against the 16px the rest of the layout keeps. */
        style={{ top: 22, right: "clamp(23px, 1.6vw, 31px)" }}>
        {/* A dropdown is a column by nature now, so the orientation prop is gone. */}
        {/* One drawing on both grounds now — a white capsule with grey
            circles — so there is no tone to pass and none to forget. */}
        <LangToggle />
      </div>
    </div>
  );
}
