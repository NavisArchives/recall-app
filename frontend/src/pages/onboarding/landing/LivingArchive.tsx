import { useLang } from "@/lib/publicLang";

/**
 * Section 06 — "A living archive", from "Recall Website.dc.html" (Claude
 * Design project 6d67cd0d).
 *
 * Four moments in one archive's first months, drawn as a small bar chart with
 * the running total under each bar, and then one line about what an archive
 * holds that a photo album does not.
 *
 * The chart is a PICTURE of growth, not a reading of anyone's data. It is
 * `aria-hidden`; the figures and the two lines beneath each bar carry the
 * whole meaning, and they are marked up as an ordered list because the four
 * moments are a sequence.
 */

/*
  The bars, as fractions of the plot height, with the ink the design gives
  each one.

  They are deliberately NOT proportional to the counts below them: 14 of 204
  is 7%, a sliver too thin to read as a bar at all, so the design lifts the
  first three (18 / 42 / 68) and lands the last on the full height and the
  solid red. That makes them drawing rather than data — which is the other
  reason the plot is hidden from screen readers.

  The counts sit here beside them rather than in COPY: a figure is the same in
  every language, so it should not be possible to translate one.
*/
const MOMENTS = [
  { count: "14", height: "18%", fill: "rgba(193,59,34,.3)" },
  { count: "63", height: "42%", fill: "rgba(193,59,34,.48)" },
  { count: "118", height: "68%", fill: "rgba(193,59,34,.68)" },
  { count: "204", height: "100%", fill: "var(--s-red)" },
] as const;

const COPY = {
  fr: {
    eyebrow: "UNE ARCHIVE VIVANTE",
    title: "Elle n’est jamais terminée. C’est tout l’intérêt.",
    lead: "Un album photo est clos le jour où il est fait. Une archive continue de s’ouvrir — la famille y ajoute, la corrige et la prolonge aussi longtemps que cela compte.",
    /* Read aloud after the figure, so that "MARS 14" is not heard as a date. */
    countUnit: "éléments dans l’archive",
    moments: [
      { month: "MARS", detail: ["12 PHOTOGRAPHIES", "2 CANAUX"] },
      { month: "MAI", detail: ["LA PREMIÈRE VOIX", "3 CONTRIBUTEURS"] },
      { month: "JUILLET", detail: ["DES SCANS DU GRENIER", "4 CANAUX"] },
      { month: "SEPTEMBRE", detail: ["UNE CARTE PAR CANAL", "6 CONTRIBUTEURS"] },
    ],
    closing: "Pas une collection de photos faite une seule fois",
    holds: [
      "PHOTOGRAPHIES · VIDÉO · VOIX · RÉCITS",
      "PERSONNES · HABITUDES · MUSIQUE · INFORMATIONS UTILES",
    ],
  },
  nl: {
    eyebrow: "EEN LEVEND ARCHIEF",
    title: "Het is nooit af. Dat is net de bedoeling.",
    lead: "Een fotoalbum is klaar op de dag dat het gemaakt wordt. Een archief blijft opengaan — de familie vult het aan, verbetert het en breidt het uit zolang het ertoe doet.",
    countUnit: "items in het archief",
    moments: [
      { month: "MAART", detail: ["12 FOTO’S", "2 KANALEN"] },
      { month: "MEI", detail: ["DE EERSTE STEM", "3 BIJDRAGERS"] },
      { month: "JULI", detail: ["SCANS VAN DE ZOLDER", "4 KANALEN"] },
      { month: "SEPTEMBER", detail: ["EEN KAART PER KANAAL", "6 BIJDRAGERS"] },
    ],
    closing: "Geen eenmalige fotoverzameling",
    holds: [
      "FOTO’S · VIDEO · STEMMEN · VERHALEN",
      "MENSEN · GEWOONTES · MUZIEK · NUTTIGE INFORMATIE",
    ],
  },
  en: {
    eyebrow: "A LIVING ARCHIVE",
    title: "It is never finished. That is the point.",
    lead: "A photo album is closed the day it is made. An archive keeps opening — the family adds, corrects and extends it for as long as it matters.",
    countUnit: "items in the archive",
    moments: [
      { month: "MARCH", detail: ["12 PHOTOGRAPHS", "2 CHANNELS"] },
      { month: "MAY", detail: ["THE FIRST VOICE", "3 CONTRIBUTORS"] },
      { month: "JULY", detail: ["SCANS FROM THE ATTIC", "4 CHANNELS"] },
      { month: "SEPTEMBER", detail: ["A CARD PER CHANNEL", "6 CONTRIBUTORS"] },
    ],
    closing: "Not a one-time photo collection",
    holds: [
      "PHOTOGRAPHS · VIDEO · VOICES · STORIES",
      "PEOPLE · ROUTINES · MUSIC · USEFUL INFORMATION",
    ],
  },
} as const;

export function LivingArchive() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section
      className="s-rule"
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
      }}
    >
      {/* The design's own vertical padding, which is a clamp; .s-section's is a
          flat 90px, and on a full-height section the two do not agree. */}
      <div
        className="s-wrap"
        style={{
          width: "100%",
          paddingTop: "clamp(56px,7vw,96px)",
          paddingBottom: "clamp(56px,7vw,96px)",
        }}
      >
        <div className="s-eyebrow">{t.eyebrow}</div>

        {/*
          Heading and lead side by side, 1.25 : 0.95 as the design has them.

          Drawn as a grid it cannot stack: the second track has a 280px floor
          and the first would collapse to nothing on a phone. As a wrapping
          flex row the same two widths come out within about 20px of the
          design's at full size — and both measures are capped by their own
          max-width anyway, so the text itself is identical — while a narrow
          viewport simply puts the lead under the heading.
        */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            gap: "clamp(24px,4vw,64px)",
            marginTop: 20,
          }}
        >
          <h2 className="s-h2 s-h2--tight" style={{ flex: "1.25 1 320px", maxWidth: "18ch" }}>
            {t.title}
          </h2>
          {/* .s-lead--16 gives the family and the size; the design's own line
              height and ink are a shade more open and a shade darker than the
              kit's, and it hangs level with the heading rather than below it. */}
          <p
            className="s-lead s-lead--16"
            style={{
              flex: ".95 1 280px",
              margin: 0,
              lineHeight: 1.7,
              color: "rgba(var(--s-ink),.72)",
              maxWidth: "40ch",
            }}
          >
            {t.lead}
          </p>
        </div>

        {/*
          The four moments.

          `auto-fit` with a 150px floor holds the design's four equal columns
          at full width — empty tracks collapse and the 1fr tracks absorb the
          room, so each is exactly a quarter — and folds to two columns on a
          phone, where four would leave each month about 75px wide.

          The columns are top-aligned, not bottom-aligned as the design draws
          them: the bars are a fixed height, so this puts the four rules on one
          continuous line even when a caption wraps to a third line. Aligned by
          their bottoms, a single wrapped caption would step one rule out of
          the row.
        */}
        <ol
          style={{
            listStyle: "none",
            margin: "clamp(40px,4.5vw,68px) 0 0",
            padding: 0,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
            columnGap: "clamp(12px,2vw,32px)",
            rowGap: "clamp(28px,3vw,44px)",
          }}
        >
          {t.moments.map((moment, i) => {
            const bar = MOMENTS[i];
            const isLatest = i === MOMENTS.length - 1;
            return (
              <li key={moment.month} style={{ minWidth: 0 }}>
                <div
                  aria-hidden
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    height: "clamp(96px,11vw,150px)",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: bar.height,
                      borderRadius: "10px 10px 0 0",
                      background: bar.fill,
                    }}
                  />
                </div>

                <div style={{ borderTop: "1.5px solid rgba(var(--s-ink),.22)", paddingTop: 16 }}>
                  <div
                    style={{
                      font: "400 10px/1 'Roboto Mono',monospace",
                      letterSpacing: ".2em",
                      color: "rgba(var(--s-ink),.68)",
                    }}
                  >
                    {moment.month}
                  </div>
                  <div
                    style={{
                      font: "600 clamp(26px,2.6vw,36px)/1 Archivo,sans-serif",
                      letterSpacing: "-.02em",
                      // The last month is where the archive stands today, so it
                      // takes the red the full bar above it already has.
                      color: isLatest ? "var(--s-red)" : "rgba(var(--s-ink),.9)",
                      marginTop: 12,
                    }}
                  >
                    {bar.count}
                    <span className="sr-only"> {t.countUnit}</span>
                  </div>
                  <div
                    style={{
                      font: "400 11px/1.7 'Roboto Mono',monospace",
                      letterSpacing: ".1em",
                      color: "rgba(var(--s-ink),.6)",
                      marginTop: 9,
                    }}
                  >
                    {moment.detail.map((line) => (
                      <span key={line} style={{ display: "block" }}>
                        {line}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "clamp(24px,4vw,64px)",
            flexWrap: "wrap",
            marginTop: "clamp(40px,4.5vw,64px)",
          }}
        >
          {/* Heading-sized but not a heading: it is the closing statement of
              the section, and the mono line beside it is the rest of the same
              sentence. */}
          <p
            style={{
              margin: 0,
              font: "600 clamp(22px,2.4vw,32px)/1.3 Archivo,sans-serif",
              letterSpacing: "-.01em",
              maxWidth: "24ch",
              textWrap: "pretty",
            }}
          >
            {t.closing}
            {/* The kit's dot, at the slightly smaller size and tighter offset
                this line uses. */}
            <span
              className="s-dot"
              style={{ width: ".12em", height: ".12em", marginLeft: ".06em" }}
            />
          </p>
          <p
            style={{
              margin: 0,
              font: "400 11px/1.9 'Roboto Mono',monospace",
              letterSpacing: ".14em",
              color: "rgba(var(--s-ink),.6)",
              textAlign: "right",
            }}
          >
            {t.holds.map((line) => (
              <span key={line} style={{ display: "block" }}>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
