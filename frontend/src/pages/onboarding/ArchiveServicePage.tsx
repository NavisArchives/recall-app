import { useNavigate } from "react-router-dom";
import { useLang } from "@/lib/publicLang";
import { BackCircle } from "@/components/BackCircle";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import "./site.css";

/**
 * The Archive Service — the one thing Recall does with its hands.
 *
 * Everything else the product sells is software a family runs themselves.
 * This is the opposite: somebody comes to the house, takes away the shoebox
 * and the loose prints, scans them, and gives them back as an archive that
 * is theirs whatever happens to the subscription afterwards.
 *
 * THE FIGURES ARE THE OWNER'S, chosen on 17 Sep 2026: €450 covers 500
 * photographs and the visit, the files are the family's for life, one month
 * of Recall comes with it, and the €75 setup on the digital configuration is
 * waived. Anything past 500 is quoted rather than guessed at on a page, and
 * the page says so instead of leaving a family to find out.
 *
 * WHAT "FOR LIFE" MEANS HERE IS WRITTEN DOWN, because it is the sentence a
 * family will remember and the one most easily overpromised. The FILES are
 * theirs permanently — the export already builds exactly that, a folder of
 * photographs and a page that opens without internet or an account. Using
 * Recall on her screen stays the monthly service. Those are two different
 * promises and the page keeps them apart.
 */

const COPY = {
  fr: {
    eyebrow: "SERVICE D’ARCHIVAGE",
    title: "Nous venons chercher la boîte à chaussures",
    lead: "Les photos qui comptent le plus ne sont pas sur un téléphone. Elles sont dans un tiroir, dans une boîte, dans un album que plus personne n’ouvre. Nous venons les chercher, nous les numérisons, et elles vous reviennent sous forme d’archive.",
    back: "Retour",
    priceLabel: "TOUT COMPRIS",
    price: "€450",
    priceUnit: "une seule fois",
    priceNote: "500 photographies, la visite à domicile comprise. Au-delà de 500, nous établissons un devis — jamais une surprise sur votre facture.",
    stepsLabel: "COMMENT ÇA SE PASSE",
    steps: [
      { n: "01", name: "Nous venons chez vous", body: "Une visite à domicile, comprise dans le prix. Nous emportons les photos, les albums et les papiers que vous voulez garder." },
      { n: "02", name: "Nous numérisons tout", body: "Chaque photographie est numérisée avec soin, redressée et nommée. Les originaux vous reviennent intacts." },
      { n: "03", name: "Vous recevez vos archives", body: "Rangées en canaux, avec les dates et les lieux que vous nous donnez, prêtes à être ouvertes sur son écran." },
    ],
    includesLabel: "CE QUE VOUS RECEVEZ",
    includes: [
      "500 photographies numérisées",
      "La visite à domicile",
      "Vos fichiers, à vie",
      "Un mois de Recall, offert",
      "Pas de frais d’installation pour Recall sur votre propre écran",
    ],
    foreverLabel: "À VIE",
    foreverTitle: "Vos fichiers restent les vôtres.",
    foreverBody: "Les photographies numérisées vous appartiennent, définitivement. Vous les recevez comme un dossier ordinaire, avec une page qui s’ouvre sans internet et sans compte — même si vous arrêtez Recall un jour. Utiliser Recall sur son écran reste l’abonnement mensuel : ce sont deux choses différentes, et nous ne les mélangeons pas.",
    cta: "Demander une invitation",
    ctaNote: "Rien n’est facturé sur cette page. Une personne vous répond, et nous convenons d’une date.",
  },
  nl: {
    eyebrow: "ARCHIEFDIENST",
    title: "Wij komen de schoenendoos halen",
    lead: "De foto’s die het meest betekenen staan niet op een telefoon. Ze liggen in een lade, in een doos, in een album dat niemand nog opendoet. Wij komen ze halen, wij scannen ze, en je krijgt ze terug als een archief.",
    back: "Terug",
    priceLabel: "ALLES INBEGREPEN",
    price: "€450",
    priceUnit: "eenmalig",
    priceNote: "500 foto’s, huisbezoek inbegrepen. Boven de 500 maken we een offerte — nooit een verrassing op je factuur.",
    stepsLabel: "HOE HET GAAT",
    steps: [
      { n: "01", name: "Wij komen langs", body: "Een huisbezoek, in de prijs inbegrepen. We nemen de foto’s, albums en papieren mee die je wilt bewaren." },
      { n: "02", name: "Wij scannen alles", body: "Elke foto wordt zorgvuldig gescand, rechtgezet en benoemd. De originelen krijg je ongeschonden terug." },
      { n: "03", name: "Je krijgt je archief", body: "Geordend in kanalen, met de data en plaatsen die je ons geeft, klaar om op haar scherm te openen." },
    ],
    includesLabel: "WAT JE KRIJGT",
    includes: [
      "500 gescande foto’s",
      "Het huisbezoek",
      "Je bestanden, levenslang",
      "Eén maand Recall, cadeau",
      "Geen installatiekost voor Recall op je eigen scherm",
    ],
    foreverLabel: "LEVENSLANG",
    foreverTitle: "Je bestanden blijven van jou.",
    foreverBody: "De gescande foto’s zijn van jou, voorgoed. Je krijgt ze als een gewone map, met een pagina die opengaat zonder internet en zonder account — ook als je ooit met Recall stopt. Recall op haar scherm gebruiken blijft het maandelijkse abonnement: dat zijn twee verschillende dingen, en we halen ze niet door elkaar.",
    cta: "Vraag een uitnodiging aan",
    ctaNote: "Op deze pagina wordt niets aangerekend. Een mens antwoordt je, en we spreken een datum af.",
  },
  en: {
    eyebrow: "ARCHIVE SERVICE",
    title: "We come and collect the shoebox",
    lead: "The photographs that matter most are not on a phone. They are in a drawer, in a box, in an album nobody opens any more. We come and collect them, we scan them, and they come back to you as an archive.",
    back: "Back",
    priceLabel: "EVERYTHING INCLUDED",
    price: "€450",
    priceUnit: "one time",
    priceNote: "500 photographs, the home visit included. Past 500 we quote — never a surprise on your invoice.",
    stepsLabel: "HOW IT GOES",
    steps: [
      { n: "01", name: "We come to you", body: "A visit to the house, included in the price. We take away the photographs, albums and papers you want kept." },
      { n: "02", name: "We scan everything", body: "Every photograph scanned with care, straightened and named. The originals come back to you untouched." },
      { n: "03", name: "You get your archive", body: "Arranged into channels, with the dates and places you give us, ready to open on her screen." },
    ],
    includesLabel: "WHAT YOU GET",
    includes: [
      "500 photographs scanned",
      "The home visit",
      "Your files, for life",
      "One month of Recall, on us",
      "No setup fee for Recall on a screen you already have",
    ],
    foreverLabel: "FOR LIFE",
    foreverTitle: "Your files stay yours.",
    foreverBody: "The scanned photographs are yours, permanently. You get them as an ordinary folder, with a page that opens without internet and without an account — even if you stop Recall one day. Using Recall on her screen remains the monthly service: those are two different things, and we do not blur them.",
    cta: "Request an invitation",
    ctaNote: "Nothing is charged on this page. A person answers you, and we agree a date.",
  },
} as const;

export function ArchiveServicePage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <div className="site scroll-thin flex h-full flex-col overflow-y-auto">
      <PublicHeader />

      {/* Under the rule, aligned with the wordmark above it — the same place
          and the same size as on /pricing and /postcards. */}
      <div className="flex-none px-6 pt-6 md:px-14">
        <BackCircle label={t.back} />
      </div>

      <main className="mx-auto w-full max-w-[1080px] px-6 pb-16 pt-8 md:px-10">
        <div className="s-eyebrow">{t.eyebrow}</div>
        <h1
          style={{
            margin: "18px 0 0",
            font: "600 clamp(30px, 3.6vw, 48px)/1.12 Archivo, sans-serif",
            letterSpacing: "-.012em",
            maxWidth: "17ch",
            textWrap: "pretty",
          }}
        >
          {t.title}
          <span className="s-dot" />
        </h1>
        <p className="s-lead" style={{ maxWidth: "58ch" }}>
          {t.lead}
        </p>

        {/* The price sits high, because it is the first thing a family wants
            and burying it under three steps of explanation reads as evasion. */}
        <div
          className="s-card s-card--white mt-10 flex flex-wrap items-end justify-between gap-6"
          style={{ padding: "clamp(22px,2.6vw,32px)" }}
        >
          <div>
            <div className="s-mono">{t.priceLabel}</div>
            <p className="mt-3 flex items-baseline gap-2">
              <span
                style={{
                  font: "600 clamp(38px,4.4vw,56px)/1 Archivo, sans-serif",
                  letterSpacing: "-.02em",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {t.price}
              </span>
              <span className="text-[15px]" style={{ color: "rgba(var(--s-ink),.62)" }}>
                {t.priceUnit}
              </span>
            </p>
          </div>
          <p
            className="max-w-[46ch] text-[14.5px] leading-[1.6]"
            style={{ color: "rgba(var(--s-ink),.7)" }}
          >
            {t.priceNote}
          </p>
        </div>

        <section className="mt-14">
          <div className="s-mono">{t.stepsLabel}</div>
          <div className="s-grid mt-6" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
            {t.steps.map((s) => (
              <div key={s.n} className="s-card">
                <div
                  style={{
                    font: "300 30px/1 'Roboto Mono', monospace",
                    color: "var(--s-red)",
                    letterSpacing: "-.01em",
                  }}
                >
                  {s.n}
                </div>
                <h2 className="mt-4 text-[18px] font-semibold" style={{ letterSpacing: "-.005em" }}>
                  {s.name}
                </h2>
                <p className="mt-2 text-[14.5px] leading-[1.6]" style={{ color: "rgba(var(--s-ink),.7)" }}>
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="s-grid mt-14" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24 }}>
          <div>
            <div className="s-mono">{t.includesLabel}</div>
            <ul className="mt-5 flex list-none flex-col gap-3 p-0">
              {t.includes.map((line) => (
                <li key={line} className="flex gap-3 text-[15.5px] leading-[1.55]">
                  <span
                    aria-hidden
                    className="mt-[9px] size-1.5 flex-none rounded-full"
                    style={{ background: "var(--s-red)" }}
                  />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/*
            The promise, given its own surface and its own limits in the same
            breath. "For life" is the sentence a family will remember, so the
            paragraph that qualifies it sits inside the same card rather than
            in small print somewhere below.
          */}
          <div className="s-card s-card--white">
            <div className="s-mono">{t.foreverLabel}</div>
            <h2 className="mt-4 text-[21px] font-semibold" style={{ letterSpacing: "-.008em" }}>
              {t.foreverTitle}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65]" style={{ color: "rgba(var(--s-ink),.72)" }}>
              {t.foreverBody}
            </p>
          </div>
        </section>

        <div className="mt-14 flex flex-col items-start gap-4">
          <button type="button" className="s-btn s-btn--red" onClick={() => navigate("/request")}>
            {t.cta}
          </button>
          <p className="max-w-[56ch] text-[13px] leading-[1.6]" style={{ color: "rgba(var(--s-ink),.6)" }}>
            {t.ctaNote}
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
