import type { CSSProperties } from "react";
import { Link } from "react-router-dom";

import { useLang } from "@/lib/publicLang";

/**
 * Section 08 — "Postcards", from "Recall Website.dc.html" (Claude Design
 * project 6d67cd0d).
 *
 * The one section where the product leaves the screen: a family picks a
 * channel and a photograph, we print a card and post it, and the number on
 * the back opens that same channel again. So the section is half prose and
 * half a PICTURE of the printed card — two cards laid over each other on a
 * blurred, near-black ground.
 *
 * The card is a drawing, never live data. Nothing in it is pressable, and the
 * pair is announced as a single image (see `role="img"` below), because read
 * element by element it is a jumble of a stamp, a channel number and a
 * signature with no reading order. The three steps beside it carry the
 * meaning in prose.
 */

const IMG = {
  /* The design's ground and its front card are the same photograph — the one
     Sicily picture, blurred past recognition behind and sharp in the card. */
  sicily: "/site/sicily.jpg",
} as const;

/* A figure, so it is the same in all three languages — and the same channel
   number the workspace mock (05) gives the Sicily pictures. */
const CHANNEL = "02";

/* Layout, not language: the steps are numbered the same in every language. */
const STEP_NUMBERS = ["01", "02", "03"] as const;

const PAPER = "#f2f1ee";
const PAPER_SOFT = "rgba(242,241,238,.78)";
const PAPER_QUIET = "rgba(242,241,238,.74)";

/*
  The stamp's perforated edge: one dot pattern repeated along each of the four
  sides, sitting 3px outside the stamp so the dots bite into its border.
*/
const PERF = "radial-gradient(circle 2.2px at center, var(--s-cream) 2px, transparent 2.3px)";
const PERF_EDGES: CSSProperties[] = [
  { left: 0, right: 0, top: -3, height: 6, backgroundRepeat: "repeat-x", backgroundPosition: "1.5px 0" },
  { left: 0, right: 0, bottom: -3, height: 6, backgroundRepeat: "repeat-x", backgroundPosition: "1.5px 0" },
  { top: 0, bottom: 0, left: -3, width: 6, backgroundRepeat: "repeat-y", backgroundPosition: "0 1.5px" },
  { top: 0, bottom: 0, right: -3, width: 6, backgroundRepeat: "repeat-y", backgroundPosition: "0 1.5px" },
];

const COPY = {
  fr: {
    eyebrow: "CARTES POSTALES",
    title: "Certains souvenirs devraient quitter l’écran.",
    lead:
      "Une famille choisit un canal et une photographie. Nous imprimons la carte et nous la postons. À son arrivée, le numéro au dos ouvre ce même canal sur son écran.",
    steps: [
      { name: "Choisissez un canal", body: "Son numéro, son titre et sa description suivent." },
      { name: "Choisissez une photographie", body: "Parmi celles qui sont déjà dans ce canal." },
      { name: "Nous l’imprimons et la postons", body: "Chez elle en trois ou quatre jours." },
    ],
    cta: "Voir comment fonctionne la carte postale",
    mockLabel:
      "Une image d’une carte postale Recall imprimée : une photographie du canal Vacances en Sicile, un court message d’Angela, et le numéro 02 à taper.",
    photoLabel: "VACANCES EN SICILE",
    cardFrom: "CARTE D’ANGELA",
    cardTitle: "Vacances en Sicile",
    cardBody:
      "Les endroits où vous avez voyagé et les souvenirs de ces voyages — tout au même endroit, qui vous attend.",
    signature: "De la part d’Angela",
    forWhom: "POUR CHRISTINE",
    toOpen: "POUR OUVRIR, TAPEZ",
  },
  nl: {
    eyebrow: "POSTKAARTEN",
    title: "Sommige herinneringen mogen het scherm verlaten.",
    lead:
      "Een familie kiest een kanaal en een foto. Wij drukken de kaart en posten ze. Wanneer ze aankomt, opent het nummer op de achterkant datzelfde kanaal op haar scherm.",
    steps: [
      { name: "Kies een kanaal", body: "Het nummer, de titel en de beschrijving gaan mee." },
      { name: "Kies een foto", body: "Uit de foto’s die al in dat kanaal staan." },
      { name: "Wij drukken en posten ze", body: "Binnen drie of vier dagen bij haar." },
    ],
    cta: "Bekijk hoe de postkaart werkt",
    mockLabel:
      "Een afbeelding van een gedrukte Recall-postkaart: een foto uit het kanaal Vakanties in Sicilië, een kort bericht van Angela, en het nummer 02 om te typen.",
    photoLabel: "VAKANTIES IN SICILIË",
    cardFrom: "KAART VAN ANGELA",
    cardTitle: "Vakanties in Sicilië",
    cardBody:
      "De plaatsen waar je hebt gereisd en de herinneringen aan die reizen — allemaal op één plek, die op je wachten.",
    signature: "Van Angela",
    forWhom: "VOOR CHRISTINE",
    toOpen: "OM TE OPENEN, TYP",
  },
  en: {
    eyebrow: "POSTCARDS",
    title: "Some memories should leave the screen.",
    lead:
      "A family picks a channel and a photograph. We print the card and post it. When it arrives, the number on the back opens that same channel on her screen.",
    steps: [
      { name: "Choose a channel", body: "Its number, title and description come along." },
      { name: "Choose a photograph", body: "From the ones already in that channel." },
      { name: "We print and post it", body: "With her in three or four days." },
    ],
    cta: "See how postcards work",
    mockLabel:
      "A picture of a printed Recall postcard: a photograph from the Holidays in Sicily channel, a short message from Angela, and the number 02 to type.",
    photoLabel: "HOLIDAYS IN SICILY",
    cardFrom: "CARD FROM ANGELA",
    cardTitle: "Holidays in Sicily",
    cardBody:
      "Places you have travelled and the memories from those trips — all in one place, waiting for you.",
    signature: "From Angela",
    forWhom: "FOR CHRISTINE",
    toOpen: "TO OPEN, TYPE",
  },
} as const;

/**
 * The stamp in the corner of the written card: a red rectangle with a
 * perforated edge and the Recall R. Pure decoration — it sits inside the
 * card's `role="img"`, so it is never announced.
 */
function Stamp() {
  return (
    <div
      style={{
        position: "relative",
        width: 60,
        height: 72,
        background: "var(--s-red-deep)",
        transform: "rotate(-5deg)",
        flex: "none",
        boxShadow: "0 3px 9px rgba(0,0,0,.18)",
      }}
    >
      {PERF_EDGES.map((edge, i) => (
        <span key={i} style={{ position: "absolute", backgroundImage: PERF, backgroundSize: "6px 6px", ...edge }} />
      ))}
      <span
        style={{
          position: "absolute",
          inset: 4,
          border: "1px solid rgba(239,232,214,.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ font: "italic 600 30px/1 'Cormorant Garamond', serif", color: "var(--s-cream)" }}>R</span>
      </span>
    </div>
  );
}

export function Postcards() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section
      id="postcards"
      className="s-dark"
      style={{
        position: "relative",
        overflow: "hidden",
        /* The design's full-height panel. min-height, not height: on a phone
           the two columns stack and the section grows past the viewport
           rather than clipping itself. */
        minHeight: "100vh",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        background: "var(--s-dark)",
      }}
    >
      {/*
        The ground: the same Sicily photograph blurred past recognition, warmed
        by an amber wash and pushed back down to near-black. Section 05 uses
        the same construction with a different picture.
      */}
      <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {/* Under the photo, so it is what shows if the photo has not loaded. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(118deg, rgba(200,121,65,.3) 0%, rgba(120,86,64,.34) 46%, rgba(19,17,16,.94) 100%)",
          }}
        />
        {/* Oversized and inset past the edges: a 38px blur samples nothing at
            the border otherwise, and the section would have a pale frame. */}
        <img
          src={IMG.sicily}
          alt=""
          loading="lazy"
          style={{
            position: "absolute",
            inset: "-6%",
            width: "112%",
            height: "112%",
            objectFit: "cover",
            filter: "blur(38px) saturate(1.06)",
            transform: "scale(1.08)",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(196deg, rgba(19,17,16,.6) 0%, rgba(19,17,16,.9) 84%)",
          }}
        />
      </div>

      <div
        className="s-wrap"
        style={{
          position: "relative",
          width: "100%",
          paddingTop: "clamp(56px,7vw,96px)",
          paddingBottom: "clamp(56px,7vw,96px)",
          display: "grid",
          /*
            The design asks for 320px columns. The card pair needs more than
            that: the widths are percentages of the column but the type inside
            is not, and the stamp alone is 60px, so at 320px the written card
            grows tall enough to swallow the photograph under it. 460px is the
            narrowest column where the overlap still reads; below it the
            section goes to one column, which is wider again.

            min(460px,100%) rather than a bare 460px: auto-fit would otherwise
            lay a 460px track in a 335px phone and push the page sideways.
          */
          gridTemplateColumns: "repeat(auto-fit,minmax(min(460px,100%),1fr))",
          gap: "clamp(36px,4vw,64px)",
          alignItems: "center",
        }}
      >
        <div style={{ minWidth: 0 }}>
          {/* .s-eyebrow is the red dot's red, which has too little contrast on
              near-black. On the dark panels the design switches it to amber. */}
          <div className="s-eyebrow" style={{ color: "var(--s-amber)" }}>
            {t.eyebrow}
          </div>

          {/* The kit's h2 is the design's, bar two values this section tightens:
              1.12 line-height and -.02em tracking. The colour has to be said
              again or the heading renders near-black on near-black. */}
          <h2
            className="s-h2"
            style={{ lineHeight: 1.12, letterSpacing: "-.02em", color: PAPER, maxWidth: "16ch" }}
          >
            {t.title}
          </h2>

          <p
            className="s-lead s-lead--16"
            style={{ marginTop: 22, lineHeight: 1.7, color: PAPER_SOFT, maxWidth: "46ch" }}
          >
            {t.lead}
          </p>

          {/*
            An ordered list, because these three are a sequence and not three
            parallel points. The 01/02/03 are the design's drawing of that
            order, so they are aria-hidden: the list element already says it,
            and "zero one" read before every step is noise.
          */}
          <ol
            style={{
              listStyle: "none",
              margin: "30px 0 0",
              padding: 0,
              display: "grid",
              gap: 14,
              maxWidth: "44ch",
            }}
          >
            {t.steps.map((step, i) => (
              <li key={step.name} style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
                <span
                  aria-hidden
                  style={{
                    font: "500 10.5px/1 'Roboto Mono', monospace",
                    letterSpacing: ".14em",
                    color: "var(--s-amber)",
                    flex: "none",
                  }}
                >
                  {STEP_NUMBERS[i]}
                </span>
                <span>
                  <span style={{ display: "block", font: "500 15px/1.3 Roboto, sans-serif", color: PAPER }}>
                    {step.name}
                  </span>
                  <span
                    style={{
                      display: "block",
                      font: "400 13.5px/1.5 Roboto, sans-serif",
                      color: PAPER_QUIET,
                      marginTop: 4,
                    }}
                  >
                    {step.body}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          {/*
            The design points this link at #postcards — itself — because the
            explainer is a page, not a section, and the canvas had nowhere to
            send it. It goes to /postcards, which is that page.

            The row is left-aligned. The design right-aligns it, but that was
            drawn inside a fixed 520px frame beside a second button that has
            since been deleted; on a full-width column it would leave the one
            button stranded at the far right, away from the text it follows.

            Red on the dark ground is this button's only appearance here, so it
            stays inline rather than becoming a shared modifier. The inline
            colour also outranks `.s-dark a:hover`, which would repaint the
            label amber on red.

            .s-btn--sm is the design's pill bar 2px of side padding (26 against
            24). The kit's size wins, so every pill on the page is one object.
          */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginTop: 32 }}>
            <Link
              to="/postcards"
              className="s-btn s-btn--sm"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                background: "var(--s-red)",
                color: "var(--s-ground)",
              }}
            >
              {t.cta}
              <svg width="18" height="9" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                <path d="M0 5h20M16 1l4 4-4 4" />
              </svg>
            </Link>
          </div>
        </div>

        {/*
          The printed card, drawn twice: the photograph side tucked under, the
          written side laid across it. Position, width and tilt live in
          site.css (.s-postcards) because a media query has to undo them on a
          phone, and a media query cannot override an inline style.
        */}
        <div className="s-postcards" role="img" aria-label={t.mockLabel}>
          <div
            className="s-postcard s-postcard--photo"
            style={{
              borderRadius: 6,
              overflow: "hidden",
              background: "var(--s-cream)",
              boxShadow: "0 26px 60px rgba(20,19,15,.26)",
              padding: 14,
            }}
          >
            <div style={{ height: "clamp(150px,16vw,210px)", overflow: "hidden" }}>
              <img src={IMG.sicily} alt="" loading="lazy" className="s-img" />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 12,
                paddingTop: 12,
              }}
            >
              <span
                style={{
                  font: "400 10px/1 'Roboto Mono', monospace",
                  letterSpacing: ".2em",
                  color: "rgba(var(--s-ink),.72)",
                }}
              >
                {t.photoLabel}
              </span>
              <span
                style={{
                  font: "700 26px/1 Archivo, sans-serif",
                  letterSpacing: "-.01em",
                  color: "var(--s-ink-hex)",
                }}
              >
                {CHANNEL}
              </span>
            </div>
          </div>

          <div
            className="s-postcard s-postcard--note"
            style={{
              borderRadius: 6,
              background: "var(--s-cream)",
              boxShadow: "0 30px 70px rgba(20,19,15,.3)",
              padding: "20px 22px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
              <div style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "5px 12px",
                    borderRadius: 999,
                    background: "var(--s-red-deep)",
                    font: "400 7.5px/1 'Roboto Mono', monospace",
                    letterSpacing: ".22em",
                    color: "var(--s-cream)",
                  }}
                >
                  {t.cardFrom}
                </span>
                {/* The italic goes inside the font shorthand, not beside it: a
                    later `font:` would reset a separately-declared style. */}
                <div
                  style={{
                    font: "italic 600 clamp(22px,2.3vw,30px)/1.1 'Cormorant Garamond', serif",
                    color: "var(--s-red)",
                    marginTop: 14,
                  }}
                >
                  {t.cardTitle}
                </div>
                <div
                  style={{
                    font: "400 12px/1.6 Roboto, sans-serif",
                    color: "rgba(var(--s-ink),.68)",
                    marginTop: 10,
                    maxWidth: "30ch",
                  }}
                >
                  {t.cardBody}
                </div>
              </div>
              <Stamp />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 16,
                marginTop: 22,
              }}
            >
              <div
                style={{
                  font: "italic 500 16px/1.3 'Cormorant Garamond', serif",
                  color: "rgba(var(--s-ink),.82)",
                }}
              >
                {t.signature}
                <span
                  style={{
                    display: "block",
                    font: "400 8px/1 'Roboto Mono', monospace",
                    letterSpacing: ".22em",
                    color: "rgba(var(--s-ink),.6)",
                    marginTop: 6,
                  }}
                >
                  {t.forWhom}
                </span>
              </div>

              <div style={{ textAlign: "right" }}>
                <span
                  style={{
                    display: "block",
                    font: "400 8px/1 'Roboto Mono', monospace",
                    letterSpacing: ".2em",
                    color: "rgba(var(--s-ink),.6)",
                  }}
                >
                  {t.toOpen}
                </span>
                <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6, marginTop: 7 }}>
                  <span
                    style={{
                      font: "700 clamp(30px,3vw,42px)/1 Archivo, sans-serif",
                      letterSpacing: "-.01em",
                      color: "var(--s-ink-hex)",
                    }}
                  >
                    {CHANNEL}
                  </span>
                  {/* The red dot of the wordmark, printed on the card. */}
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--s-red)" }} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
