import { Fragment, type CSSProperties } from "react";

import { useLang } from "@/lib/publicLang";
import "../site.css";

/**
 * 02 — The problem.
 *
 * Built from the owner's design ("Recall Website.dc.html", Claude Design
 * project 6d67cd0d, 17 Sep 2026), section "02 The problem".
 *
 * The middle of the section is a composed picture, not a random scatter: a
 * field of photo prints, note cards and voice notes drifting away from the
 * eye, over thin lines that all converge on one horizontal rule. Every
 * position, rotation and opacity below is the design's own. They fade as they
 * fall, which is the whole argument — the further from the front of your mind
 * a thing is, the fainter the route back to it.
 */

const COPY = {
  fr: {
    eyebrow: "LE PROBLÈME",
    heading: "Notre monde numérique est éparpillé et difficile à parcourir.",
    lead: "Rien n’a été perdu. Tout est simplement réparti entre des téléphones, des ordinateurs, des comptes et des tiroirs — et chaque chemin pour y revenir vous demande de vous souvenir de l’endroit où vous l’avez rangé.",
    reach: "POUR RETROUVER LA MOINDRE CHOSE",
    // The narrow no-break space before a French question mark is deliberate,
    // and written as an escape so it cannot be mistaken for a plain space.
    questions: [
      "QU’EST-CE QUE JE VEUX ?",
      "OÙ EST-CE ?",
      "QUEL APPAREIL ?",
      "QUELLE APPLICATION ?",
      "COMMENT Y ARRIVER ?",
    ],
  },
  nl: {
    eyebrow: "HET PROBLEEM",
    heading: "Onze digitale wereld ligt verspreid en is moeilijk te doorzoeken.",
    lead: "Er is niets verloren. Het staat gewoon verspreid over telefoons, laptops, accounts en laden — en elke weg terug vraagt u om te onthouden waar u het hebt opgeborgen.",
    reach: "OM ER IETS VAN TERUG TE VINDEN",
    questions: [
      "WAT WIL IK?",
      "WAAR STAAT HET?",
      "WELK TOESTEL?",
      "WELKE APP?",
      "HOE GERAAK IK ERBIJ?",
    ],
  },
  en: {
    eyebrow: "THE PROBLEM",
    heading: "Our digital world is scattered and hard to navigate.",
    lead: "Nothing has been lost. It is simply spread across phones, laptops, accounts and drawers — and every route back to it asks you to remember where you put it.",
    reach: "TO REACH ANY OF IT",
    questions: [
      "WHAT DO I WANT?",
      "WHERE IS IT?",
      "WHICH DEVICE?",
      "WHICH APP?",
      "HOW DO I GET THERE?",
    ],
  },
} as const;

/* ── the field ──────────────────────────────────────────────────────────── */

type Place = { left: string; top: string; rotate: number; opacity: number };

type Scrap =
  | (Place & { kind: "photo"; src: string; w: number; h: number })
  | (Place & { kind: "note"; w: number; h: number })
  | (Place & { kind: "voice"; w: number });

/**
 * The scatter, in the design's order — front row first, then the middle band,
 * then the two that have nearly gone. Two photographs appear twice at
 * different sizes and opacities; that is the design's doing, and it reads as
 * the same picture filed in two places, which is the point of the section.
 */
const SCRAPS: Scrap[] = [
  { kind: "photo", src: "/site/geraldine-8.jpg", w: 104, h: 75, left: "2%", top: "6%", rotate: -6, opacity: 1 },
  { kind: "note", w: 64, h: 70, left: "17%", top: "0%", rotate: 4, opacity: 0.96 },
  { kind: "photo", src: "/site/christine-window.jpg", w: 92, h: 66, left: "31%", top: "11%", rotate: 5, opacity: 0.97 },
  { kind: "voice", w: 120, left: "52%", top: "2%", rotate: -4, opacity: 0.94 },
  { kind: "photo", src: "/site/geraldine-11.jpg", w: 96, h: 69, left: "70%", top: "9%", rotate: 6, opacity: 0.92 },
  { kind: "voice", w: 112, left: "0%", top: "44%", rotate: 5, opacity: 0.88 },
  { kind: "photo", src: "/site/geraldine-7.jpg", w: 88, h: 63, left: "20%", top: "48%", rotate: -5, opacity: 0.9 },
  { kind: "note", w: 58, h: 64, left: "44%", top: "43%", rotate: 7, opacity: 0.86 },
  { kind: "photo", src: "/site/geraldine-11.jpg", w: 92, h: 66, left: "58%", top: "47%", rotate: -3, opacity: 0.8 },
  { kind: "note", w: 60, h: 66, left: "82%", top: "40%", rotate: -6, opacity: 0.74 },
  { kind: "photo", src: "/site/geraldine-8.jpg", w: 86, h: 62, left: "10%", top: "78%", rotate: 3, opacity: 0.62 },
  { kind: "voice", w: 108, left: "36%", top: "80%", rotate: -2, opacity: 0.52 },
];

/**
 * The lines behind the scatter, in the SVG's own 0–100 grid. The viewBox is
 * stretched (`preserveAspectRatio="none"`), so an x here is a percentage of
 * the field's width and a y a percentage of its height — which is how the
 * lines and the tick marks below stay on the same rule at any size.
 */
const LINES = [
  "M7.2 16.6 V36",
  "M20.4 10 V36",
  "M35.7 20.5 V36",
  "M58 7 V36",
  "M74.9 18.9 V36",
  "M5.6 49 V36",
  "M24.5 57.1 V36",
  "M47.1 52.3 V36",
  "M62.7 56.5 V36",
  "M85.2 49.5 V36",
  "M14.4 87 V70 H24.5 V36",
  "M41.4 81 V70 H47.1 V36",
];

/** The horizontal rule every line runs to. */
const RULE = "M5.6 36 H85.2";

/**
 * The tick marks on the rule. Ten sit where a line meets it; the last two
 * (14.4, 41.4) sit above the two elbowed lines instead of at their ends. That
 * is how the design draws it, and it keeps the rule evenly punctuated.
 */
const NODES = [7.2, 20.4, 35.7, 58, 74.9, 5.6, 24.5, 47.1, 62.7, 85.2, 14.4, 41.4];

/** Bar heights of a voice note's waveform, in px. */
const WAVE = [5, 18, 12, 14, 16, 8, 18, 9, 16, 15, 10];
/** The first four bars are red: the chip is drawn part-way through playing. */
const WAVE_PLAYED = 4;

/** Line widths inside a note card, as percentages of the card's width. */
const NOTE_LINES = [100, 86, 94, 62, 80, 50];

const SCRAP_FRAME: CSSProperties = {
  position: "absolute",
  boxShadow: "0 12px 28px rgba(var(--s-ink), .16)",
  background: "#fbf8f1",
  border: "1px solid rgba(var(--s-ink), 0.12)",
  borderRadius: 4,
  padding: 5,
};

function ScrapContents({ scrap }: { scrap: Scrap }) {
  if (scrap.kind === "photo") {
    return (
      <span
        style={{
          display: "block",
          width: scrap.w,
          height: scrap.h,
          overflow: "hidden",
          background: "var(--s-slot)",
        }}
      >
        <img src={scrap.src} alt="" loading="lazy" className="s-img" />
      </span>
    );
  }

  if (scrap.kind === "note") {
    return (
      <span
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 5,
          width: scrap.w,
          height: scrap.h,
          padding: "9px 8px",
          boxSizing: "border-box",
          background: "#fff",
        }}
      >
        {NOTE_LINES.map((pct, i) => (
          <span key={i} style={{ height: 2, width: `${pct}%`, background: "rgba(var(--s-ink), 0.2)" }} />
        ))}
      </span>
    );
  }

  return (
    <span
      style={{
        display: "flex",
        alignItems: "center",
        gap: 7,
        width: scrap.w,
        height: 30,
        padding: "0 9px",
        boxSizing: "border-box",
        background: "#fff",
      }}
    >
      <span style={{ width: 14, height: 14, borderRadius: "50%", background: "var(--s-red)", flex: "none" }} />
      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
        {WAVE.map((h, i) => (
          <span
            key={i}
            style={{
              width: 2,
              height: h,
              borderRadius: 1,
              background: i < WAVE_PLAYED ? "var(--s-red)" : "rgba(var(--s-ink), 0.28)",
            }}
          />
        ))}
      </span>
    </span>
  );
}

/* ── the question chain ─────────────────────────────────────────────────── */

function Question({ text, answered = false }: { text: string; answered?: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "13px 21px",
        borderRadius: 999,
        background: answered ? "var(--s-red)" : "#fff",
        border: answered ? "1px solid var(--s-red)" : "1px solid rgba(var(--s-ink), 0.16)",
        fontFamily: "'Roboto Mono', monospace",
        fontSize: 12,
        fontWeight: answered ? 500 : 400,
        lineHeight: 1,
        letterSpacing: ".1em",
        color: answered ? "var(--s-ground)" : "rgba(var(--s-ink), 0.84)",
        whiteSpace: "nowrap",
        boxShadow: answered ? "none" : "0 4px 12px rgba(var(--s-ink), .06)",
      }}
    >
      {text}
    </span>
  );
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="8"
      viewBox="0 0 24 8"
      // stroke is set in `style`, not as a presentation attribute: var() is
      // not substituted in presentation attributes, so the token would be
      // dropped and the arrow would lose its colour entirely.
      style={{ flex: "none", fill: "none", stroke: "rgba(var(--s-ink), 0.3)", strokeWidth: 1.3 }}
    >
      <path d="M0 4h20M17 1l3 3-3 3" />
    </svg>
  );
}

/* ── the section ────────────────────────────────────────────────────────── */

export function Problem() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section className="s-wrap s-section s-rule">
      <div className="s-eyebrow">{t.eyebrow}</div>

      <div className="s-problem-head">
        <h2 className="s-h2 s-h2--tight" style={{ maxWidth: "18ch" }}>
          {t.heading}
        </h2>
        {/*
          Not `.s-lead--16`: in this grid the paragraph is set beside the
          heading with `align-items:start`, so it must begin at the same line
          and carry no top margin. The design also runs it a touch looser and
          a touch darker than the shared lead.
        */}
        <p
          style={{
            margin: 0,
            fontFamily: "Roboto, sans-serif",
            fontSize: 16,
            fontWeight: 400,
            lineHeight: 1.7,
            color: "rgba(var(--s-ink), 0.72)",
            maxWidth: "40ch",
            textWrap: "pretty",
          }}
        >
          {t.lead}
        </p>
      </div>

      {/*
        Decorative in full: the picture restates the sentence above it and says
        nothing a reader would otherwise miss. Nothing inside is focusable, so
        hiding it costs a keyboard or screen-reader visitor no route through
        the page.
      */}
      <div className="s-problem-field" aria-hidden="true">
        <div className="s-problem-field-inner">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          >
            {LINES.map((d) => (
              <path
                key={d}
                d={d}
                vectorEffect="non-scaling-stroke"
                style={{ fill: "none", stroke: "rgba(var(--s-ink), .22)", strokeWidth: 1 }}
              />
            ))}
            <path
              d={RULE}
              vectorEffect="non-scaling-stroke"
              style={{ fill: "none", stroke: "rgba(var(--s-ink), .3)", strokeWidth: 1.4 }}
            />
          </svg>

          {NODES.map((x, i) => (
            <span
              key={`${x}-${i}`}
              style={{
                position: "absolute",
                left: `${x}%`,
                // 36% is where the rule sits in the SVG's stretched grid; the
                // negative margin centres the 5px mark on it.
                top: "36%",
                width: 5,
                height: 5,
                margin: "-2.5px 0 0 -2.5px",
                background: "rgba(var(--s-ink), .3)",
                pointerEvents: "none",
              }}
            />
          ))}

          {SCRAPS.map((scrap) => (
            <span
              key={`${scrap.kind}-${scrap.left}-${scrap.top}`}
              style={{
                ...SCRAP_FRAME,
                left: scrap.left,
                top: scrap.top,
                transform: `rotate(${scrap.rotate}deg)`,
                opacity: scrap.opacity,
              }}
            >
              <ScrapContents scrap={scrap} />
            </span>
          ))}
        </div>
      </div>

      {/*
        Smaller and tighter than `.s-label` (10.5px, .2em): it is a caption
        under the picture rather than a label on a control.
      */}
      <div
        style={{
          fontFamily: "'Roboto Mono', monospace",
          fontSize: 10.5,
          fontWeight: 500,
          lineHeight: 1,
          letterSpacing: ".2em",
          color: "var(--s-red)",
          marginTop: "clamp(28px, 3vw, 44px)",
          textAlign: "center",
        }}
      >
        {t.reach}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "clamp(6px, 0.9vw, 12px)",
          marginTop: 22,
          flexWrap: "wrap",
        }}
      >
        {t.questions.map((text, i) => {
          const last = i === t.questions.length - 1;
          return (
            <Fragment key={text}>
              <Question text={text} answered={last} />
              {/* Each arrow is a sibling of the pills, not nested in one, so a
                  wrapped row breaks between a pill and its arrow rather than
                  dragging a pair off the edge. */}
              {!last && <Arrow />}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
