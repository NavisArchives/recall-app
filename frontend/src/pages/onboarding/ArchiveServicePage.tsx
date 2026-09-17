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
 * This is the opposite: somebody comes to the house for half a day, digitises
 * the photographs, and — this is the part that is actually being sold — writes
 * down what the person in the room still remembers about them.
 *
 * THE ARGUMENT IS THE OWNER'S, given as finished copy on 17 Sep 2026, and the
 * page is built around its shape rather than around a feature list: a
 * photograph outlives the memory of it, so scanning alone preserves half of
 * what a family thinks it is preserving. "A photograph can tell someone what
 * happened. A story can let them understand it."
 *
 * THE PRICE SITS IN THE MIDDLE, not at the top. The first draft of this page
 * opened with €450 on the grounds that burying a price reads as evasion —
 * true of a subscription page, wrong here, where the figure answers a question
 * the reader has not asked yet. It comes after the argument for why a person
 * has to be in the room, which is what the €450 actually buys.
 *
 * THE FIGURES: €450 one time, a half-day at home, up to 500 photographs. A
 * bigger collection is no longer "quoted" — it has its own answer near the
 * foot, the studio workflow, which is a real alternative rather than a number
 * nobody can stand behind.
 *
 * WHAT "FOR LIFE" MEANS IS WRITTEN DOWN, because it is the sentence a family
 * will remember and the one most easily overpromised. The FILES are theirs
 * permanently — the export already builds exactly that, a folder of
 * photographs and a page that opens without internet or an account. Using
 * Recall on her screen stays the monthly service. Those are two different
 * promises and the page gives them their own section rather than small print.
 */

const COPY = {
  fr: {
    back: "Retour",
    eyebrow: "SERVICE D’ARCHIVAGE",
    title: "Les photographies ne sont que la moitié de l’histoire",
    survives: "Une photographie peut traverser cent ans.",
    questions: [
      "Mais qui était là ?",
      "Où a-t-elle été prise ?",
      "Pourquoi riaient-ils tous ?",
      "Qui est le petit garçon dans le coin ?",
    ],
    disappear: "Ce sont ces choses-là qui disparaissent en premier.",
    both: "Recall aide les familles à préserver les deux.",
    bothBody:
      "Nous venons chez vous avec tout le matériel nécessaire pour numériser les photographies qui comptent, et nous prenons le temps de recueillir les histoires, les noms, les lieux et les moments qui les entourent.",
    soThat: "Ainsi, dans des années, votre famille n’aura pas seulement la photographie.",
    stillKnow: "Elle saura encore ce qu’elle voulait dire.",
    cta: "Demander une séance d’archivage",

    sessionLabel: "UNE SÉANCE D’ARCHIVAGE PERSONNELLE",
    sessionTitle: "Nous venons à vous",
    sessionLead:
      "Vous n’avez rien à trier au préalable. Vous n’avez nulle part où vous déplacer. Et vous ne confiez vos photographies à personne.",
    sessionBody:
      "Nous apportons le matériel chez vous et nous passons une demi-journée avec vous, à parcourir les photographies à votre rythme.",
    sessionDoes: [
      "Nous les numérisons.",
      "Nous les organisons.",
      "Et, quand cela vous revient, nous recueillons l’histoire aussi.",
    ],
    quotes: [
      "« Ça, c’est ma sœur. »",
      "« C’était l’été où nous sommes allés en Espagne. »",
      "« C’était notre premier appartement. »",
      "« C’était le dernier Noël avant que papa tombe malade. »",
    ],
    quotesAfter: "Ces détails font partie de l’archive.",
    quotesWhy:
      "Parce que préserver une photographie sans préserver la mémoire qui l’entoure, ce n’est faire que la moitié du travail.",

    stepsLabel: "DE LA PHOTOGRAPHIE À L’ARCHIVE VIVANTE",
    steps: [
      {
        n: "01",
        name: "Nous numérisons",
        body: "Nous numérisons avec soin les photographies qui comptent le plus, chez vous.",
        note: "Vos originaux restent chez vous.",
      },
      {
        n: "02",
        name: "Nous préservons le contexte",
        body: "En les parcourant, nous recueillons ce dont vous vous souvenez — les noms, les dates, les lieux, les liens et les histoires.",
        note: "Ce qui donne son sens à une photographie.",
      },
      {
        n: "03",
        name: "Nous construisons l’archive",
        body: "Tout est organisé en une archive Recall personnelle, prête à être enrichie par la famille et à être rouverte sur son écran par celle à qui elle appartient.",
        note: null,
      },
    ],

    preserveLabel: "CE QUE NOUS PRÉSERVONS",
    preserve: [
      { name: "PHOTOGRAPHIES", body: "Les images elles-mêmes, numérisées avec soin." },
      { name: "PERSONNES", body: "Les noms, les liens et les personnes qui y apparaissent." },
      { name: "LIEUX", body: "Les maisons, les villes, les vacances et les endroits où la vie s’est passée." },
      { name: "DATES", body: "Les moments et les années qui donnent à une photographie sa place dans le temps." },
      { name: "HISTOIRES", body: "Les détails que seule une personne qui était là peut raconter." },
      {
        name: "SOUVENIRS",
        body: "Le sens derrière la photographie — pourquoi elle comptait, et pourquoi elle devrait compter encore.",
      },
    ],
    preserveClose: [
      "Une photographie peut dire à quelqu’un ce qui s’est passé.",
      "Une histoire lui permet de le comprendre.",
    ],

    priceLabel: "TOUT COMPRIS",
    price: "€450",
    priceUnit: "une seule fois",
    priceNote: "Une demi-journée d’archivage personnel à domicile, jusqu’à 500 photographies comprises.",
    includes: [
      { name: "VISITE À DOMICILE", body: "Nous venons chez vous avec tout le nécessaire." },
      { name: "JUSQU’À 500 PHOTOGRAPHIES", body: "Numérisées et organisées pendant la séance." },
      { name: "PRÉSERVATION DES HISTOIRES", body: "Noms, lieux, dates et souvenirs recueillis en chemin." },
      {
        name: "MISE EN FORME PERSONNELLE",
        body: "Nous vous aidons à transformer une collection de photographies en une archive qui a du sens.",
      },
      { name: "VOS ORIGINAUX RESTENT CHEZ VOUS", body: "Rien ne doit quitter votre maison." },
      {
        name: "VOS FICHIERS, À VIE",
        body: "Vous recevez vos photographies sous forme de fichiers ordinaires, à garder, copier et déplacer où vous voulez.",
      },
      { name: "UN MOIS DE RECALL", body: "Votre premier mois d’archive vivante est compris." },
      {
        name: "PAS DE FRAIS D’INSTALLATION",
        body: "Poursuivez avec Recall sur un écran que vous avez déjà, sans frais d’installation supplémentaires.",
      },
    ],

    ownLabel: "VOS PHOTOGRAPHIES SONT LES VÔTRES. TOUJOURS.",
    own: ["Recall est un service.", "Votre archive familiale, non."],
    ownBody:
      "À la fin de la séance, vous recevez vos photographies numérisées sous forme de fichiers ordinaires, à garder définitivement. Vous pouvez les copier, les déplacer, les sauvegarder ou les utiliser ailleurs. Si vous arrêtez Recall un jour, vos fichiers restent les vôtres.",
    ownClose: "Nous préservons l’archive. Vous gardez les souvenirs.",

    memoryLabel: "CELUI QUI S’EN SOUVIENT FAIT PARTIE DE L’ARCHIVE",
    memory: [
      "Certaines des informations les plus importantes sur une photographie ne pourront jamais être retrouvées à partir de l’image elle-même.",
      "Elles vivent dans la mémoire de quelqu’un.",
      "C’est pourquoi nous ne nous contentons pas de scanner des photographies et de vous laisser un dossier de fichiers.",
    ],
    memoryDoes: [
      "Nous nous asseyons avec vous.",
      "Nous écoutons.",
      "Et nous préservons ce dont vous vous souvenez encore.",
    ],
    memoryBecause: "Parce qu’un jour, quelqu’un regardera cette photographie et demandera :",
    memoryQuestion: "« Qui sont-ils ? »",
    memoryAnswer: "Et la réponse devrait encore être là.",

    bannerA: "LA PHOTOGRAPHIE NOUS SURVIVRA PEUT-ÊTRE.",
    bannerB: "L’HISTOIRE N’EST PAS OBLIGÉE DE DISPARAÎTRE AVEC NOUS.",

    studioLabel: "VOUS PRÉFÉREZ TOUT NOUS CONFIER ?",
    studioBody:
      "Pour les archives plus importantes, nous pouvons aussi organiser un enlèvement et un travail en atelier. Vous nous apportez les photographies, ou nous venons les chercher ; nous les numérisons séparément et nous vous rendons les originaux une fois l’archive terminée.",

    finalTitle: "Prêt à préserver ce qui compte ?",
    finalLines: [
      "Donnez-nous un après-midi.",
      "Sortez les photographies.",
      "Nous vous aiderons à en faire quelque chose que votre famille pourra garder, comprendre et retrouver.",
    ],
    finalNote:
      "Rien n’est facturé lorsque vous envoyez une demande. Une personne vous contacte, répond à vos questions et convient d’une date avec vous.",
  },

  nl: {
    back: "Terug",
    eyebrow: "ARCHIEFDIENST",
    title: "De foto’s zijn maar de helft van het verhaal",
    survives: "Een foto kan honderd jaar meegaan.",
    questions: [
      "Maar wie was erbij?",
      "Waar is ze genomen?",
      "Waarom lachte iedereen?",
      "Wie is dat jongetje in de hoek?",
    ],
    disappear: "Dat zijn de dingen die het eerst verdwijnen.",
    both: "Recall helpt families om allebei te bewaren.",
    bothBody:
      "Wij komen bij je thuis met alles wat nodig is om de foto’s te digitaliseren die ertoe doen, en we nemen de tijd om de verhalen, namen, plaatsen en momenten erachter vast te leggen.",
    soThat: "Zo heeft je familie over jaren niet alleen de foto.",
    stillKnow: "Ze weten dan nog altijd wat ze betekende.",
    cta: "Vraag een archiefsessie aan",

    sessionLabel: "EEN PERSOONLIJKE ARCHIEFSESSIE",
    sessionTitle: "Wij komen naar jou",
    sessionLead:
      "Je hoeft vooraf niets uit te zoeken. Je hoeft nergens naartoe. En je hoeft je foto’s aan niemand af te geven.",
    sessionBody:
      "Wij brengen de apparatuur mee naar je huis en nemen een halve dag de tijd met jou, om de foto’s op jouw tempo door te nemen.",
    sessionDoes: [
      "Wij digitaliseren ze.",
      "Wij ordenen ze.",
      "En als het je te binnen schiet, leggen we ook het verhaal vast.",
    ],
    quotes: [
      "“Dat is mijn zus.”",
      "“Dat was de zomer dat we naar Spanje gingen.”",
      "“Dit was ons eerste appartement.”",
      "“Dat was de laatste kerst voor papa ziek werd.”",
    ],
    quotesAfter: "Die details worden deel van het archief.",
    quotesWhy: "Want een foto bewaren zonder de herinnering eromheen te bewaren, is maar het halve werk.",

    stepsLabel: "VAN FOTO NAAR LEVEND ARCHIEF",
    steps: [
      {
        n: "01",
        name: "Wij digitaliseren",
        body: "We digitaliseren zorgvuldig de foto’s die het meest betekenen, bij jou thuis.",
        note: "Je originelen blijven bij jou.",
      },
      {
        n: "02",
        name: "Wij bewaren de context",
        body: "Terwijl we ze doornemen, leggen we vast wat jij je herinnert — namen, data, plaatsen, banden en verhalen.",
        note: "De dingen die een foto betekenis geven.",
      },
      {
        n: "03",
        name: "Wij bouwen het archief",
        body: "Alles wordt geordend tot een persoonlijk Recall-archief, klaar voor de familie om verder aan te bouwen en voor degene van wie het is om weer te openen op haar scherm.",
        note: null,
      },
    ],

    preserveLabel: "WAT WIJ BEWAREN",
    preserve: [
      { name: "FOTO’S", body: "De beelden zelf, zorgvuldig gedigitaliseerd." },
      { name: "MENSEN", body: "Namen, banden en de mensen die erop staan." },
      { name: "PLAATSEN", body: "De huizen, steden, vakanties en plekken waar het leven gebeurde." },
      { name: "DATA", body: "De momenten en jaren die een foto haar plaats in de tijd geven." },
      { name: "VERHALEN", body: "De details die alleen iemand die erbij was kan vertellen." },
      {
        name: "HERINNERINGEN",
        body: "De betekenis achter de foto — waarom ze ertoe deed, en waarom ze dat moet blijven doen.",
      },
    ],
    preserveClose: [
      "Een foto kan iemand vertellen wat er gebeurd is.",
      "Een verhaal laat het hem begrijpen.",
    ],

    priceLabel: "ALLES INBEGREPEN",
    price: "€450",
    priceUnit: "eenmalig",
    priceNote: "Een halve dag persoonlijke archiefsessie bij jou thuis, tot 500 foto’s inbegrepen.",
    includes: [
      { name: "HUISBEZOEK", body: "Wij komen naar jou met alles wat nodig is." },
      { name: "TOT 500 FOTO’S", body: "Gedigitaliseerd en geordend tijdens de sessie." },
      { name: "VERHALEN BEWAARD", body: "Namen, plaatsen, data en herinneringen die onderweg worden vastgelegd." },
      {
        name: "PERSOONLIJKE ORDENING",
        body: "Wij helpen van een stapel foto’s een archief met betekenis te maken.",
      },
      { name: "JE ORIGINELEN BLIJVEN BIJ JOU", body: "Niets hoeft je huis te verlaten." },
      {
        name: "JE BESTANDEN, LEVENSLANG",
        body: "Je krijgt je foto’s als gewone digitale bestanden die je kunt bewaren, kopiëren en meenemen waarheen je wilt.",
      },
      { name: "ÉÉN MAAND RECALL", body: "Je eerste maand levend archief is inbegrepen." },
      {
        name: "GEEN INSTALLATIEKOST",
        body: "Ga verder met Recall op een scherm dat je al hebt, zonder extra installatiekost.",
      },
    ],

    ownLabel: "JE FOTO’S ZIJN VAN JOU. ALTIJD.",
    own: ["Recall is een dienst.", "Je familiearchief niet."],
    ownBody:
      "Als de sessie klaar is, krijg je je gescande foto’s als gewone bestanden die je voorgoed houdt. Je kunt ze kopiëren, verplaatsen, back-uppen of elders gebruiken. Stop je ooit met Recall, dan blijven je bestanden van jou.",
    ownClose: "Wij bewaren het archief. Jij houdt de herinneringen.",

    memoryLabel: "WIE HET ZICH HERINNERT, HOORT BIJ HET ARCHIEF",
    memory: [
      "Sommige van de belangrijkste dingen over een foto kun je nooit uit het beeld zelf terughalen.",
      "Ze leven in iemands geheugen.",
      "Daarom scannen we niet zomaar foto’s en laten we je niet achter met een map vol bestanden.",
    ],
    memoryDoes: ["Wij gaan bij je zitten.", "Wij luisteren.", "En wij bewaren wat jij je nog herinnert."],
    memoryBecause: "Want op een dag kijkt iemand naar die foto en vraagt:",
    memoryQuestion: "“Wie zijn dat?”",
    memoryAnswer: "En het antwoord zou er nog moeten zijn.",

    bannerA: "DE FOTO OVERLEEFT ONS MISSCHIEN.",
    bannerB: "HET VERHAAL HOEFT NIET MET ONS TE VERDWIJNEN.",

    studioLabel: "LIEVER ALLES AAN ONS OVERLATEN?",
    studioBody:
      "Voor grotere archieven kunnen we ook ophalen en in ons atelier werken. Je brengt de foto’s naar ons of wij halen ze op; we digitaliseren ze apart en bezorgen de originelen terug zodra het archief klaar is.",

    finalTitle: "Klaar om te bewaren wat telt?",
    finalLines: [
      "Geef ons een namiddag.",
      "Haal de foto’s boven.",
      "Wij helpen er iets van maken dat je familie kan houden, begrijpen en terugvinden.",
    ],
    finalNote:
      "Er wordt niets aangerekend wanneer je een aanvraag stuurt. Een mens neemt contact op, beantwoordt je vragen en spreekt een datum met je af.",
  },

  en: {
    back: "Back",
    eyebrow: "ARCHIVE SERVICE",
    title: "The photographs are only half the story",
    survives: "A photograph can survive for a hundred years.",
    questions: [
      "But who was there?",
      "Where was it taken?",
      "Why was everyone laughing?",
      "Who is the little boy standing in the corner?",
    ],
    disappear: "Those are the things that disappear first.",
    both: "Recall helps families preserve both.",
    bothBody:
      "We come to your home with everything needed to digitise the photographs that matter, and we spend the time to capture the stories, names, places and moments behind them.",
    soThat: "So years from now, your family doesn’t just have the photograph.",
    stillKnow: "They still know what it meant.",
    cta: "Request an archive session",

    sessionLabel: "A PERSONAL ARCHIVE SESSION",
    sessionTitle: "We come to you",
    sessionLead:
      "You don’t need to sort everything first. You don’t need to travel anywhere. And you don’t need to hand your photographs over to a stranger.",
    sessionBody:
      "We bring the equipment to your home and spend a half-day with you, working through the photographs at your own pace.",
    sessionDoes: [
      "We digitise them.",
      "We organise them.",
      "And, when you remember, we capture the story too.",
    ],
    quotes: [
      "“That’s my sister.”",
      "“This was the summer we went to Spain.”",
      "“This was our first apartment.”",
      "“That was the last Christmas before Dad got sick.”",
    ],
    quotesAfter: "Those details become part of the archive.",
    quotesWhy:
      "Because preserving a photograph without preserving the memory around it is only half the job.",

    stepsLabel: "FROM PHOTOGRAPH TO LIVING ARCHIVE",
    steps: [
      {
        n: "01",
        name: "We digitise",
        body: "We carefully digitise the photographs that matter most, right there in your home.",
        note: "Your original photographs stay with you.",
      },
      {
        n: "02",
        name: "We preserve the context",
        body: "As we work through them, we capture the details you remember — names, dates, places, relationships and stories.",
        note: "The things that make a photograph mean something.",
      },
      {
        n: "03",
        name: "We build the archive",
        body: "Everything is organised into a personal Recall archive, ready for your family to keep building and for the person it belongs to to reach again on their screen.",
        note: null,
      },
    ],

    preserveLabel: "WHAT WE PRESERVE",
    preserve: [
      { name: "PHOTOGRAPHS", body: "The images themselves, carefully digitised." },
      { name: "PEOPLE", body: "Names, relationships and the people who appear in them." },
      { name: "PLACES", body: "The homes, cities, holidays and places where life happened." },
      { name: "DATES", body: "The moments and years that give a photograph its place in time." },
      { name: "STORIES", body: "The details that only someone who was there can tell." },
      {
        name: "MEMORIES",
        body: "The meaning behind the photograph — why it mattered, and why it should still matter later.",
      },
    ],
    preserveClose: [
      "A photograph can tell someone what happened.",
      "A story can let them understand it.",
    ],

    priceLabel: "EVERYTHING INCLUDED",
    price: "€450",
    priceUnit: "one time",
    priceNote: "A half-day personal archive session at home, including up to 500 photographs.",
    includes: [
      { name: "HOME VISIT", body: "We come to you with everything needed." },
      { name: "UP TO 500 PHOTOGRAPHS", body: "Digitised and organised during the session." },
      { name: "STORY PRESERVATION", body: "Names, places, dates and memories captured along the way." },
      {
        name: "PERSONAL CURATION",
        body: "We help turn a collection of photographs into a meaningful archive.",
      },
      { name: "YOUR ORIGINALS STAY WITH YOU", body: "Nothing needs to leave your home." },
      {
        name: "YOUR DIGITAL FILES, FOR LIFE",
        body: "You receive your photographs as ordinary digital files you can keep, copy and move wherever you want.",
      },
      { name: "ONE MONTH OF RECALL", body: "Your first month of the living archive is included." },
      {
        name: "NO DIGITAL SETUP FEE",
        body: "Continue Recall on a screen you already have without an additional setup fee.",
      },
    ],

    ownLabel: "YOUR PHOTOGRAPHS ARE YOURS. ALWAYS.",
    own: ["Recall is a service.", "Your family archive is not."],
    ownBody:
      "When the session is finished, you receive your scanned photographs as ordinary files you can keep permanently. You can copy them, move them, back them up or use them elsewhere. If you stop using Recall one day, your files remain yours.",
    ownClose: "We preserve the archive. You keep the memories.",

    memoryLabel: "THE PERSON WHO REMEMBERS IT IS PART OF THE ARCHIVE",
    memory: [
      "Some of the most important information about a photograph can never be recovered from the image itself.",
      "It lives in someone’s memory.",
      "That’s why we don’t simply scan photographs and leave you with a folder full of files.",
    ],
    memoryDoes: ["We sit with you.", "We listen.", "And we preserve what you still remember."],
    memoryBecause: "Because one day, someone may look at that photograph and ask:",
    memoryQuestion: "“Who are they?”",
    memoryAnswer: "And the answer should still be there.",

    bannerA: "THE PHOTOGRAPH MAY OUTLIVE US.",
    bannerB: "THE STORY DOESN’T HAVE TO DISAPPEAR WITH US.",

    studioLabel: "PREFER TO LEAVE EVERYTHING WITH US?",
    studioBody:
      "For larger archives, we can also arrange a collection and studio-based workflow. You can bring the photographs to us, or we can collect them from you, digitise them separately and return the originals once the archive is complete.",

    finalTitle: "Ready to preserve what matters?",
    finalLines: [
      "Give us an afternoon.",
      "Bring out the photographs.",
      "We’ll help turn them into something your family can keep, understand and reach again.",
    ],
    finalNote:
      "Nothing is charged when you send a request. A person will contact you, answer your questions and agree a date with you.",
  },
} as const;

/** A section with the house rule above it and the house rhythm inside it. */
function Band({ children }: { children: React.ReactNode }) {
  return (
    <section className="s-rule">
      <div className="s-wrap s-section">{children}</div>
    </section>
  );
}

/** Two or more columns that collapse to one, at the page's own gutter. */
function Split({ min = 300, children }: { min?: number; children: React.ReactNode }) {
  return (
    <div
      className="s-grid"
      style={{
        gridTemplateColumns: `repeat(auto-fit,minmax(${min}px,1fr))`,
        gap: "clamp(26px,3.6vw,52px)",
      }}
    >
      {children}
    </div>
  );
}

/** The red dot that opens a short list — the site's own bullet. */
function Dotted({ lines, size = 17 }: { lines: readonly string[]; size?: number }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {lines.map((line) => (
        <li
          key={line}
          className="flex gap-3 leading-[1.45]"
          style={{ fontSize: size, letterSpacing: "-.005em" }}
        >
          <span
            aria-hidden
            className="size-1.5 flex-none rounded-full"
            style={{ background: "var(--s-red)", marginTop: size * 0.62 }}
          />
          {line}
        </li>
      ))}
    </ul>
  );
}

export function ArchiveServicePage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];

  const ask = () => navigate("/request");

  return (
    <div className="site scroll-thin flex h-full flex-col overflow-y-auto">
      <PublicHeader />

      <div className="flex-none px-6 pt-6 md:px-14">
        <BackCircle label={t.back} />
      </div>

      <main className="flex-1">
        {/* ── the argument ─────────────────────────────────────────────── */}
        <section
          className="s-wrap"
          style={{ paddingTop: "clamp(26px,3.4vw,52px)", paddingBottom: "clamp(56px,7vw,96px)" }}
        >
          <div className="s-eyebrow">{t.eyebrow}</div>
          <h1 className="s-h2" style={{ maxWidth: "20ch" }}>
            {t.title}
            <span className="s-dot" />
          </h1>

          <div className="mt-10">
            <Split min={320}>
              <div>
                <p className="s-lead" style={{ margin: 0, maxWidth: "34ch" }}>
                  {t.survives}
                </p>

                {/*
                  The four questions are the whole message, so they are set as a
                  list under a rule rather than folded into a paragraph. A
                  reader who takes in only this block has taken in the page.
                */}
                <ul
                  className="m-0 mt-7 flex list-none flex-col gap-3 p-0"
                  style={{
                    borderLeft: "1px solid rgba(var(--s-ink),.22)",
                    paddingLeft: "clamp(18px,2vw,28px)",
                  }}
                >
                  {t.questions.map((q) => (
                    <li
                      key={q}
                      style={{
                        font: "400 clamp(18px,1.9vw,23px)/1.35 Archivo, sans-serif",
                        letterSpacing: "-.01em",
                        textWrap: "pretty",
                      }}
                    >
                      {q}
                    </li>
                  ))}
                </ul>

                <p
                  className="mt-7 text-[17px] leading-[1.6]"
                  style={{ color: "var(--s-red)", maxWidth: "36ch" }}
                >
                  {t.disappear}
                </p>
              </div>

              <div>
                <p
                  style={{
                    margin: 0,
                    font: "600 clamp(22px,2.3vw,29px)/1.28 Archivo, sans-serif",
                    letterSpacing: "-.012em",
                    maxWidth: "22ch",
                    textWrap: "pretty",
                  }}
                >
                  {t.both}
                </p>
                <p className="s-lead s-lead--16" style={{ maxWidth: "50ch" }}>
                  {t.bothBody}
                </p>
                <p
                  className="mt-6 text-[16px] leading-[1.6]"
                  style={{ color: "rgba(var(--s-ink),.72)", maxWidth: "46ch" }}
                >
                  {t.soThat}
                </p>
                <p className="mt-2 text-[17px] font-medium leading-[1.5]" style={{ maxWidth: "40ch" }}>
                  {t.stillKnow}
                </p>

                <button type="button" className="s-btn s-btn--red mt-8" onClick={ask}>
                  {t.cta}
                </button>
              </div>
            </Split>
          </div>
        </section>

        {/* ── the session, and the sentences said during it ─────────────── */}
        <Band>
          <Split min={330}>
            <div>
              <div className="s-mono">{t.sessionLabel}</div>
              <h2 className="s-h2 s-h2--mid" style={{ maxWidth: "14ch" }}>
                {t.sessionTitle}
                <span className="s-dot" />
              </h2>
              <p className="s-lead" style={{ maxWidth: "46ch" }}>
                {t.sessionLead}
              </p>
              <p className="s-lead s-lead--16" style={{ maxWidth: "46ch" }}>
                {t.sessionBody}
              </p>
              <div className="mt-7">
                <Dotted lines={t.sessionDoes} />
              </div>
            </div>

            {/*
              The four sentences a family actually says in the room. They are
              the demonstration on this page — there is no screenshot that can
              show what is being bought, and these can.
            */}
            <div>
              <div className="flex flex-col gap-3">
                {t.quotes.map((quote) => (
                  <p
                    key={quote}
                    className="s-card s-card--white"
                    style={{
                      margin: 0,
                      padding: "clamp(15px,1.7vw,21px) clamp(18px,2vw,26px)",
                      font: "italic 400 clamp(16px,1.7vw,19px)/1.45 Roboto, sans-serif",
                      color: "rgba(var(--s-ink),.82)",
                    }}
                  >
                    {quote}
                  </p>
                ))}
              </div>
              <p className="mt-7 text-[17px] font-medium leading-[1.5]">{t.quotesAfter}</p>
              <p
                className="mt-2 text-[15.5px] leading-[1.6]"
                style={{ color: "rgba(var(--s-ink),.7)", maxWidth: "44ch" }}
              >
                {t.quotesWhy}
              </p>
            </div>
          </Split>
        </Band>

        {/* ── the three steps ──────────────────────────────────────────── */}
        <Band>
          <div className="s-mono">{t.stepsLabel}</div>
          <div
            className="s-grid mt-8"
            style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20 }}
          >
            {t.steps.map((step) => (
              <div key={step.n} className="s-card flex flex-col">
                <div
                  style={{
                    font: "300 34px/1 'Roboto Mono', monospace",
                    color: "var(--s-red)",
                    letterSpacing: "-.01em",
                  }}
                >
                  {step.n}
                </div>
                <h3 className="mt-5 text-[19px] font-semibold" style={{ letterSpacing: "-.008em" }}>
                  {step.name}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.6]" style={{ color: "rgba(var(--s-ink),.72)" }}>
                  {step.body}
                </p>
                {step.note && (
                  <p
                    className="mt-auto pt-5 text-[13.5px] leading-[1.5]"
                    style={{ color: "rgba(var(--s-ink),.6)" }}
                  >
                    {step.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Band>

        {/* ── what we preserve ─────────────────────────────────────────── */}
        <Band>
          <div className="s-mono">{t.preserveLabel}</div>
          <div
            className="s-grid mt-8"
            style={{ gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 20 }}
          >
            {t.preserve.map((item) => (
              <div key={item.name} className="s-card">
                <div className="s-label" style={{ color: "var(--s-red)" }}>
                  {item.name}
                </div>
                <p className="mt-3 text-[15px] leading-[1.6]" style={{ color: "rgba(var(--s-ink),.72)" }}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-1.5">
            {t.preserveClose.map((line, i) => (
              <p
                key={line}
                style={{
                  margin: 0,
                  font: "600 clamp(21px,2.2vw,28px)/1.3 Archivo, sans-serif",
                  letterSpacing: "-.012em",
                  maxWidth: "26ch",
                  color: i === 1 ? "var(--s-red)" : undefined,
                  textWrap: "pretty",
                }}
              >
                {line}
              </p>
            ))}
          </div>
        </Band>

        {/* ── the price, once the argument for it has been made ─────────── */}
        <Band>
          <div
            className="s-card s-card--white flex flex-wrap items-end justify-between gap-6"
            style={{ padding: "clamp(24px,2.8vw,36px)" }}
          >
            <div>
              <div className="s-mono">{t.priceLabel}</div>
              <p className="flex items-baseline gap-2.5" style={{ margin: "12px 0 0" }}>
                <span
                  style={{
                    font: "600 clamp(42px,5vw,64px)/1 Archivo, sans-serif",
                    letterSpacing: "-.025em",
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
            <p className="max-w-[44ch] text-[15px] leading-[1.6]" style={{ color: "rgba(var(--s-ink),.72)" }}>
              {t.priceNote}
            </p>
          </div>

          <div
            className="s-grid mt-7"
            style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "20px 34px" }}
          >
            {t.includes.map((item) => (
              <div key={item.name} className="flex gap-3.5">
                <span
                  aria-hidden
                  className="mt-[7px] size-1.5 flex-none rounded-full"
                  style={{ background: "var(--s-red)" }}
                />
                <div>
                  <div className="s-label" style={{ letterSpacing: "0.14em" }}>
                    {item.name}
                  </div>
                  <p className="mt-1.5 text-[14.5px] leading-[1.55]" style={{ color: "rgba(var(--s-ink),.7)" }}>
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Band>

        {/* ── who owns what, in its own section rather than small print ── */}
        <Band>
          <div className="s-mono">{t.ownLabel}</div>
          <div className="mt-7">
            <Split>
              <div>
                {t.own.map((line, i) => (
                  <p
                    key={line}
                    style={{
                      margin: i ? "6px 0 0" : 0,
                      font: "600 clamp(22px,2.4vw,30px)/1.25 Archivo, sans-serif",
                      letterSpacing: "-.015em",
                      color: i === 1 ? "var(--s-red)" : undefined,
                    }}
                  >
                    {line}
                  </p>
                ))}
              </div>
              <div>
                <p className="s-lead s-lead--16" style={{ margin: 0, maxWidth: "52ch" }}>
                  {t.ownBody}
                </p>
                <p className="mt-5 text-[17px] font-medium leading-[1.5]">{t.ownClose}</p>
              </div>
            </Split>
          </div>
        </Band>

        {/* ── why a person has to be in the room ───────────────────────── */}
        <Band>
          <div className="s-mono">{t.memoryLabel}</div>
          <div className="mt-7">
            <Split>
              <div className="flex flex-col gap-4">
                {t.memory.map((line) => (
                  <p
                    key={line}
                    className="text-[16.5px] leading-[1.65]"
                    style={{ color: "rgba(var(--s-ink),.76)", maxWidth: "48ch" }}
                  >
                    {line}
                  </p>
                ))}
              </div>

              <div>
                <Dotted lines={t.memoryDoes} size={18} />

                <p
                  className="mt-8 text-[15.5px] leading-[1.6]"
                  style={{ color: "rgba(var(--s-ink),.7)", maxWidth: "44ch" }}
                >
                  {t.memoryBecause}
                </p>
                <p
                  style={{
                    margin: "12px 0 0",
                    font: "italic 400 clamp(24px,2.6vw,34px)/1.25 Archivo, sans-serif",
                    letterSpacing: "-.015em",
                  }}
                >
                  {t.memoryQuestion}
                </p>
                <p className="mt-4 text-[17px] font-medium leading-[1.5]" style={{ color: "var(--s-red)" }}>
                  {t.memoryAnswer}
                </p>
              </div>
            </Split>
          </div>
        </Band>

        {/* ── the page's one raised voice ──────────────────────────────── */}
        <section className="s-rule">
          <div
            className="s-wrap"
            style={{ paddingTop: "clamp(64px,8vw,116px)", paddingBottom: "clamp(64px,8vw,116px)" }}
          >
            <p
              style={{
                margin: 0,
                font: "400 11px/1 'Roboto Mono', monospace",
                letterSpacing: "0.22em",
                color: "rgba(var(--s-ink),.5)",
              }}
            >
              {t.bannerA}
            </p>
            {/* The second line is the one that carries the offer, so it is the
                one that takes the size and the red. */}
            <p
              style={{
                margin: "18px 0 0",
                font: "600 clamp(28px,4vw,54px)/1.12 Archivo, sans-serif",
                letterSpacing: "-.02em",
                maxWidth: "20ch",
                textWrap: "pretty",
              }}
            >
              {t.bannerB}
            </p>
          </div>
        </section>

        {/* ── the bigger collection ────────────────────────────────────── */}
        <Band>
          <div className="s-card" style={{ background: "rgba(var(--s-ink),.035)" }}>
            <div className="s-label" style={{ color: "var(--s-red)" }}>
              {t.studioLabel}
            </div>
            <p
              className="mt-4 max-w-[68ch] text-[15.5px] leading-[1.65]"
              style={{ color: "rgba(var(--s-ink),.74)" }}
            >
              {t.studioBody}
            </p>
          </div>
        </Band>

        {/* ── the ask ──────────────────────────────────────────────────── */}
        <Band>
          <h2 className="s-h2 s-h2--tight" style={{ maxWidth: "18ch" }}>
            {t.finalTitle}
            <span className="s-dot" />
          </h2>
          <div className="mt-8 flex flex-col gap-2">
            {t.finalLines.map((line, i) => (
              <p
                key={line}
                className="leading-[1.5]"
                style={{
                  margin: 0,
                  fontSize: i === 2 ? 17 : 19,
                  color: i === 2 ? "rgba(var(--s-ink),.74)" : undefined,
                  maxWidth: "44ch",
                  textWrap: "pretty",
                }}
              >
                {line}
              </p>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start gap-4">
            <button type="button" className="s-btn s-btn--red" onClick={ask}>
              {t.cta}
            </button>
            <p className="max-w-[58ch] text-[13px] leading-[1.6]" style={{ color: "rgba(var(--s-ink),.6)" }}>
              {t.finalNote}
            </p>
          </div>
        </Band>
      </main>

      <PublicFooter />
    </div>
  );
}
