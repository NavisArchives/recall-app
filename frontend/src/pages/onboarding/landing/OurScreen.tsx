import { useLang } from "@/lib/publicLang";

/**
 * Section 05 — "What you see": the dark panel that shows the family
 * workspace, from "Recall Website.dc.html" (Claude Design project 6d67cd0d).
 *
 * The argument of the section is the contrast: the person's screen is one
 * channel at a time, and this is everything standing behind it. So the mock
 * is deliberately BUSY where the rest of the page is quiet — five tabs, a
 * count on Missions, three channels mid-edit.
 *
 * It is a PICTURE of the workspace, never live data and never a working
 * control. Nothing in it is pressable, and the whole panel is announced as a
 * single image (see `role="img"` below).
 */

const IMG = {
  sicily: "/site/sicily.jpg",
  christine: "/site/christine-window.jpg",
  geraldine11: "/site/geraldine-11.jpg",
} as const;

/** Keyed by channel number so the pictures cannot drift out of step with the words. */
const TILE_IMG: Record<string, string> = {
  "02": IMG.sicily,
  "03": IMG.christine,
  "06": IMG.geraldine11,
};

/*
  The mock's two states. They live out here rather than in COPY because they
  are layout, not language: the same tab is open and the same tab carries a
  count in all three languages.
*/
const ACTIVE_TAB = 1; // Memory Shelf — the tab the picture is showing
const BADGE_TAB = 3; // Missions — the only tab the design gives a count
const BADGE_COUNT = "15"; // a figure, so it is the same in every language

const COPY = {
  fr: {
    eyebrow: "CE QUE VOUS VOYEZ",
    title: "Une plateforme média simple sur leur écran. Une plateforme complexe sur la nôtre.",
    lead: "Tout ce qui rend Recall simple pour la personne se passe en coulisses.",
    mockLabel:
      "Une image de l’espace de travail familial : l’onglet Armoire à souvenirs, avec trois canaux.",
    tabs: ["Vue d’ensemble", "Armoire à souvenirs", "Cartes", "Missions", "Analyses"],
    add: "+ Ajouter des souvenirs",
    tiles: [
      { n: "02", name: "Vacances", meta: "14 PHOTOS · 2 VOIX" },
      { n: "03", name: "Voyage en famille en Grèce", meta: "22 PHOTOS · 1 VIDÉO" },
      { n: "06", name: "Le jour du mariage", meta: "9 PHOTOS · 3 RÉCITS" },
    ],
    features: [
      {
        label: "MISSIONS INTELLIGENTES",
        body: "Recall repère ce qui manque dans l’archive et en fait quelque chose que la famille peut prendre en main.",
      },
      {
        label: "RECHERCHE & PERSONNES",
        body: "Toute l’archive est consultable et intelligemment rangée — les personnes qui s’y trouvent comprises.",
      },
      {
        label: "ANALYSES",
        body: "Les familles voient quels canaux sont ouverts, combien de temps et à quelle fréquence — quel contenu compte.",
      },
      {
        label: "COUCHE PHYSIQUE",
        body: "Les cartes ouvrent des canaux. Les cartes postales ramènent des morceaux de l’archive dans le monde physique.",
      },
    ],
    ai: {
      label: "IA · EN DÉVELOPPEMENT",
      body: "Des expériences sur mesure qui évoluent avec les capacités cognitives.",
    },
  },
  nl: {
    /* "JIJ", not "U": the rest of the Dutch on this site is informal — and
       the section before this one says "WAT ZIJ ZIEN", so a formal "u" here
       made two neighbours speak to the reader differently. */
    eyebrow: "WAT JIJ ZIET",
    title: "Een eenvoudig mediaplatform op hun scherm. Een complex platform op het onze.",
    lead: "Alles wat Recall eenvoudig maakt voor de persoon, gebeurt achter de schermen.",
    mockLabel:
      "Een afbeelding van de familiewerkruimte: het tabblad Geheugenkast, met drie kanalen.",
    tabs: ["Overzicht", "Geheugenkast", "Kaarten", "Missies", "Inzichten"],
    add: "+ Herinneringen toevoegen",
    tiles: [
      { n: "02", name: "Vakanties", meta: "14 FOTO’S · 2 STEMMEN" },
      { n: "03", name: "Familiereis naar Griekenland", meta: "22 FOTO’S · 1 VIDEO" },
      { n: "06", name: "De trouwdag", meta: "9 FOTO’S · 3 VERHALEN" },
    ],
    features: [
      {
        label: "SLIMME MISSIES",
        body: "Recall merkt wat er in het archief ontbreekt en maakt er iets van waar de familie mee aan de slag kan.",
      },
      {
        label: "ZOEKEN & MENSEN",
        body: "Het hele archief is doorzoekbaar en slim geordend — ook de mensen die erin voorkomen.",
      },
      {
        label: "INZICHTEN",
        body: "Families zien welke kanalen geopend worden, hoelang en hoe vaak — welke inhoud ertoe doet.",
      },
      {
        label: "FYSIEKE LAAG",
        body: "Kaarten openen kanalen. Postkaarten brengen stukken van het archief terug in de fysieke wereld.",
      },
    ],
    ai: {
      label: "AI · IN ONTWIKKELING",
      body: "Ervaringen op maat die mee veranderen als de cognitieve mogelijkheden veranderen.",
    },
  },
  en: {
    eyebrow: "WHAT YOU SEE",
    title: "A simple media platform on their screen. A complex platform on ours.",
    lead: "Everything that makes Recall simple for the person happens behind the scenes.",
    mockLabel:
      "A picture of the family workspace: the Memory Shelf tab, with three channels.",
    tabs: ["Overview", "Memory Shelf", "Cards", "Missions", "Insights"],
    add: "+ Add memories",
    tiles: [
      { n: "02", name: "Holidays", meta: "14 PHOTOS · 2 VOICES" },
      { n: "03", name: "Family trip to Greece", meta: "22 PHOTOS · 1 VIDEO" },
      { n: "06", name: "The wedding day", meta: "9 PHOTOS · 3 STORIES" },
    ],
    features: [
      {
        label: "INTELLIGENT MISSIONS",
        body: "Recall detects what is missing in the archive and turns it into something the family can act on.",
      },
      {
        label: "SEARCH & PEOPLE",
        body: "The entire archive is searchable and intelligently organised — including the people inside it.",
      },
      {
        label: "INSIGHTS",
        body: "Families can see channel engagement, time spent and return patterns — what content matters.",
      },
      {
        label: "PHYSICAL LAYER",
        body: "Cards can open channels. Postcards can bring parts of the archive back into the physical world.",
      },
    ],
    ai: {
      label: "AI · IN DEVELOPMENT",
      body: "Personalised experiences that adapt as cognitive abilities change.",
    },
  },
} as const;

/* The paper ink at the three weights the design uses on this panel. */
const PAPER = "#f2f1ee";
const PAPER_SOFT = "rgba(242,241,238,.72)";
const PAPER_TAB = "rgba(242,241,238,.75)";

export function OurScreen() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section
      className="s-dark"
      style={{ position: "relative", overflow: "hidden", background: "var(--s-dark)" }}
    >
      {/*
        The ground: a photograph blurred past recognition, warmed by an amber
        wash and then pushed back down to near-black. It is the only section
        with a photographic ground, which is what stops the dark panel reading
        as a slab.
      */}
      <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {/* Sits UNDER the photo, so it is what shows if the photo has not loaded. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(118deg, rgba(200,121,65,.34) 0%, rgba(120,86,64,.34) 46%, rgba(19,17,16,.94) 100%)",
          }}
        />
        {/* Oversized and inset past the edges: a 34px blur samples nothing at the
            border otherwise, and the section would have a pale hairline frame. */}
        <img
          src={IMG.geraldine11}
          alt=""
          loading="lazy"
          style={{
            position: "absolute",
            inset: "-6%",
            width: "112%",
            height: "112%",
            objectFit: "cover",
            filter: "blur(34px) saturate(1.06)",
            transform: "scale(1.08)",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(196deg, rgba(19,17,16,.62) 0%, rgba(19,17,16,.9) 82%)",
          }}
        />
      </div>

      <div
        className="s-wrap"
        style={{ position: "relative", paddingTop: 96, paddingBottom: 96 }}
      >
        {/* .s-eyebrow is the red dot's red, which has too little contrast on
            near-black. On this panel the design switches it to the amber. */}
        <div className="s-eyebrow" style={{ color: "var(--s-amber)" }}>
          {t.eyebrow}
        </div>

        {/* The design's ceiling is 44px, two above .s-h2--mid's; everything else
            in the class pair is already the design's, so only the size is said
            again here. */}
        <h2
          className="s-h2 s-h2--mid"
          style={{ fontSize: "clamp(28px,3.2vw,44px)", color: PAPER, maxWidth: "24ch" }}
        >
          {t.title}
        </h2>

        {/* .s-lead carries the ink colour for the light ground; on paper-on-dark
            it has to be restated, or the lead renders near-black on near-black. */}
        <p className="s-lead s-lead--16" style={{ color: PAPER_SOFT, maxWidth: "52ch" }}>
          {t.lead}
        </p>

        {/*
          The workspace mock.

          role="img" with one label: read element by element this is a jumble of
          tab names and channel numbers with no reading order, and none of it is
          real. The four blurbs below carry the meaning in prose. Nothing inside
          is a <button> for the same reason — they are drawings of controls.
        */}
        <div
          role="img"
          aria-label={t.mockLabel}
          style={{
            marginTop: 44,
            background: "rgba(255,255,255,.04)",
            border: "1px solid rgba(255,255,255,.1)",
            borderRadius: 22,
            padding: "22px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                padding: 4,
                background: "rgba(255,255,255,.05)",
                border: "1px solid rgba(255,255,255,.08)",
                borderRadius: 999,
                flexWrap: "wrap",
              }}
            >
              {t.tabs.map((tab, i) => (
                <span
                  key={tab}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 999,
                    font: `${i === ACTIVE_TAB ? 500 : 400} 12px/1 Roboto, sans-serif`,
                    background: i === ACTIVE_TAB ? PAPER : undefined,
                    color: i === ACTIVE_TAB ? "#141311" : PAPER_TAB,
                  }}
                >
                  {tab}
                  {i === BADGE_TAB && (
                    <span
                      style={{
                        padding: "2px 6px",
                        borderRadius: 999,
                        background: "rgba(200,121,65,.18)",
                        font: "500 9px/1 'Roboto Mono', monospace",
                        color: "var(--s-amber)",
                      }}
                    >
                      {BADGE_COUNT}
                    </span>
                  )}
                </span>
              ))}
            </div>

            <span
              style={{
                padding: "9px 18px",
                borderRadius: 999,
                background: PAPER,
                font: "500 12px/1 Roboto, sans-serif",
                color: "#141311",
              }}
            >
              {t.add}
            </span>
          </div>

          <div
            className="s-grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
              gap: 14,
              marginTop: 20,
            }}
          >
            {t.tiles.map((tile) => (
              <div
                key={tile.n}
                style={{
                  border: "1px solid rgba(255,255,255,.1)",
                  borderRadius: 14,
                  overflow: "hidden",
                }}
              >
                <img
                  src={TILE_IMG[tile.n]}
                  alt=""
                  loading="lazy"
                  style={{ width: "100%", height: 96, objectFit: "cover", display: "block" }}
                />
                <div style={{ padding: "12px 14px" }}>
                  <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{ font: "300 22px/1 Roboto, sans-serif", color: PAPER }}>
                      {tile.n}
                    </span>
                    <span style={{ font: "500 13px/1 Roboto, sans-serif", color: PAPER }}>
                      {tile.name}
                    </span>
                  </span>
                  {/* 8.5px is the mock's own scale, not body copy: the panel is a
                      picture of a screen seen small, and real type here would make
                      the tiles read as the page's content. */}
                  <span
                    style={{
                      display: "block",
                      font: "400 8.5px/1 'Roboto Mono', monospace",
                      letterSpacing: ".12em",
                      color: "var(--s-amber)",
                      marginTop: 8,
                    }}
                  >
                    {tile.meta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="s-grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
            gap: 14,
            marginTop: 16,
          }}
        >
          {t.features.map((f) => (
            <div
              key={f.label}
              style={{
                border: "1px solid rgba(255,255,255,.12)",
                borderRadius: 18,
                padding: 22,
              }}
            >
              {/* The design draws these as plain labels; they are the four
                  sub-topics of the section, so they are real headings. */}
              <h3
                style={{
                  margin: 0,
                  font: "500 11px/1 'Roboto Mono', monospace",
                  letterSpacing: ".18em",
                  color: "var(--s-amber)",
                }}
              >
                {f.label}
              </h3>
              <p
                style={{
                  margin: "12px 0 0",
                  font: "400 14px/1.6 Roboto, sans-serif",
                  color: PAPER_SOFT,
                }}
              >
                {f.body}
              </p>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 16,
            display: "inline-flex",
            alignItems: "baseline",
            gap: 12,
            // Not in the design, which only ever drew this on a wide viewport:
            // unwrapped, the sentence pushes the dashed box past the gutter.
            flexWrap: "wrap",
            border: "1px dashed rgba(255,255,255,.2)",
            borderRadius: 12,
            padding: "12px 18px",
          }}
        >
          <span
            style={{
              font: "400 10px/1 'Roboto Mono', monospace",
              letterSpacing: ".18em",
              color: PAPER_SOFT,
            }}
          >
            {t.ai.label}
          </span>
          <span
            style={{ font: "400 12.5px/1.5 Roboto, sans-serif", color: PAPER_SOFT }}
          >
            {t.ai.body}
          </span>
        </div>
      </div>
    </section>
  );
}
