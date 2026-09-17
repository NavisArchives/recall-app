import type { CSSProperties, ReactNode } from "react";
import { useLang } from "@/lib/publicLang";
import "../site.css";

/**
 * Section 03 of the front page — "What Recall is" in the design file
 * (Claude Design project 6d67cd0d, `Recall Website.dc.html`), carrying the
 * nav's `#how` anchor.
 *
 * Three cards read left to right as one sentence: the family puts things in,
 * Recall sorts them into a numbered channel, and the person opens that
 * channel with a card or a remote. Each card draws its own half of the
 * mechanism out of divs and one flat SVG — a picture of the product, never
 * live data, so nothing here fetches or pretends to.
 *
 * The section is dark on a blurred photograph while the page around it is
 * paper, which is the design's way of saying "this is the display's world".
 * Because the ground is a photograph, every colour inside the section is
 * written out rather than taken from the light `.site` tokens; the amber and
 * the red are the two tokens that mean the same thing in both rooms.
 */

const IMG = {
  /* The ground: one family photograph, blurred past recognition into a wash. */
  ground: "/site/geraldine-11.jpg",
  /* What card 03 shows on the display when channel 06 is open. */
  onScreen: "/site/geraldine-7.jpg",
} as const;

/*
  The two amber accents, written out rather than read from --s-amber /
  --s-amber-deep: these are used on SVG *presentation attributes*
  (stroke=, fill=), and Chromium does not substitute custom properties
  there. Same values as the tokens; change both together.
*/
const AMBER = "#e29a68";
const AMBER_DEEP = "#c87941";

/** The channel the three cards follow from end to end. */
const CHANNEL = "06";

const COPY = {
  fr: {
    eyebrow: "COMMENT ÇA MARCHE",
    title: "Une archive personnelle, rendue accessible.",
    flow: "LA FAMILLE → RECALL → LA PERSONNE",
    lead: "Recall réunit les souvenirs et les informations numériques d’une famille dans une seule archive personnelle.",
    kinds: {
      photos: "PHOTOS",
      video: "VIDÉO",
      voice: "VOIX",
      stories: "RÉCITS",
      people: "PERSONNES",
      places: "LIEUX",
    },
    create: {
      label: "01 · LA FAMILLE CRÉE",
      body: "Chacun ajoute ce qu’il a, d’où qu’il soit.",
      contributors: "QUATRE CONTRIBUTEURS CE MOIS-CI",
    },
    organise: {
      label: "02 · RECALL ORGANISE",
      body: "Tout arrive dans un seul canal, avec un but clair.",
      channelName: "Vacances en Sicile",
      meta: "9 PHOTOS · 3 RÉCITS · 2 VOIX",
      foot: "UN CANAL · UN NUMÉRO",
    },
    access: {
      label: "03 · LA PERSONNE OUVRE",
      body: "L’accès est plus simple que jamais.",
      channelLabel: "NOTRE VOYAGE À BARCELONE",
      foot: "Ouvrez un canal avec une télécommande ou une carte Recall",
    },
    closing: ["AUCUN MENU À APPRENDRE.", "AUCUN TÉLÉCHARGEMENT.", "AUCUNE NAVIGATION À RETENIR."],
  },
  nl: {
    eyebrow: "ZO WERKT HET",
    title: "Een persoonlijk archief, toegankelijk gemaakt.",
    flow: "FAMILIE → RECALL → DE PERSOON",
    lead: "Recall brengt de digitale herinneringen en informatie van een familie samen in één persoonlijk archief.",
    kinds: {
      photos: "FOTO’S",
      video: "VIDEO",
      voice: "STEM",
      stories: "VERHALEN",
      people: "MENSEN",
      places: "PLAATSEN",
    },
    create: {
      label: "01 · FAMILIE MAAKT",
      body: "Iedereen voegt toe wat hij heeft, waar hij ook is.",
      contributors: "VIER BIJDRAGERS DEZE MAAND",
    },
    organise: {
      label: "02 · RECALL ORDENT",
      body: "Alles komt terecht in één kanaal, met een duidelijk doel.",
      channelName: "Vakantie in Sicilië",
      meta: "9 FOTO’S · 3 VERHALEN · 2 STEMMEN",
      foot: "ÉÉN KANAAL · ÉÉN NUMMER",
    },
    access: {
      label: "03 · DE PERSOON OPENT",
      body: "Toegang is eenvoudiger dan ooit.",
      channelLabel: "ONZE REIS NAAR BARCELONA",
      foot: "Open een kanaal met een afstandsbediening of een Recall-kaart",
    },
    closing: ["GEEN MENU’S OM TE LEREN.", "NIETS TE DOWNLOADEN.", "GEEN NAVIGATIE OM TE ONTHOUDEN."],
  },
  en: {
    eyebrow: "HOW IT WORKS",
    title: "A personal archive, made accessible.",
    flow: "FAMILY → RECALL → THE PERSON",
    lead: "Recall brings a family’s digital memories and information together in one personal archive.",
    kinds: {
      photos: "PHOTOS",
      video: "VIDEO",
      voice: "VOICE",
      stories: "STORIES",
      people: "PEOPLE",
      places: "PLACES",
    },
    create: {
      label: "01 · FAMILY CREATES",
      body: "Everyone adds what they have, from wherever they are.",
      contributors: "FOUR CONTRIBUTORS THIS MONTH",
    },
    organise: {
      label: "02 · RECALL ORGANISES",
      body: "Everything lands in one channel with a clear purpose.",
      channelName: "Holidays in Sicily",
      meta: "9 PHOTOS · 3 STORIES · 2 VOICES",
      foot: "ONE CHANNEL · ONE NUMBER",
    },
    access: {
      label: "03 · THE PERSON ACCESSES",
      body: "Access is easier than ever.",
      channelLabel: "OUR TRIP TO BARCELONA",
      foot: "Open a channel with a remote or a Recall card",
    },
    closing: ["NO MENUS TO LEARN.", "NO DOWNLOADS.", "NO NAVIGATION TO REMEMBER."],
  },
} as const;

/* ── the pieces the three cards share ──────────────────────────────────── */

/** The glass card. Frosted panel over the blurred photograph. */
const CARD: CSSProperties = {
  background: "rgba(255,255,255,.05)",
  border: "1px solid rgba(255,255,255,.13)",
  borderRadius: 22,
  /* Safari only dropped the prefix in 18; the design's frosting is the point. */
  WebkitBackdropFilter: "blur(6px)",
  backdropFilter: "blur(6px)",
  padding: 28,
  display: "flex",
  flexDirection: "column",
};

/** The amber step label at the top of each card. */
const CARD_LABEL: CSSProperties = {
  font: "500 11px/1 'Roboto Mono', monospace",
  letterSpacing: ".2em",
  color: "var(--s-amber)",
};

const CARD_BODY: CSSProperties = {
  margin: "14px 0 0",
  font: "400 15px/1.6 Roboto, sans-serif",
  color: "rgba(242,241,238,.8)",
};

/**
 * The foot of a card. `marginTop: auto` is what keeps the three feet level
 * when the cards stretch to a shared height, so the box and the type are
 * separate: card 01's foot is a row of its own pieces and takes only the box.
 */
const CARD_FOOT_BOX: CSSProperties = { marginTop: "auto", paddingTop: 20 };

const CARD_FOOT: CSSProperties = {
  ...CARD_FOOT_BOX,
  font: "500 10.5px/1 'Roboto Mono', monospace",
  letterSpacing: ".16em",
  color: "rgba(242,241,238,.72)",
};

/** The dark inset panel that stands for a channel, in cards 02 and 03. */
const PANEL: CSSProperties = {
  borderRadius: 16,
  border: "1px solid rgba(255,255,255,.14)",
};

/* ── card 01: the six kinds of thing a family adds ─────────────────────── */

type KindKey = keyof typeof COPY.en.kinds;

/** Drawn at 24×24, stroked in amber, so all six read as one set. */
const KIND_ICON: Record<KindKey, ReactNode> = {
  photos: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <circle cx="9" cy="10.5" r="2" />
      <path d="M3.5 17l5-5 4.5 4.5 3-2.5 4.5 4" />
    </>
  ),
  video: (
    <>
      <rect x="2.5" y="6" width="13" height="12" rx="2.5" />
      <path d="M15.5 11l6-3.5v9l-6-3.5z" />
    </>
  ),
  voice: (
    <>
      <rect x="9" y="2.5" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0013 0" />
      <path d="M12 18v3.5" />
    </>
  ),
  stories: (
    <>
      <path d="M4 4.5h16v15H4z" />
      <path d="M7.5 9h9M7.5 12.5h9M7.5 16h5.5" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <circle cx="17" cy="9.5" r="2.5" />
      <path d="M17 14.5c2.5 0 4 1.8 4 4" />
    </>
  ),
  places: (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
};

/** Reading order in the 3-wide grid, independent of how COPY is written. */
const KINDS: KindKey[] = ["photos", "video", "voice", "stories", "people", "places"];

/** Only `voice` and `stories` have open ends that need rounding. */
const ROUND_CAPS: KindKey[] = ["voice", "stories"];

function KindTile({ kind, label }: { kind: KindKey; label: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        padding: "16px 8px",
        background: "rgba(255,255,255,.06)",
        border: "1px solid rgba(255,255,255,.12)",
        borderRadius: 14,
      }}
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke={AMBER}
        strokeWidth="1.6"
        strokeLinecap={ROUND_CAPS.includes(kind) ? "round" : undefined}
        aria-hidden
      >
        {KIND_ICON[kind]}
      </svg>
      <span
        style={{
          font: "500 9.5px/1 'Roboto Mono', monospace",
          letterSpacing: ".14em",
          color: "rgba(242,241,238,.74)",
        }}
      >
        {label}
      </span>
    </div>
  );
}

/** Four overlapping heads, the last one the red of a person who is present. */
function Contributors() {
  const fills = ["rgba(242,241,238,.16)", "rgba(242,241,238,.24)", "rgba(242,241,238,.32)", "var(--s-red)"];
  return (
    <span style={{ display: "inline-flex" }} aria-hidden>
      {fills.map((fill, i) => (
        <span
          key={fill}
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: fill,
            /* The ring is the photograph's own dark, so the heads cut into each other. */
            border: "2px solid #16140F",
            boxSizing: "border-box",
            marginLeft: i === 0 ? 0 : -9,
          }}
        />
      ))}
    </span>
  );
}

/* ── card 02: four kinds of thing falling into one channel ─────────────── */

/**
 * The pills sit at percentages of the card's width and the wires below are
 * drawn in a stretched viewBox at the matching x positions (14% of 300 ≈ 42,
 * and so on), so pill and wire stay joined as the card changes width.
 */
const FUNNEL_PILLS: { key: KindKey; left: string }[] = [
  { key: "photos", left: "14%" },
  { key: "voice", left: "38%" },
  { key: "stories", left: "64%" },
  { key: "places", left: "89%" },
];

const FUNNEL_WIRES = [
  "M42 0 V26 Q42 36 52 36 H96 Q106 36 106 46 V124",
  "M114 0 V62 Q114 72 124 72 H132 Q142 72 142 82 V124",
  "M192 0 V52 Q192 62 182 62 H176 Q166 62 166 72 V124",
  "M267 0 V18 Q267 28 257 28 H212 Q202 28 202 38 V124",
];

/** Where each wire starts (under its pill) and where it lands (in the channel). */
const FUNNEL_TOPS = [42, 114, 192, 267];
const FUNNEL_FEET = [106, 142, 166, 202];

/* ── card 03: two ways in, meeting at one channel ──────────────────────── */

const OPEN_WIRES = [
  "M75 0 V30 Q75 42 90 42 H135 Q150 42 150 54 V94",
  "M225 0 V30 Q225 42 210 42 H165 Q150 42 150 54 V94",
];

/** The remote: a red button above a keypad, at the size of a thumbnail. */
function Remote() {
  return (
    <span
      style={{
        width: 50,
        height: 80,
        borderRadius: 13,
        background: "var(--s-paper)",
        border: "1px solid rgba(20,19,15,.18)",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "9px 0 12px",
        boxShadow: "0 12px 26px rgba(11,11,12,.4)",
      }}
    >
      <span style={{ width: "100%", display: "flex", justifyContent: "flex-end", paddingRight: 9, boxSizing: "border-box" }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--s-red)" }} />
      </span>
      <span style={{ display: "grid", gridTemplateColumns: "repeat(3, 4px)", gap: 6, marginTop: 11 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(20,19,15,.42)" }} />
        ))}
      </span>
    </span>
  );
}

/** The printed card: the channel number and the dot, lying at a slight angle. */
function ChannelCard() {
  return (
    <span
      style={{
        width: 74,
        height: 50,
        borderRadius: 8,
        background: "var(--s-cream)",
        border: "1px solid rgba(255,255,255,.22)",
        boxShadow: "0 10px 24px rgba(11,11,12,.45)",
        transform: "rotate(-6deg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
      }}
    >
      <span style={{ font: "700 20px/1 Archivo, sans-serif", color: "var(--s-ink-hex)" }}>{CHANNEL}</span>
      <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "var(--s-red)" }} />
    </span>
  );
}

export function HowItWorks() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section id="how" style={{ position: "relative", overflow: "hidden", background: "var(--s-dark)" }}>
      {/*
        The ground, in three layers. The photograph is blurred so far past
        recognition that it is a colour field, not a picture — it is oversized
        and pushed out past the edges (inset -6%, scaled 1.08) because a blur
        of this radius fades an element's own edges, and the overhang keeps
        that fade off-screen. The warm gradient sits UNDER the photograph, as
        the design has it, and shows only in the little the blur leaves
        translucent at the corners.
      */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(118deg, rgba(200,121,65,.3) 0%, rgba(120,86,64,.34) 46%, rgba(19,17,16,.94) 100%)",
          }}
        />
        <img
          src={IMG.ground}
          alt=""
          loading="lazy"
          style={{
            position: "absolute",
            inset: "-6%",
            width: "112%",
            height: "112%",
            objectFit: "cover",
            filter: "blur(36px) saturate(1.06)",
            transform: "scale(1.08)",
            display: "block",
          }}
        />
      </div>
      {/* Over the photograph: the dark that makes the small type legible. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(196deg, rgba(19,17,16,.58) 0%, rgba(19,17,16,.9) 84%)",
        }}
        aria-hidden
      />

      <div className="s-wrap s-section" style={{ position: "relative" }}>
        <div className="s-eyebrow" style={{ color: "var(--s-amber)" }}>{t.eyebrow}</div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 32, flexWrap: "wrap" }}>
          <h2 className="s-h2" style={{ color: "var(--s-paper)" }}>{t.title}</h2>
          <div style={{ font: "400 11px/1 'Roboto Mono', monospace", letterSpacing: ".18em", color: "rgba(242,241,238,.72)" }}>
            {t.flow}
          </div>
        </div>

        <p className="s-lead" style={{ color: "rgba(242,241,238,.78)", maxWidth: "58ch" }}>{t.lead}</p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 18,
            marginTop: 44,
            alignItems: "stretch",
          }}
        >
          {/* ── 01 Family creates ──────────────────────────────────────── */}
          <div style={CARD}>
            <div style={CARD_LABEL}>{t.create.label}</div>
            <p style={CARD_BODY}>{t.create.body}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 22 }}>
              {KINDS.map((kind) => (
                <KindTile key={kind} kind={kind} label={t.kinds[kind]} />
              ))}
            </div>
            <div style={{ ...CARD_FOOT_BOX, display: "flex", alignItems: "center", gap: 10 }}>
              <Contributors />
              <span style={{ font: "400 10.5px/1 'Roboto Mono', monospace", letterSpacing: ".12em", color: "rgba(242,241,238,.7)" }}>
                {t.create.contributors}
              </span>
            </div>
          </div>

          {/* ── 02 Recall organises ────────────────────────────────────── */}
          <div style={CARD}>
            <div style={CARD_LABEL}>{t.organise.label}</div>
            <p style={{ ...CARD_BODY, color: "rgba(242,241,238,.82)" }}>{t.organise.body}</p>

            <div style={{ position: "relative", height: 154, marginTop: 30 }} aria-hidden>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 27, zIndex: 1 }}>
                {FUNNEL_PILLS.map((pill) => (
                  <span
                    key={pill.key}
                    style={{
                      position: "absolute",
                      left: pill.left,
                      top: 0,
                      transform: "translateX(-50%)",
                      padding: "7px 13px",
                      borderRadius: 999,
                      background: "rgba(226,154,104,.1)",
                      border: "1px solid rgba(226,154,104,.45)",
                      boxShadow: "0 2px 10px rgba(11,11,12,.35)",
                      font: "500 9px/1 'Roboto Mono', monospace",
                      letterSpacing: ".12em",
                      color: "var(--s-amber)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t.kinds[pill.key]}
                  </span>
                ))}
              </div>
              {/*
                preserveAspectRatio="none" stretches the wires to the card's
                width; non-scaling-stroke keeps the line 1.2px however far
                they stretch, so the drawing never thickens.
              */}
              <svg
                viewBox="0 0 300 124"
                preserveAspectRatio="none"
                style={{ position: "absolute", left: 0, right: 0, top: 27, width: "100%", height: 124 }}
              >
                {FUNNEL_WIRES.map((d) => (
                  <path key={d} d={d} fill="none" stroke="rgba(226,154,104,.62)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                ))}
                {FUNNEL_TOPS.map((cx) => (
                  <circle key={cx} cx={cx} cy="1.6" r="2.2" fill={AMBER} />
                ))}
                {FUNNEL_FEET.map((cx) => (
                  <circle key={cx} cx={cx} cy="124" r="3" fill={AMBER_DEEP} />
                ))}
              </svg>
            </div>

            <div style={{ ...PANEL, background: "rgba(11,11,12,.55)", padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span style={{ font: "italic 300 40px/1 Roboto, sans-serif", color: "var(--s-paper)" }}>{CHANNEL}</span>
                <span style={{ font: "600 17px/1.2 Archivo, sans-serif", color: "var(--s-paper)" }}>{t.organise.channelName}</span>
              </div>
              <div style={{ font: "400 10px/1 'Roboto Mono', monospace", letterSpacing: ".14em", color: "var(--s-amber)", marginTop: 12 }}>
                {t.organise.meta}
              </div>
            </div>

            <div style={CARD_FOOT}>{t.organise.foot}</div>
          </div>

          {/* ── 03 The person accesses ─────────────────────────────────── */}
          <div style={CARD}>
            <div style={CARD_LABEL}>{t.access.label}</div>
            <p style={CARD_BODY}>{t.access.body}</p>

            <div style={{ position: "relative", height: 172, marginTop: 26 }} aria-hidden>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "space-around", zIndex: 1 }}>
                <Remote />
                <ChannelCard />
              </div>
              {/* The two wires meet at x=150 — the channel both ways open. */}
              <svg
                viewBox="0 0 300 96"
                preserveAspectRatio="none"
                style={{ position: "absolute", left: 0, right: 0, top: 78, width: "100%", height: 94 }}
              >
                {OPEN_WIRES.map((d) => (
                  <path key={d} d={d} fill="none" stroke={AMBER} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                ))}
                <circle cx="75" cy="1.6" r="2.2" fill={AMBER} />
                <circle cx="225" cy="1.6" r="2.2" fill={AMBER} />
                <circle cx="150" cy="54" r="3.4" fill={AMBER_DEEP} />
              </svg>
            </div>

            {/* -4px: the panel tucks under the last of the wire rather than clearing it. */}
            <div style={{ ...PANEL, background: "rgba(11,11,12,.62)", padding: "16px 18px 18px", marginTop: -4 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ font: "italic 300 32px/1 Roboto, sans-serif", color: "var(--s-paper)" }}>{CHANNEL}</span>
                <span style={{ font: "400 9.5px/1 'Roboto Mono', monospace", letterSpacing: ".22em", color: "var(--s-amber)" }}>
                  {t.access.channelLabel}
                </span>
              </div>
              <div style={{ marginTop: 12, borderRadius: 10, overflow: "hidden", height: 92 }}>
                <img src={IMG.onScreen} alt="" loading="lazy" className="s-img" />
              </div>
            </div>

            <div style={CARD_FOOT}>{t.access.foot}</div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "clamp(20px, 3vw, 48px)",
            flexWrap: "wrap",
            marginTop: "clamp(28px, 3vw, 42px)",
            font: "400 11px/1 'Roboto Mono', monospace",
            letterSpacing: ".14em",
            color: "rgba(242,241,238,.7)",
          }}
        >
          {t.closing.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
