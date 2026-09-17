import { useLang } from "@/lib/publicLang";

/**
 * 04 — What they see.
 *
 * A full-height light section holding one thing: a picture of the display
 * as it actually looks when a channel is open. Channel number, clock, date,
 * the line telling her what the arrows do, where she is in the set, the
 * photograph, its title and date and caption, and who put it there.
 *
 * It is a PICTURE of the product, never the product: no live data, no
 * controls that do anything. The one job of this section is that a family
 * reading the page knows what will be on the wall before they ask for an
 * invitation.
 *
 * Measures, colours, radii and shadows are the design's own
 * ("Recall Website.dc.html", section "04 What they see", Claude Design
 * project 6d67cd0d, 17 Sep 2026). Where the design's copy was placeholder
 * text that contradicted the photograph it sits beside, it has been
 * rewritten — see the notes at each site.
 */

/*
  Figures are never translated, so they are constants rather than three
  identical copies in the table below. The channel number is 06: the
  reserved numbers (00, 10, 98, 99) can never belong to content, and a
  marketing picture showing one of them would be showing something the
  product refuses to make.
*/
const CHANNEL_NUMBER = "06";
const CLOCK = "23:05";

const IMG = {
  /* The photograph on screen: two women in a room of the house, 1998. */
  still: "/site/geraldine-7.jpg",
  avatar: "/site/geraldine-11.jpg",
  /*
    The filmstrip under the photograph. The fourth is the one on screen —
    the design's mock had a different picture selected there than the one it
    was showing, which would say "you are looking at 4 of 9" while pointing
    at a different 4.
  */
  strip: [
    "/site/geraldine-8.jpg",
    "/site/christine-window.jpg",
    "/site/sicily.jpg",
    "/site/geraldine-7.jpg",
    "/site/geraldine-11.jpg",
    "/site/geraldine-8.jpg",
  ],
} as const;

/** Which frame of the nine is open. Drives the strip, the dots and "4 OF 9". */
const CURRENT = 3;
const TOTAL_DOTS = 9;

const COPY = {
  fr: {
    eyebrow: "CE QU’ILS VOIENT",
    title: ["Une archive,", "un numéro"],
    lead: "Chaque collection devient un canal, avec son propre numéro. Ils l’ouvrent avec la télécommande, ou en posant sa carte sur le lecteur.",
    channel: "CANAL",
    date: "jeudi 27 août",
    hint: ["Utilisez les flèches", "pour la photo suivante"],
    position: "4 SUR 9",
    kicker: "album · ajouté par sa fille",
    stillTitle: "MA MAISON EN FRANCE",
    stillDate: "14 juin 1998",
    caption: "Le premier soir, avant que personne n’ait défait ses valises.",
    addedByName: "Angela",
    addedByRole: "Sa fille",
    stillAlt: "Deux femmes dans une pièce de la maison en France, 1998.",
  },
  nl: {
    eyebrow: "WAT ZIJ ZIEN",
    title: ["Eén archief,", "één nummer"],
    lead: "Elke verzameling wordt één kanaal, met een eigen nummer. Ze openen het met de afstandsbediening, of door de kaart op de lezer te leggen.",
    channel: "KANAAL",
    date: "donderdag 27 augustus",
    hint: ["Gebruik de pijlen", "voor de volgende foto"],
    position: "4 VAN 9",
    kicker: "album · toegevoegd door haar dochter",
    stillTitle: "MIJN HUIS IN FRANKRIJK",
    stillDate: "14 juni 1998",
    caption: "De eerste avond, nog voor iemand had uitgepakt.",
    addedByName: "Angela",
    addedByRole: "Haar dochter",
    stillAlt: "Twee vrouwen in een kamer van het huis in Frankrijk, 1998.",
  },
  en: {
    eyebrow: "WHAT THEY SEE",
    title: ["One Archive,", "One Number"],
    lead: "Every collection becomes one channel with a number of its own. They open it with the remote, or by laying its card on the reader.",
    channel: "CHANNEL",
    date: "Thursday 27 August",
    hint: ["Use the arrows for", "the next photo"],
    position: "4 OF 9",
    kicker: "album · added by her daughter",
    stillTitle: "MY HOUSE IN FRANCE",
    stillDate: "14 June 1998",
    caption: "The first evening, before anyone had unpacked.",
    addedByName: "Angela",
    addedByRole: "Her daughter",
    stillAlt: "Two women in a room of the house in France, 1998.",
  },
} as const;

/* The display's own ink, on its own black. Written out rather than tokenised:
   these are not the page's greys, they are the screen's. */
const SCREEN_INK = "#f2f1ee";
const SCREEN_INK_SOFT = "rgba(242,241,238,0.72)";

export function TheirScreen() {
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <section
      className="s-rule"
      style={{ minHeight: "100vh", boxSizing: "border-box", display: "flex", alignItems: "center" }}
    >
      <div
        style={{
          maxWidth: "var(--s-max)",
          margin: "0 auto",
          width: "100%",
          padding: "clamp(56px,7vw,96px) var(--s-gutter)",
          display: "flex",
          flexDirection: "column",
          gap: "clamp(32px,4vw,56px)",
        }}
      >
        {/* Heading left, the one paragraph right, both sitting on the same
            baseline — auto-fit drops the paragraph under the heading as soon
            as either column would go below 300px. */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
            gap: "clamp(24px,3vw,56px)",
            alignItems: "end",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div className="s-eyebrow">{t.eyebrow}</div>
            {/* Smaller than .s-h2 on purpose: the design lets the picture of
                the display be the loudest thing in this section. */}
            <h2
              style={{
                margin: "22px 0 0",
                font: "600 clamp(24px,2.7vw,36px)/1.28 Archivo, sans-serif",
                letterSpacing: "-.015em",
                maxWidth: "20ch",
                textWrap: "pretty",
              }}
            >
              {t.title[0]}
              <br />
              {t.title[1]}
            </h2>
          </div>
          <p
            style={{
              margin: 0,
              font: "400 16px/1.7 Roboto, sans-serif",
              color: "rgba(20,19,15,.72)",
              maxWidth: "44ch",
              justifySelf: "end",
              textWrap: "pretty",
            }}
          >
            {t.lead}
          </p>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          {/* ── the set ─────────────────────────────────────────────────── */}
          {/* .s-screen carries the 16/10 shape, and drops it on a phone
              (site.css) — the aspect ratio has to live in a stylesheet,
              because an inline one would win against the media query. */}
          <div
            className="s-screen"
            style={{
              width: "100%",
              maxWidth: 900,
              padding: "clamp(10px,1.1vw,16px)",
              boxSizing: "border-box",
              background: "linear-gradient(180deg,#26241f,#15130f)",
              borderRadius: 26,
              boxShadow: "0 40px 90px rgba(20,19,15,.38), inset 0 1px 0 rgba(255,255,255,.08)",
            }}
          >
            <div
              style={{
                borderRadius: 16,
                overflow: "hidden",
                background: "var(--s-black)",
                height: "100%",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  position: "relative",
                  height: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  padding: "clamp(18px,2vw,26px) clamp(20px,2.2vw,30px)",
                }}
              >
                {/* The warm bloom the display's own screen has in a dark room. */}
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "radial-gradient(900px 420px at 74% 4%, rgba(200,121,65,.16), transparent 62%)",
                    pointerEvents: "none",
                  }}
                />

                {/* ── the top line: where she is, what time it is, what to press ── */}
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 16,
                  }}
                >
                  <div>
                    <div
                      style={{
                        font: "400 9px/1 'Roboto Mono', monospace",
                        letterSpacing: ".3em",
                        color: SCREEN_INK_SOFT,
                      }}
                    >
                      {t.channel}
                    </div>
                    <div
                      style={{
                        font: "italic 300 clamp(34px,3.4vw,46px)/1 Roboto, sans-serif",
                        color: SCREEN_INK,
                        marginTop: 8,
                      }}
                    >
                      {CHANNEL_NUMBER}
                    </div>
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        font: "400 clamp(22px,2.2vw,30px)/1 'Roboto Mono', monospace",
                        color: SCREEN_INK,
                      }}
                    >
                      {CLOCK}
                    </div>
                    <div
                      style={{
                        font: "400 11px/1 Roboto, sans-serif",
                        color: SCREEN_INK_SOFT,
                        marginTop: 7,
                      }}
                    >
                      {t.date}
                    </div>
                  </div>

                  <div
                    style={{
                      textAlign: "right",
                      font: "400 9px/1.9 'Roboto Mono', monospace",
                      color: SCREEN_INK_SOFT,
                    }}
                  >
                    {t.hint[0]}
                    <br />
                    {t.hint[1]}
                    <br />
                    <span style={{ color: "var(--s-amber)" }}>{t.position}</span>
                  </div>
                </div>

                {/* ── the photograph and what is known about it ──────────── */}
                <div
                  className="s-screen-body"
                  style={{
                    position: "relative",
                    flex: 1,
                    minHeight: 0,
                    gap: "clamp(18px,2vw,28px)",
                    marginTop: "clamp(16px,1.8vw,24px)",
                    alignItems: "stretch",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        font: "italic 300 10.5px/1 Roboto, sans-serif",
                        color: SCREEN_INK_SOFT,
                      }}
                    >
                      {t.kicker}
                    </div>
                    <div
                      style={{
                        font: "700 clamp(20px,2vw,26px)/1.1 Roboto, sans-serif",
                        color: SCREEN_INK,
                        marginTop: 10,
                      }}
                    >
                      {t.stillTitle}
                    </div>
                    <div
                      style={{
                        font: "italic 300 12.5px/1 Roboto, sans-serif",
                        color: SCREEN_INK_SOFT,
                        marginTop: 10,
                      }}
                    >
                      {t.stillDate}
                    </div>
                    <div
                      style={{
                        font: "300 13.5px/1.55 Roboto, sans-serif",
                        color: "rgba(242,241,238,0.9)",
                        marginTop: 12,
                      }}
                    >
                      {t.caption}
                    </div>

                    {/* Who put it there. The display always says this: a
                        memory arriving from nobody is a memory she has to
                        place on her own. */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 11,
                        marginTop: "clamp(18px,2vw,26px)",
                      }}
                    >
                      <span
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          overflow: "hidden",
                          flex: "none",
                          border: "1px solid rgba(242,241,238,0.3)",
                        }}
                      >
                        <img className="s-img" src={IMG.avatar} alt="" loading="lazy" />
                      </span>
                      <span>
                        <span
                          style={{
                            display: "block",
                            font: "400 12.5px/1 Roboto, sans-serif",
                            color: SCREEN_INK,
                          }}
                        >
                          {t.addedByName}
                        </span>
                        <span
                          style={{
                            display: "block",
                            font: "400 9.5px/1 Roboto, sans-serif",
                            color: SCREEN_INK_SOFT,
                            marginTop: 5,
                          }}
                        >
                          {t.addedByRole}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div
                    className="s-screen-still"
                    style={{ borderRadius: 12, overflow: "hidden", minHeight: 0 }}
                  >
                    <img className="s-img" src={IMG.still} alt={t.stillAlt} loading="lazy" />
                  </div>
                </div>

                {/* ── the rest of the channel, and where she is in it ────── */}
                <div
                  aria-hidden
                  style={{ position: "relative", display: "flex", gap: 9, marginTop: "clamp(16px,1.8vw,24px)" }}
                >
                  {IMG.strip.map((src, i) => (
                    <span
                      key={i}
                      style={{
                        flex: 1,
                        height: "clamp(44px,5vw,74px)",
                        borderRadius: 8,
                        overflow: "hidden",
                        /* The open one is at full strength and ringed; the
                           rest are dimmed, which is the whole of the
                           "you are here" signal on a screen with no cursor. */
                        opacity: i === CURRENT ? undefined : 0.72,
                        outline: i === CURRENT ? "2px solid var(--s-amber-deep)" : undefined,
                        outlineOffset: i === CURRENT ? 2 : undefined,
                      }}
                    >
                      <img className="s-img" src={src} alt="" loading="lazy" />
                    </span>
                  ))}
                </div>

                <div
                  aria-hidden
                  style={{
                    position: "relative",
                    display: "flex",
                    gap: 8,
                    justifyContent: "center",
                    marginTop: 14,
                  }}
                >
                  {Array.from({ length: TOTAL_DOTS }, (_, i) => (
                    <span
                      key={i}
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: i === CURRENT ? "var(--s-amber-deep)" : "rgba(242,241,238,0.28)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
