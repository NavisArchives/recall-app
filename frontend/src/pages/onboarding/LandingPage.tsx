import { Link, useNavigate } from "react-router-dom";
import { LANGS, useLang, type Lang } from "@/lib/publicLang";
import { SELLER, sellerRegion } from "@/lib/seller";
import "./site.css";
import { Wordmark as SharedWordmark } from "@/components/Wordmark";

/**
 * The front door — "Recall Website.dc.html" (Claude Design project
 * 6d67cd0d, 17 Sep 2026), rebuilt section for section.
 *
 * Twelve sections and a nav, in the design's order and measures: a light
 * page (the sign-in door behind it stays dark), Archivo for the headings,
 * Roboto for the reading, Roboto Mono for every label, the red dot as the
 * one accent. Where the design drew a product state — the channel card on
 * the wall, the shelf, the postcards — it is drawn here the same way, as a
 * picture of the product, never as live data.
 *
 * Two things differ from the design file on purpose, both the owner's own
 * later calls: the pricing section carries the two configurations and the
 * prices decided on 17 Sep, in the design's layout rather than the mock's
 * €49 / €390 / ~€20; and the footer carries the legal links and the seller
 * line every public page owes (WER XII.6) beside the design's own.
 *
 * WHAT THE PRICES SAY, AND WHY THEY SIT WHERE THEY DO. The one-time setup
 * is what actually differs between the two — €75 on a screen you already
 * have, €490 with the Dock in the box — so it is the big number on each
 * card. The €25 a month is the same either way, so it is stated ONCE, in
 * the bar under the pair. It used to be the headline on both cards and in
 * the bar, which printed the same figure three times and hid the one number
 * a family is actually choosing between.
 *
 * Every string exists in both languages (public pages are bilingual since
 * 28 Aug); the design only wrote the English, so the Dutch is the Flemish a
 * family in Bruges would read.
 */

const IMG = {
  geraldine8: "/site/geraldine-8.jpg",
  geraldine7: "/site/geraldine-7.jpg",
  geraldine11: "/site/geraldine-11.jpg",
  christine: "/site/christine-window.jpg",
  sicily: "/site/sicily.jpg",
} as const;

const COPY = {
  fr: {
    tagline: "Une archive vivante",
    nav: { how: "Comment ça marche", privacy: "Confidentialité", postcards: "Cartes postales", pricing: "Prix", signIn: "Se connecter" },
    hero: {
      title: "Un monde numérique encore à leur portée",
      lead: "Recall donne aux personnes touchées par un déclin cognitif un accès simple aux gens, aux souvenirs et aux informations qui comptent — sur un écran à la maison, rassemblés par les personnes qui les connaissent.",
      request: "Demander une invitation",
      how: "Voir comment ça marche",
      mono: ["FAIT POUR UNE SEULE PERSONNE.", "COMPOSÉ PAR CEUX QUI L’AIMENT."],
      slot: "un vrai salon — l’écran Recall au mur",
      channel: "CANAL",
      ofNine: "4 SUR 9",
      cardOpens: "UNE CARTE OUVRE UN CANAL",
    },
    problem: {
      eyebrow: "LE PROBLÈME",
      title: "Les interfaces d’aujourd’hui supposent qu’on se souvient comment naviguer.",
      lead: "Le déclin cognitif rend le chemin vers l’information plus difficile — même quand l’information, elle, est toujours là. Quelqu’un se souvient d’une fille, d’une chanson préférée ou d’un endroit familier, mais pas :",
      steps: ["QU’EST-CE QUE JE VEUX ?", "OÙ EST-CE ?", "QUEL APPAREIL ?", "QUELLE APP ?", "COMMENT Y ALLER ?"],
      statement: ["L’information existe toujours.", "C’est l’accès qui casse"],
    },
    what: {
      eyebrow: "RECALL",
      title: "Une archive personnelle, rendue accessible.",
      flow: "LA FAMILLE → RECALL → LA PERSONNE",
      lead: "Recall réunit les souvenirs et les informations numériques d’une famille dans une seule archive personnelle. Photos, vidéos, voix, récits, personnes, instructions et plus encore sont rangés en canaux simples, qui s’ouvrent depuis l’écran de la personne.",
      cards: [
        { label: "LA FAMILLE CRÉE", body: "Les membres de la famille ajoutent et composent le contenu, d’où qu’ils soient." },
        { label: "RECALL ORGANISE", body: "Tout prend sa place dans des canaux — chacun avec un but clair." },
        { label: "LA PERSONNE OUVRE", body: "La personne ouvre ces canaux sans apprendre une app, sans parcourir de menus et sans devoir retenir où se trouve quelque chose." },
      ],
      open: "OUVERT",
    },
    how: {
      title: "Simple pour la personne. Facile pour la famille.",
      gather: { label: "01 · RASSEMBLER", body: "La famille et les amis ajoutent des photos, des vidéos, des messages vocaux, des récits, des personnes et des informations utiles depuis leur propre téléphone ou ordinateur.", note: "L’archive s’étoffe naturellement avec le temps." },
      access: {
        label: "02 · OUVRIR",
        rows: [
          { k: "NUMÉRO", v: "Tapez un numéro de canal." },
          { k: "TÉLÉCOMMANDE", v: "Des boutons et des flèches familiers." },
          { k: "CARTE", v: "Posez une carte Recall sur le lecteur et son canal s’ouvre." },
        ],
        mono: ["AUCUN MENU À APPRENDRE.", "AUCUN SMARTPHONE NÉCESSAIRE.", "AUCUNE NAVIGATION À RETENIR."],
      },
      grow: { label: "03 · GRANDIR", body: "L’archive continue d’évoluer. Les membres de la famille ajoutent de nouveaux souvenirs, mettent l’information à jour et créent de nouveaux canaux dès que quelque chose change.", note: "Recall n’est pas une collection de photos faite une fois pour toutes. C’est une archive vivante." },
    },
    platform: {
      title: "Une plateforme média simple sur leur écran. Une plateforme complexe sur le nôtre.",
      lead: "Tout ce qui rend Recall simple pour eux se passe en coulisses.",
      tabs: ["Vue d’ensemble", "Armoire à souvenirs", "Cartes", "Missions", "Analyses"],
      add: "+ Ajouter des souvenirs",
      tiles: [
        { n: "02", name: "Vacances", meta: "14 PHOTOS · 2 VOIX", img: IMG.geraldine8 },
        { n: "03", name: "Famille", meta: "22 PHOTOS · 1 VIDÉO", img: IMG.christine },
        { n: "06", name: "Géraldine", meta: "9 PHOTOS · 3 RÉCITS", img: IMG.geraldine11 },
      ],
      features: [
        { label: "MISSIONS INTELLIGENTES", body: "Recall repère ce qui manque dans l’archive et en fait quelque chose que la famille peut prendre en main." },
        { label: "RECHERCHE & PERSONNES", body: "Toute l’archive est consultable et intelligemment rangée — les personnes qui s’y trouvent comprises." },
        { label: "ANALYSES", body: "Les familles voient quels canaux sont ouverts, combien de temps et à quelle fréquence — quel contenu compte." },
        { label: "COUCHE PHYSIQUE", body: "Les cartes ouvrent des canaux. Les cartes postales ramènent des morceaux de l’archive dans le monde réel." },
      ],
      ai: { label: "IA · EN DÉVELOPPEMENT", body: "Des expériences sur mesure qui évoluent avec les capacités cognitives." },
    },
    inside: {
      title: "Plus que des souvenirs. Leur monde.",
      tiles: [
        { label: "GERALDINE", body: "Photos, récits et messages à propos de Geraldine.", img: IMG.geraldine11 },
        { label: "FRANÇOIS", body: "Souvenirs de famille et moments familiers.", img: IMG.christine },
        { label: "MONART", body: "Artistes préférés, tableaux et intérêts culturels.", placeholder: "UN TABLEAU" },
        { label: "MONPETITDEJ", body: "Routines du matin, endroits familiers et informations utiles.", placeholder: "LA TABLE DU MATIN" },
        { label: "MONENTOURAGE", body: "Les personnes autour d’eux.", img: IMG.geraldine7 },
      ],
      tags: ["Photos", "Vidéos", "Messages vocaux", "Récits", "Personnes", "Instructions", "Routines", "Musique", "Informations utiles"],
      lead: "Recall n’est pas seulement une boîte à souvenirs. C’est un accès personnel au monde qui entoure quelqu’un.",
    },
    split: {
      title: "La famille gère la complexité. La personne reçoit la simplicité.",
      person: { label: "POUR LA PERSONNE", lines: ["Un seul écran.", "Des canaux simples.", "Des commandes familières."], mono: ["AUCUN MENU.", "AUCUNE APP À APPRENDRE.", "AUCUN COMPTE À GÉRER."] },
      family: {
        label: "POUR LA FAMILLE",
        items: ["Créer et ranger les canaux", "Ajouter des souvenirs", "Ajouter des personnes", "Gérer les cartes", "Confier des missions", "Chercher dans l’archive", "Comprendre ce qui est regardé", "Tout garder à jour"],
      },
    },
    postcards: {
      title: "Certains souvenirs doivent quitter l’écran.",
      lead: "Les familles créent des cartes postales à partir de leur archive et les envoient à la personne. Une vraie carte postale devient une part du lien qui continue entre la famille et l’archive.",
      cta: "Découvrir les cartes postales",
      caption: "VACANCES EN SICILE",
      channel: "CANAL",
      cardTitle: "Vacances en Sicile",
      from: "D’Angela, pour Christine",
    },
    privacy: {
      eyebrow: "CONFIDENTIALITÉ",
      title: "Une archive privée pour une vie privée.",
      lead: "Recall est construit autour d’une idée : les souvenirs d’une famille restent sous le contrôle de cette famille.",
      cards: [
        { label: "RIEN N’EST PUBLIC", body: "Aucun profil public. Aucune page trouvable par un moteur de recherche. Aucun lien public vers l’archive de quelqu’un." },
        { label: "LA FAMILLE DÉCIDE", body: "La famille décide qui a accès à l’archive et ce que chacun y voit." },
        { label: "UNE ARCHIVE. UNE FAMILLE.", body: "Chaque archive appartient à une seule famille et n’est accessible qu’aux personnes qu’elle invite." },
      ],
      mono: "STOCKAGE PRIVÉ · ACCÈS AUTHENTIFIÉ · DROITS CONTRÔLÉS",
    },
    pricing: {
      title: "Commencez avec l’écran que vous avez déjà.",
      lead: "Recall est d’abord un logiciel. Il ne faut pas acheter une télévision ou un ordinateur à part.",
      digital: { label: "RECALL · NUMÉRIQUE", body: "Utilisez Recall sur un écran existant, avec des commandes physiques simples.", price: "€75", per: "frais d’installation uniques", mono: "SUR UN ÉCRAN QUE VOUS AVEZ DÉJÀ" },
      dock: { label: "RECALL DOCK", body: "Pour les familles qui veulent l’expérience physique complète, le matériel Recall en plus : un hub média avec un clavier et un lecteur de cartes connectées.", price: "€490", per: "frais d’installation uniques", mono: "LE DOCK INCLUS · IL VOUS APPARTIENT" },
      bar: { price: "€25", per: "/ mois", mono: "LE MÊME POUR LES DEUX · OU €275 PAR AN · TVA 21% COMPRISE · RÉSILIABLE CHAQUE MOIS · SUR FACTURE", includes: "ARCHIVE · ESPACE DE LA FAMILLE · CARTES POSTALES · UNE PERSONNE À QUI ÉCRIRE" },
      cta: "Demander une invitation",
    },
    invite: {
      title: "Nous construisons Recall avec des familles.",
      lead: "Recall s’ouvre pas à pas, pendant que nous travaillons de près avec les premières familles et que nous améliorons le produit autour de vraies maisons et de vraies habitudes.",
      cta: "Demander une invitation",
      note: "Les premières familles façonnent ce que Recall deviendra.",
    },
    final: {
      title: "Remettez leur monde numérique à leur portée.",
      lead: "Recall donne aux personnes touchées par un déclin cognitif une façon plus simple de rester en lien avec les gens, les souvenirs et les informations qui comptent.",
      cta: "Demander une invitation",
      how: "Comment ça marche",
      mono: "PERSONNE N’EST LAISSÉ DE CÔTÉ.",
      legal: { privacy: "Politique de confidentialité", terms: "Conditions", help: "Aide" },
      runBy: "géré par",
      from: "depuis",
      copyright: "© RECALL 2026 · FR / NL / EN",
    },
  },
  en: {
    tagline: "A living archive",
    nav: { how: "How it works", privacy: "Privacy", postcards: "Postcards", pricing: "Pricing", signIn: "Sign in" },
    hero: {
      title: "A digital world they can still reach",
      lead: "Recall gives people with cognitive decline simple access to the people, memories and information that matter — on a screen at home, curated by the people who know them.",
      request: "Request an invitation",
      how: "See how it works",
      mono: ["BUILT FOR ONE PERSON.", "CURATED BY THE PEOPLE WHO LOVE THEM."],
      slot: "a real living room — the Recall screen on the wall",
      channel: "CHANNEL",
      ofNine: "4 OF 9",
      cardOpens: "A CARD OPENS A CHANNEL",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      title: "Today’s interfaces assume you remember how to navigate.",
      lead: "Cognitive decline can make the journey to information harder — even when the information itself is still there. A person may remember a daughter, a favourite song or a familiar place, but not:",
      steps: ["WHAT DO I WANT?", "WHERE IS IT?", "WHICH DEVICE?", "WHICH APP?", "HOW DO I GET THERE?"],
      statement: ["The information still exists.", "Access is what breaks"],
    },
    what: {
      eyebrow: "RECALL",
      title: "A personal archive, made accessible.",
      flow: "FAMILY → RECALL → THE PERSON",
      lead: "Recall brings a family’s digital memories and information together in one personal archive. Photos, videos, voices, stories, people, instructions and more are organized into simple channels that can be opened from the person’s screen.",
      cards: [
        { label: "FAMILY CREATES", body: "Family members add and curate the content from wherever they are." },
        { label: "RECALL ORGANIZES", body: "Everything is structured into channels — each with a clear purpose." },
        { label: "THE PERSON ACCESSES", body: "The person opens those channels without having to learn an app, browse menus or remember where something lives." },
      ],
      open: "OPEN",
    },
    how: {
      title: "Simple for them. Easy for the family.",
      gather: { label: "01 · GATHER", body: "Family and friends add photographs, videos, voice messages, stories, people and useful information from their own phones or computers.", note: "The archive grows naturally over time." },
      access: {
        label: "02 · ACCESS",
        rows: [
          { k: "NUMBER", v: "Enter a channel number." },
          { k: "REMOTE", v: "Use familiar buttons and arrows." },
          { k: "CARD", v: "Touch a physical Recall card to open its channel." },
        ],
        mono: ["NO MENUS TO LEARN.", "NO SMARTPHONE REQUIRED.", "NO NAVIGATION TO REMEMBER."],
      },
      grow: { label: "03 · GROW", body: "The archive keeps evolving. Family members can add new memories, update information and create new channels whenever something changes.", note: "Recall is not a one-time photo collection. It is a living archive." },
    },
    platform: {
      title: "A simple media platform on their screen. A complex platform on ours.",
      lead: "Everything that makes Recall simple for them happens behind the scenes.",
      tabs: ["Overview", "Memory Shelf", "Cards", "Missions", "Insights"],
      add: "+ Add memories",
      tiles: [
        { n: "02", name: "Holidays", meta: "14 PHOTOS · 2 VOICES", img: IMG.geraldine8 },
        { n: "03", name: "Family", meta: "22 PHOTOS · 1 VIDEO", img: IMG.christine },
        { n: "06", name: "Géraldine", meta: "9 PHOTOS · 3 STORIES", img: IMG.geraldine11 },
      ],
      features: [
        { label: "INTELLIGENT MISSIONS", body: "Recall detects what is missing in the archive and turns it into something the family can act on." },
        { label: "SEARCH & PEOPLE", body: "The entire archive is searchable and intelligently organized — including the people inside it." },
        { label: "INSIGHTS", body: "Families can see channel engagement, time spent and return patterns — what content matters." },
        { label: "PHYSICAL LAYER", body: "Cards can open channels. Postcards can bring parts of the archive back into the physical world." },
      ],
      ai: { label: "AI · IN DEVELOPMENT", body: "Personalized experiences that adapt as cognitive abilities change." },
    },
    inside: {
      title: "More than memories. Their world.",
      tiles: [
        { label: "GERALDINE", body: "Photos, stories and messages about Geraldine.", img: IMG.geraldine11 },
        { label: "FRANÇOIS", body: "Family memories and familiar moments.", img: IMG.christine },
        { label: "MONART", body: "Favourite artists, paintings and cultural interests.", placeholder: "A PAINTING" },
        { label: "MONPETITDEJ", body: "Morning routines, familiar places and useful information.", placeholder: "THE MORNING TABLE" },
        { label: "MONENTOURAGE", body: "The people around them.", img: IMG.geraldine7 },
      ],
      tags: ["Photos", "Videos", "Voice messages", "Stories", "People", "Instructions", "Routines", "Music", "Useful information"],
      lead: "Recall is not only a memory box. It is a personal interface to the world around someone.",
    },
    split: {
      title: "The family manages the complexity. They get the simplicity.",
      person: { label: "FOR THE PERSON", lines: ["One screen.", "Simple channels.", "Familiar controls."], mono: ["NO MENUS.", "NO APP TO LEARN.", "NO ACCOUNT TO MANAGE."] },
      family: {
        label: "FOR THE FAMILY",
        items: ["Create and organize channels", "Upload memories", "Add people", "Manage cards", "Assign missions", "Search the archive", "Understand engagement", "Keep everything up to date"],
      },
    },
    postcards: {
      title: "Some memories should leave the screen.",
      lead: "Families can create postcards from their archive and send them to the person. A physical postcard can become part of the ongoing relationship between the family and the archive.",
      cta: "Explore Postcards",
      caption: "HOLIDAYS IN SICILY",
      channel: "CHANNEL",
      cardTitle: "Holidays in Sicily",
      from: "From Angela, for Christine",
    },
    privacy: {
      eyebrow: "PRIVACY",
      title: "A private archive for a private life.",
      lead: "Recall is built around the idea that a family’s memories should remain under the family’s control.",
      cards: [
        { label: "NOTHING IS PUBLIC", body: "No public profile. No searchable pages. No public links to someone’s archive." },
        { label: "THE FAMILY DECIDES", body: "The family controls who can access the archive and what they can see." },
        { label: "ONE ARCHIVE. ONE FAMILY.", body: "Each archive belongs to one family and is accessible only to the people they invite." },
      ],
      mono: "PRIVATE STORAGE · AUTHENTICATED ACCESS · CONTROLLED PERMISSIONS",
    },
    pricing: {
      title: "Start with the screen you already have.",
      lead: "Recall is software-first. It does not require buying a dedicated television or computer.",
      digital: { label: "RECALL · DIGITAL", body: "Use Recall on an existing screen with simple physical controls.", price: "€75", per: "one-time setup", mono: "ON A SCREEN YOU ALREADY HAVE" },
      dock: { label: "RECALL DOCK", body: "For families who want the complete physical experience, add the dedicated Recall hardware: a media hub with a keyboard and a connected-card reader.", price: "€490", per: "one-time setup", mono: "THE DOCK INCLUDED · YOURS TO KEEP" },
      bar: { price: "€25", per: "/ month", mono: "THE SAME FOR BOTH · OR €275 A YEAR · INCL. 21% VAT · CANCEL ANY MONTH · INVOICED", includes: "ARCHIVE · FAMILY WORKSPACE · POSTCARDS · A PERSON TO EMAIL" },
      cta: "Request an invitation",
    },
    invite: {
      title: "We are building Recall with families.",
      lead: "Recall is currently opening gradually while we work closely with early families and improve the product around real homes and real routines.",
      cta: "Request an invitation",
      note: "Early families help shape what Recall becomes.",
    },
    final: {
      title: "Bring their digital world back within reach.",
      lead: "Recall gives people with cognitive decline a simpler way to stay connected to the people, memories and information that matter.",
      cta: "Request an invitation",
      how: "How it works",
      mono: "NOBODY LEFT BEHIND.",
      legal: { privacy: "Privacy policy", terms: "Terms", help: "Help" },
      runBy: "run by",
      from: "from",
      copyright: "© RECALL 2026 · EN / NL",
    },
  },
  nl: {
    tagline: "Een levend archief",
    nav: { how: "Zo werkt het", privacy: "Privacy", postcards: "Postkaarten", pricing: "Prijzen", signIn: "Aanmelden" },
    hero: {
      title: "Een digitale wereld die ze nog kunnen bereiken",
      lead: "Recall geeft mensen met cognitieve achteruitgang eenvoudig toegang tot de mensen, herinneringen en informatie die ertoe doen — op een scherm thuis, samengesteld door wie hen kent.",
      request: "Vraag een uitnodiging aan",
      how: "Bekijk hoe het werkt",
      mono: ["GEMAAKT VOOR ÉÉN PERSOON.", "SAMENGESTELD DOOR WIE VAN HEN HOUDT."],
      slot: "een echte woonkamer — het Recall-scherm aan de muur",
      channel: "KANAAL",
      ofNine: "4 VAN 9",
      cardOpens: "EEN KAART OPENT EEN KANAAL",
    },
    problem: {
      eyebrow: "HET PROBLEEM",
      title: "De interfaces van vandaag gaan ervan uit dat je onthoudt hoe je navigeert.",
      lead: "Cognitieve achteruitgang maakt de weg naar informatie moeilijker — ook als de informatie zelf er nog is. Iemand herinnert zich een dochter, een lievelingslied of een vertrouwde plek, maar niet:",
      steps: ["WAT WIL IK?", "WAAR IS HET?", "WELK TOESTEL?", "WELKE APP?", "HOE KOM IK ER?"],
      statement: ["De informatie bestaat nog.", "De toegang is wat breekt"],
    },
    what: {
      eyebrow: "RECALL",
      title: "Een persoonlijk archief, toegankelijk gemaakt.",
      flow: "FAMILIE → RECALL → DE PERSOON",
      lead: "Recall brengt de digitale herinneringen en informatie van een familie samen in één persoonlijk archief. Foto’s, video’s, stemmen, verhalen, mensen, instructies en meer worden geordend in eenvoudige kanalen die vanop het scherm van de persoon te openen zijn.",
      cards: [
        { label: "FAMILIE MAAKT", body: "Familieleden voegen inhoud toe en stellen ze samen, vanwaar ze ook zijn." },
        { label: "RECALL ORDENT", body: "Alles krijgt een plaats in kanalen — elk met een duidelijk doel." },
        { label: "DE PERSOON OPENT", body: "De persoon opent die kanalen zonder een app te leren, door menu’s te bladeren of te onthouden waar iets staat." },
      ],
      open: "OPEN",
    },
    how: {
      title: "Eenvoudig voor hen. Makkelijk voor de familie.",
      gather: { label: "01 · VERZAMELEN", body: "Familie en vrienden voegen foto’s, video’s, spraakberichten, verhalen, mensen en nuttige informatie toe vanop hun eigen telefoon of computer.", note: "Het archief groeit vanzelf met de tijd." },
      access: {
        label: "02 · OPENEN",
        rows: [
          { k: "NUMMER", v: "Tik een kanaalnummer in." },
          { k: "AFSTANDSBEDIENING", v: "Vertrouwde knoppen en pijltjes." },
          { k: "KAART", v: "Leg een Recall-kaart op de lezer en het kanaal opent." },
        ],
        mono: ["GEEN MENU’S TE LEREN.", "GEEN SMARTPHONE NODIG.", "GEEN NAVIGATIE TE ONTHOUDEN."],
      },
      grow: { label: "03 · GROEIEN", body: "Het archief blijft evolueren. Familieleden voegen nieuwe herinneringen toe, werken informatie bij en maken nieuwe kanalen wanneer er iets verandert.", note: "Recall is geen eenmalige fotoverzameling. Het is een levend archief." },
    },
    platform: {
      title: "Een eenvoudig mediaplatform op hun scherm. Een complex platform op het onze.",
      lead: "Alles wat Recall eenvoudig maakt voor hen, gebeurt achter de schermen.",
      tabs: ["Overzicht", "Geheugenkast", "Kaarten", "Missies", "Inzichten"],
      add: "+ Herinneringen toevoegen",
      tiles: [
        { n: "02", name: "Vakanties", meta: "14 FOTO’S · 2 STEMMEN", img: IMG.geraldine8 },
        { n: "03", name: "Familie", meta: "22 FOTO’S · 1 VIDEO", img: IMG.christine },
        { n: "06", name: "Géraldine", meta: "9 FOTO’S · 3 VERHALEN", img: IMG.geraldine11 },
      ],
      features: [
        { label: "SLIMME MISSIES", body: "Recall merkt wat in het archief ontbreekt en maakt er iets van waar de familie mee aan de slag kan." },
        { label: "ZOEKEN & MENSEN", body: "Het hele archief is doorzoekbaar en slim geordend — ook de mensen erin." },
        { label: "INZICHTEN", body: "Families zien welke kanalen geopend worden, hoelang en hoe vaak — welke inhoud ertoe doet." },
        { label: "FYSIEKE LAAG", body: "Kaarten openen kanalen. Postkaarten brengen stukken van het archief terug in de echte wereld." },
      ],
      ai: { label: "AI · IN ONTWIKKELING", body: "Ervaringen op maat die mee veranderen als de cognitieve mogelijkheden veranderen." },
    },
    inside: {
      title: "Meer dan herinneringen. Hun wereld.",
      tiles: [
        { label: "GERALDINE", body: "Foto’s, verhalen en berichten over Geraldine.", img: IMG.geraldine11 },
        { label: "FRANÇOIS", body: "Familieherinneringen en vertrouwde momenten.", img: IMG.christine },
        { label: "MONART", body: "Favoriete kunstenaars, schilderijen en culturele interesses.", placeholder: "EEN SCHILDERIJ" },
        { label: "MONPETITDEJ", body: "Ochtendroutines, vertrouwde plekken en nuttige informatie.", placeholder: "DE ONTBIJTTAFEL" },
        { label: "MONENTOURAGE", body: "De mensen om hen heen.", img: IMG.geraldine7 },
      ],
      tags: ["Foto’s", "Video’s", "Spraakberichten", "Verhalen", "Mensen", "Instructies", "Routines", "Muziek", "Nuttige informatie"],
      lead: "Recall is niet alleen een herinneringsdoos. Het is een persoonlijke toegang tot de wereld rond iemand.",
    },
    split: {
      title: "De familie beheert de complexiteit. Zij krijgen de eenvoud.",
      person: { label: "VOOR DE PERSOON", lines: ["Eén scherm.", "Eenvoudige kanalen.", "Vertrouwde bediening."], mono: ["GEEN MENU’S.", "GEEN APP TE LEREN.", "GEEN ACCOUNT TE BEHEREN."] },
      family: {
        label: "VOOR DE FAMILIE",
        items: ["Kanalen maken en ordenen", "Herinneringen toevoegen", "Mensen toevoegen", "Kaarten beheren", "Missies uitdelen", "Het archief doorzoeken", "Betrokkenheid begrijpen", "Alles up-to-date houden"],
      },
    },
    postcards: {
      title: "Sommige herinneringen horen het scherm te verlaten.",
      lead: "Families maken postkaarten uit hun archief en sturen ze naar de persoon. Een echte postkaart wordt deel van de blijvende band tussen de familie en het archief.",
      cta: "Ontdek de postkaarten",
      caption: "VAKANTIE IN SICILIË",
      channel: "KANAAL",
      cardTitle: "Vakantie in Sicilië",
      from: "Van Angela, voor Christine",
    },
    privacy: {
      eyebrow: "PRIVACY",
      title: "Een privéarchief voor een privéleven.",
      lead: "Recall is gebouwd rond één idee: de herinneringen van een familie blijven onder controle van de familie.",
      cards: [
        { label: "NIETS IS OPENBAAR", body: "Geen publiek profiel. Geen vindbare pagina’s. Geen publieke links naar iemands archief." },
        { label: "DE FAMILIE BESLIST", body: "De familie bepaalt wie toegang heeft tot het archief en wat die ziet." },
        { label: "ÉÉN ARCHIEF. ÉÉN FAMILIE.", body: "Elk archief is van één familie en enkel toegankelijk voor wie zij uitnodigen." },
      ],
      mono: "PRIVATE OPSLAG · AANGEMELDE TOEGANG · GECONTROLEERDE RECHTEN",
    },
    pricing: {
      title: "Begin met het scherm dat je al hebt.",
      lead: "Recall is eerst en vooral software. Je hoeft geen aparte televisie of computer te kopen.",
      digital: { label: "RECALL · DIGITAAL", body: "Gebruik Recall op een bestaand scherm, met eenvoudige fysieke bediening.", price: "€75", per: "eenmalige installatie", mono: "OP EEN SCHERM DAT JE AL HEBT" },
      dock: { label: "RECALL DOCK", body: "Voor families die de volledige fysieke ervaring willen: de Recall-hardware erbij — een mediahub met klavier en lezer voor verbonden kaarten.", price: "€490", per: "eenmalige installatie", mono: "MET DE DOCK ERBIJ · VAN JOU" },
      bar: { price: "€25", per: "/ maand", mono: "VOOR BEIDE HETZELFDE · OF €275 PER JAAR · INCL. 21% BTW · MAANDELIJKS OPZEGBAAR · PER FACTUUR", includes: "ARCHIEF · FAMILIERUIMTE · POSTKAARTEN · EEN MENS DIE JE KUNT MAILEN" },
      cta: "Vraag een uitnodiging aan",
    },
    invite: {
      title: "We bouwen Recall samen met families.",
      lead: "Recall opent stap voor stap, terwijl we nauw samenwerken met de eerste families en het product verbeteren rond echte huizen en echte routines.",
      cta: "Vraag een uitnodiging aan",
      note: "De eerste families bepalen mee wat Recall wordt.",
    },
    final: {
      title: "Breng hun digitale wereld weer binnen handbereik.",
      lead: "Recall geeft mensen met cognitieve achteruitgang een eenvoudigere manier om verbonden te blijven met de mensen, herinneringen en informatie die ertoe doen.",
      cta: "Vraag een uitnodiging aan",
      how: "Zo werkt het",
      mono: "NIEMAND BLIJFT ACHTER.",
      legal: { privacy: "Privacyverklaring", terms: "Voorwaarden", help: "Hulp" },
      runBy: "gerund door",
      from: "vanuit",
      copyright: "© RECALL 2026 · EN / NL",
    },
  },
} as const;

type Copy = (typeof COPY)[Lang];

/* ── small drawings the design repeats ───────────────────────────────── */

/** The wordmark: RECALL, tracked, with the red dot on its baseline. */
/*
  The site's lockup is the product's lockup — one mark, drawn by one
  component (design 16a–16f). This wrapper only chooses the ink; the shape,
  the tracking and the dot's size live in components/Wordmark.
*/
function Wordmark({ size = 18, light = false }: { size?: number; light?: boolean }) {
  return <SharedWordmark size={size} style={{ color: light ? "var(--s-paper)" : "var(--s-ink-hex)" }} />;
}

/** The design's EN / NL pill, wired to the same store every public page reads. */
function SiteLang() {
  const [lang, set] = useLang();
  return (
    <span className="s-lang" role="radiogroup" aria-label="Language">
      {/* From LANGS, not a pair written here — the pair is how French went
          missing from this switch while the page itself had already been
          translated. */}
      {LANGS.map((l) => (
        <button key={l} type="button" role="radio" aria-checked={lang === l} onClick={() => set(l)}>
          {l}
        </button>
      ))}
    </span>
  );
}

/** The dark "channel card" on the wall — a picture of the display, not the display. */
function ChannelCard({ t }: { t: Copy["hero"] }) {
  return (
    <div
      style={{
        position: "absolute", left: "clamp(-8px,-1vw,-14px)", bottom: 0, width: "min(48%,280px)",
        background: "var(--s-black)", borderRadius: 14, padding: "14px 16px 15px", boxShadow: "0 22px 54px rgba(20,19,15,.35)",
      }}
      aria-hidden
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ display: "inline-flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ font: "400 8px/1 'Roboto Mono', monospace", letterSpacing: ".26em", color: "rgba(242,241,238,.5)" }}>{t.channel}</span>
          <span style={{ font: "italic 300 22px/1 Roboto, sans-serif", color: "var(--s-paper)" }}>06</span>
        </span>
        <span style={{ font: "400 8px/1 'Roboto Mono', monospace", letterSpacing: ".18em", color: "var(--s-amber)" }}>{t.ofNine}</span>
      </div>
      <div style={{ marginTop: 10, borderRadius: 8, overflow: "hidden", height: 118 }}>
        <img className="s-img" src={IMG.geraldine8} alt="" />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
        <span style={{ font: "700 12px/1 Roboto, sans-serif", color: "var(--s-paper)", letterSpacing: ".04em" }}>GÉRALDINE</span>
        <span style={{ display: "inline-flex", gap: 5 }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: i === 2 ? "var(--s-amber-deep)" : "rgba(242,241,238,.25)" }} />
          ))}
        </span>
      </div>
    </div>
  );
}

/** A Recall card (cream, the number and the dot) — the object she lays on the reader. */
function RecallCard({ n, w = 78, h = 52, size = 20, rotate = 0 }: { n: string; w?: number; h?: number; size?: number; rotate?: number }) {
  return (
    <span
      style={{
        width: w, height: h, borderRadius: Math.round(h / 6.5), background: "var(--s-cream)", border: "1px solid rgba(20,19,15,.2)",
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, transform: rotate ? `rotate(${rotate}deg)` : undefined, flex: "none",
      }}
      aria-hidden
    >
      <span style={{ font: `700 ${size}px/1 Archivo, sans-serif`, color: "var(--s-ink-hex)" }}>{n}</span>
      <span style={{ width: Math.max(3, size * 0.22), height: Math.max(3, size * 0.22), borderRadius: "50%", background: "var(--s-red)" }} />
    </span>
  );
}

/** The dock: a dark pill with the amber light and the wordmark. */
function Dock({ w = 120 }: { w?: number }) {
  return (
    <span
      style={{ width: w, height: 34, borderRadius: 999, background: "var(--s-ink-hex)", display: "inline-flex", alignItems: "center", gap: 8, padding: "0 14px", boxSizing: "border-box", boxShadow: "0 14px 30px rgba(20,19,15,.3)" }}
      aria-hidden
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--s-amber-deep)", boxShadow: "0 0 8px var(--s-amber-deep)" }} />
      <span style={{ font: "600 10px/1 Archivo, sans-serif", letterSpacing: ".08em", color: "rgba(242,241,238,.9)" }}>RECALL</span>
    </span>
  );
}

/* ── the page ────────────────────────────────────────────────────────── */

export function LandingPage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t: Copy = COPY[lang];
  const request = () => navigate("/request");

  return (
    /*
      Its own scroll container, as before: App's <main> is overflow-hidden
      (the kiosk's rule), so this page scrolls inside it. Ordinary anchor
      scrolling, deliberately not smooth — inside a nested scroller the
      animation was observed landing nowhere (see the previous page's note).
    */
    <div className="site scroll-thin h-full overflow-y-auto">
      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <nav className="s-wrap" style={{ padding: "26px var(--s-gutter)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
        <a href="#top" style={{ display: "inline-flex", alignItems: "baseline", gap: 10 }}>
          <Wordmark />
          <span style={{ font: "italic 300 12px/1 Roboto, sans-serif", color: "rgba(20,19,15,.55)" }}>{t.tagline}</span>
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: "14px 26px", flexWrap: "wrap" }}>
          <a href="#how" style={{ font: "400 14px/1 Roboto, sans-serif" }}>{t.nav.how}</a>
          <a href="#privacy" style={{ font: "400 14px/1 Roboto, sans-serif" }}>{t.nav.privacy}</a>
          <a href="#postcards" style={{ font: "400 14px/1 Roboto, sans-serif" }}>{t.nav.postcards}</a>
          <a href="#pricing" style={{ font: "400 14px/1 Roboto, sans-serif" }}>{t.nav.pricing}</a>
          <SiteLang />
          <button type="button" onClick={() => navigate("/login")} style={{ padding: "10px 20px", border: "1px solid rgba(20,19,15,.3)", borderRadius: 999, font: "500 14px/1 Roboto, sans-serif" }}>
            {t.nav.signIn}
          </button>
        </div>
      </nav>

      {/* ── 01 Hero ─────────────────────────────────────────────────────── */}
      <section id="top" className="s-wrap" style={{ padding: "64px var(--s-gutter) 90px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 56, alignItems: "center" }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, font: "600 clamp(38px,4.6vw,62px)/1.08 Archivo, sans-serif", letterSpacing: "-.015em", textWrap: "pretty" }}>
            {t.hero.title}<span className="s-dot" />
          </h1>
          <p style={{ margin: "24px 0 0", font: "400 18px/1.65 Roboto, sans-serif", color: "rgba(20,19,15,.68)", maxWidth: "52ch", textWrap: "pretty" }}>{t.hero.lead}</p>
          <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
            <button type="button" className="s-btn s-btn--dark" onClick={request}>{t.hero.request}</button>
            <a href="#how" className="s-btn s-btn--line">{t.hero.how}</a>
          </div>
          <div style={{ marginTop: 26, font: "400 11px/1.7 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(20,19,15,.5)" }}>
            {t.hero.mono[0]}<br />{t.hero.mono[1]}
          </div>
        </div>

        <div style={{ minWidth: 0, position: "relative", paddingBottom: 56 }}>
          {/* Reserved, as the design reserves it, for a photograph of the
              screen in a real living room. A rendering would undersell the
              one thing the page is selling. */}
          <div style={{ borderRadius: 24, overflow: "hidden", aspectRatio: "4 / 3.1", background: "var(--s-slot)" }}>
            <div className="s-slot" style={{ width: "100%", height: "100%" }}>{t.hero.slot}</div>
          </div>
          <ChannelCard t={t.hero} />
          <div style={{ position: "absolute", right: "clamp(-6px,-0.5vw,-10px)", bottom: 0, maxWidth: "46%", display: "flex", flexDirection: "column", alignItems: "center" }} aria-hidden>
            <span style={{ display: "inline-flex", transform: "rotate(-7deg) translateY(6px)", boxShadow: "0 10px 26px rgba(20,19,15,.3)", borderRadius: 8 }}>
              <RecallCard n="06" />
            </span>
            <Dock />
            <div style={{ marginTop: 9, font: "400 8.5px/1 'Roboto Mono', monospace", letterSpacing: ".16em", color: "rgba(20,19,15,.45)", textAlign: "center" }}>{t.hero.cardOpens}</div>
          </div>
        </div>
      </section>

      {/* ── 02 The problem ──────────────────────────────────────────────── */}
      <section className="s-wrap s-section s-rule">
        <div className="s-eyebrow">{t.problem.eyebrow}</div>
        <h2 className="s-h2" style={{ maxWidth: "22ch" }}>{t.problem.title}</h2>
        <p className="s-lead" style={{ maxWidth: "56ch" }}>{t.problem.lead}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 30 }}>
          {t.problem.steps.map((step, i, arr) => {
            const fade = [1, 0.8, 0.62, 0.45, 0.35][i];
            const line = [0.3, 0.26, 0.22, 0.18, 0.25][i];
            const last = i === arr.length - 1;
            return (
              <span key={step} style={{ display: "contents" }}>
                <span className="s-pill" style={{ borderColor: `rgba(20,19,15,${line})`, borderStyle: last ? "dashed" : "solid", color: `rgba(20,19,15,${fade})` }}>{step}</span>
                {!last && <span style={{ color: `rgba(20,19,15,${[0.4, 0.35, 0.3, 0.25][i]})` }} aria-hidden>→</span>}
              </span>
            );
          })}
        </div>
        <div style={{ marginTop: 48, font: "600 clamp(24px,2.6vw,34px)/1.3 Archivo, sans-serif", letterSpacing: "-.01em" }}>
          {t.problem.statement[0]}<br />{t.problem.statement[1]}<span className="s-dot" style={{ width: ".13em", height: ".13em", marginLeft: ".08em" }} />
        </div>
      </section>

      {/* ── 03 What Recall is ───────────────────────────────────────────── */}
      <section className="s-wrap s-section s-rule">
        <div className="s-eyebrow">{t.what.eyebrow}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 32, flexWrap: "wrap" }}>
          <h2 className="s-h2">{t.what.title}</h2>
          <div className="s-mono">{t.what.flow}</div>
        </div>
        <p className="s-lead" style={{ maxWidth: "58ch" }}>{t.what.lead}</p>
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", marginTop: 44 }}>
          <div className="s-card s-card--white">
            <div style={{ display: "flex", height: 44, alignItems: "center" }} aria-hidden>
              {[IMG.geraldine7, IMG.christine, IMG.geraldine11].map((src, i) => (
                <img key={src} src={src} alt="" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: "2px solid #F7F3EB", marginLeft: i ? -12 : 0 }} />
              ))}
            </div>
            <div className="s-label" style={{ marginTop: 18 }}>{t.what.cards[0].label}</div>
            <p style={{ margin: "10px 0 0", font: "400 14.5px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.62)" }}>{t.what.cards[0].body}</p>
          </div>
          <div className="s-card s-card--white">
            <div style={{ display: "flex", gap: 8, height: 44, alignItems: "center" }} aria-hidden>
              {["01", "02"].map((n) => (
                <span key={n} style={{ padding: "8px 13px", border: "1px solid rgba(20,19,15,.25)", borderRadius: 10, font: "500 13px/1 'Roboto Mono', monospace" }}>{n}</span>
              ))}
              <span style={{ padding: "8px 13px", borderRadius: 10, background: "var(--s-ink-hex)", font: "500 13px/1 'Roboto Mono', monospace", color: "var(--s-paper)" }}>06</span>
            </div>
            <div className="s-label" style={{ marginTop: 18 }}>{t.what.cards[1].label}</div>
            <p style={{ margin: "10px 0 0", font: "400 14.5px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.62)" }}>{t.what.cards[1].body}</p>
          </div>
          <div className="s-card s-card--white">
            <div style={{ display: "flex", height: 44, alignItems: "center" }} aria-hidden>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--s-black)", borderRadius: 8, padding: "10px 16px" }}>
                <span style={{ font: "italic 300 17px/1 Roboto, sans-serif", color: "var(--s-paper)" }}>06</span>
                <span style={{ font: "400 8px/1 'Roboto Mono', monospace", letterSpacing: ".2em", color: "var(--s-amber)" }}>{t.what.open}</span>
              </span>
            </div>
            <div className="s-label" style={{ marginTop: 18 }}>{t.what.cards[2].label}</div>
            <p style={{ margin: "10px 0 0", font: "400 14.5px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.62)" }}>{t.what.cards[2].body}</p>
          </div>
        </div>
      </section>

      {/* ── 04 How it works ─────────────────────────────────────────────── */}
      <section id="how" className="s-wrap s-section s-rule">
        <h2 className="s-h2 s-h2--tight">{t.how.title}</h2>
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", marginTop: 44 }}>
          <div className="s-card" style={{ display: "flex", flexDirection: "column" }}>
            <div className="s-eyebrow" style={{ letterSpacing: ".2em" }}>{t.how.gather.label}</div>
            <p style={{ margin: "14px 0 0", font: "400 15px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.68)" }}>{t.how.gather.body}</p>
            <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 22 }} aria-hidden>
              {[IMG.geraldine8, IMG.christine, IMG.geraldine11].map((src) => (
                <img key={src} src={src} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }} />
              ))}
              <span style={{ width: 52, height: 52, borderRadius: 10, border: "1px dashed rgba(20,19,15,.3)", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "400 18px/1 Roboto, sans-serif", color: "rgba(20,19,15,.45)" }}>+</span>
            </div>
            <div style={{ marginTop: 14, font: "400 12.5px/1.5 Roboto, sans-serif", color: "rgba(20,19,15,.5)" }}>{t.how.gather.note}</div>
          </div>

          <div className="s-card">
            <div className="s-eyebrow" style={{ letterSpacing: ".2em" }}>{t.how.access.label}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
              {t.how.access.rows.map((row, i) => (
                <div key={row.k} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ width: 88, flex: "none", display: "inline-flex", justifyContent: "center", gap: 5 }} aria-hidden>
                    {i === 0 && ["0", "2"].map((d) => (
                      <span key={d} style={{ padding: "7px 11px", border: "1px solid rgba(20,19,15,.3)", borderRadius: 8, font: "500 14px/1 'Roboto Mono', monospace" }}>{d}</span>
                    ))}
                    {i === 1 && (
                      <>
                        <span style={{ width: 30, height: 30, border: "1px solid rgba(20,19,15,.3)", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>◀</span>
                        <span style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--s-ink-hex)", color: "var(--s-paper)", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "500 9px/1 'Roboto Mono', monospace" }}>OK</span>
                        <span style={{ width: 30, height: 30, border: "1px solid rgba(20,19,15,.3)", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>▶</span>
                      </>
                    )}
                    {i === 2 && <RecallCard n="02" w={46} h={31} size={13} />}
                  </span>
                  <span>
                    <b style={{ font: "500 12px/1 'Roboto Mono', monospace", letterSpacing: ".14em" }}>{row.k}</b>
                    <span style={{ display: "block", font: "400 13px/1.4 Roboto, sans-serif", color: "rgba(20,19,15,.55)", marginTop: 4 }}>{row.v}</span>
                  </span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(20,19,15,.12)", font: "400 10.5px/2 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(20,19,15,.5)" }}>
              {t.how.access.mono.map((line) => <span key={line} style={{ display: "block" }}>{line}</span>)}
            </div>
          </div>

          <div className="s-card" style={{ display: "flex", flexDirection: "column" }}>
            <div className="s-eyebrow" style={{ letterSpacing: ".2em" }}>{t.how.grow.label}</div>
            <p style={{ margin: "14px 0 0", font: "400 15px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.68)" }}>{t.how.grow.body}</p>
            <div style={{ display: "flex", gap: 6, alignItems: "flex-end", marginTop: "auto", paddingTop: 22, height: 60 }} aria-hidden>
              {[[12, "rgba(20,19,15,.1)"], [20, "rgba(20,19,15,.12)"], [16, "rgba(20,19,15,.1)"], [30, "rgba(193,59,34,.4)"], [26, "rgba(20,19,15,.12)"], [42, "rgba(193,59,34,.65)"], [36, "rgba(193,59,34,.5)"], [54, "#C13B22"]].map(([h, bg], i) => (
                <span key={i} style={{ flex: 1, height: h as number, borderRadius: 4, background: bg as string }} />
              ))}
            </div>
            <div style={{ marginTop: 14, font: "400 12.5px/1.5 Roboto, sans-serif", color: "rgba(20,19,15,.5)" }}>{t.how.grow.note}</div>
          </div>
        </div>
      </section>

      {/* ── 05 The platform (dark) ──────────────────────────────────────── */}
      <section className="s-dark">
        <div className="s-wrap" style={{ paddingTop: 96, paddingBottom: 96 }}>
          <h2 style={{ margin: 0, font: "600 clamp(28px,3.2vw,44px)/1.18 Archivo, sans-serif", letterSpacing: "-.01em", maxWidth: "24ch", textWrap: "pretty" }}>{t.platform.title}</h2>
          <p style={{ margin: "18px 0 0", font: "400 16px/1.6 Roboto, sans-serif", color: "rgba(242,241,238,.6)", maxWidth: "52ch" }}>{t.platform.lead}</p>

          <div style={{ marginTop: 44, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 22, padding: "22px 24px" }} aria-hidden>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 2, padding: 4, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 999, flexWrap: "wrap" }}>
                {t.platform.tabs.map((tab, i) => (
                  <span key={tab} style={{ padding: "8px 14px", borderRadius: 999, font: `${i === 1 ? 500 : 400} 12px/1 Roboto, sans-serif`, background: i === 1 ? "var(--s-paper)" : undefined, color: i === 1 ? "#141311" : "rgba(242,241,238,.7)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {tab}
                    {i === 3 && <span style={{ padding: "2px 6px", borderRadius: 999, background: "rgba(200,121,65,.18)", font: "500 9px/1 'Roboto Mono', monospace", color: "var(--s-amber)" }}>15</span>}
                  </span>
                ))}
              </div>
              <span style={{ padding: "9px 18px", borderRadius: 999, background: "var(--s-paper)", font: "500 12px/1 Roboto, sans-serif", color: "#141311" }}>{t.platform.add}</span>
            </div>
            <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14, marginTop: 20 }}>
              {t.platform.tiles.map((tile) => (
                <div key={tile.n} style={{ border: "1px solid rgba(255,255,255,.1)", borderRadius: 14, overflow: "hidden" }}>
                  <img src={tile.img} alt="" style={{ width: "100%", height: 96, objectFit: "cover", display: "block" }} />
                  <div style={{ padding: "12px 14px" }}>
                    <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span style={{ font: "300 22px/1 Roboto, sans-serif", color: "var(--s-paper)" }}>{tile.n}</span>
                      <span style={{ font: "500 13px/1 Roboto, sans-serif", color: "var(--s-paper)" }}>{tile.name}</span>
                    </span>
                    <span style={{ display: "block", font: "400 8.5px/1 'Roboto Mono', monospace", letterSpacing: ".12em", color: "var(--s-amber)", marginTop: 8 }}>{tile.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 14, marginTop: 16 }}>
            {t.platform.features.map((f) => (
              <div key={f.label} style={{ border: "1px solid rgba(255,255,255,.12)", borderRadius: 18, padding: 22 }}>
                <div style={{ font: "500 11px/1 'Roboto Mono', monospace", letterSpacing: ".18em", color: "var(--s-amber)" }}>{f.label}</div>
                <p style={{ margin: "12px 0 0", font: "400 14px/1.6 Roboto, sans-serif", color: "rgba(242,241,238,.62)" }}>{f.body}</p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, display: "inline-flex", alignItems: "baseline", gap: 12, border: "1px dashed rgba(255,255,255,.2)", borderRadius: 12, padding: "12px 18px", flexWrap: "wrap" }}>
            <span style={{ font: "400 10px/1 'Roboto Mono', monospace", letterSpacing: ".18em", color: "rgba(242,241,238,.5)" }}>{t.platform.ai.label}</span>
            <span style={{ font: "400 12.5px/1.5 Roboto, sans-serif", color: "rgba(242,241,238,.5)" }}>{t.platform.ai.body}</span>
          </div>
        </div>
      </section>

      {/* ── 06 What lives inside ────────────────────────────────────────── */}
      <section className="s-wrap s-section">
        <h2 className="s-h2 s-h2--tight">{t.inside.title}</h2>
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginTop: 40 }}>
          {t.inside.tiles.map((tile) => (
            <div key={tile.label} style={{ border: "1px solid rgba(20,19,15,.14)", borderRadius: 16, overflow: "hidden", background: "rgba(255,255,255,.5)" }}>
              {"img" in tile && tile.img ? (
                <img src={tile.img} alt="" style={{ width: "100%", height: 110, objectFit: "cover", display: "block" }} />
              ) : (
                <div style={{ height: 110, background: "repeating-linear-gradient(45deg, rgba(20,19,15,.05) 0 10px, rgba(20,19,15,.1) 10px 20px)", display: "flex", alignItems: "center", justifyContent: "center", font: "400 9px/1 'Roboto Mono', monospace", letterSpacing: ".16em", color: "rgba(20,19,15,.5)" }}>
                  {"placeholder" in tile ? tile.placeholder : ""}
                </div>
              )}
              <div style={{ padding: "14px 16px" }}>
                <div className="s-label s-label--16" style={{ fontSize: 11 }}>{tile.label}</div>
                <p style={{ margin: "8px 0 0", font: "400 12.5px/1.5 Roboto, sans-serif", color: "rgba(20,19,15,.55)" }}>{tile.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 28 }}>
          {t.inside.tags.map((tag) => <span key={tag} className="s-tag">{tag}</span>)}
        </div>
        <p style={{ margin: "26px 0 0", font: "400 16px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.68)", maxWidth: "54ch" }}>{t.inside.lead}</p>
      </section>

      {/* ── 07 Person / family split ────────────────────────────────────── */}
      <section className="s-wrap" style={{ paddingBottom: 90 }}>
        <h2 className="s-h2 s-h2--mid" style={{ margin: "0 0 36px", maxWidth: "26ch" }}>{t.split.title}</h2>
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
          <div style={{ background: "var(--s-cream)", borderRadius: 22, padding: "36px 34px" }}>
            <div className="s-eyebrow" style={{ letterSpacing: ".22em" }}>{t.split.person.label}</div>
            <div style={{ marginTop: 22, font: "300 clamp(20px,2vw,26px)/1.75 Roboto, sans-serif", color: "var(--s-ink-hex)" }}>
              {t.split.person.lines.map((l) => <span key={l} style={{ display: "block" }}>{l}</span>)}
            </div>
            <div style={{ marginTop: 18, font: "400 11px/2.1 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(20,19,15,.5)" }}>
              {t.split.person.mono.map((l) => <span key={l} style={{ display: "block" }}>{l}</span>)}
            </div>
          </div>
          <div className="s-dark" style={{ borderRadius: 22, padding: "36px 34px" }}>
            <div style={{ font: "400 11px/1 'Roboto Mono', monospace", letterSpacing: ".22em", color: "var(--s-amber)" }}>{t.split.family.label}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px", marginTop: 16 }}>
              {t.split.family.items.map((item, i) => (
                <span key={item} style={{ padding: "11px 0", borderBottom: i < 6 ? "1px solid rgba(255,255,255,.1)" : undefined, font: "400 14px/1.4 Roboto, sans-serif", color: "rgba(242,241,238,.78)" }}>{item}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 08 Postcards ────────────────────────────────────────────────── */}
      <section id="postcards" style={{ background: "var(--s-cream)" }}>
        <div className="s-wrap s-section" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 48, alignItems: "center" }}>
          <div>
            <h2 className="s-h2 s-h2--mid s-h2--tight">{t.postcards.title}</h2>
            <p style={{ margin: "20px 0 0", font: "400 16px/1.65 Roboto, sans-serif", color: "rgba(20,19,15,.68)", maxWidth: "46ch" }}>{t.postcards.lead}</p>
            <Link to="/postcards" className="s-btn s-btn--line s-btn--sm" style={{ marginTop: 28, borderColor: "rgba(20,19,15,.35)" }}>{t.postcards.cta}</Link>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 280, position: "relative" }} aria-hidden>
            <div style={{ width: "min(320px,72%)", aspectRatio: "62 / 44", background: "var(--s-card)", borderRadius: 6, boxShadow: "0 16px 40px rgba(20,19,15,.25)", transform: "rotate(-4deg)", position: "relative", overflow: "hidden" }}>
              <img src={IMG.sicily} alt="" style={{ position: "absolute", left: 8, right: 8, top: 8, height: "66%", width: "calc(100% - 16px)", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 12, right: 12, bottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ font: "400 8px/1 'Roboto Mono', monospace", letterSpacing: ".2em", color: "rgba(20,19,15,.6)" }}>{t.postcards.caption}</span>
                <span style={{ font: "700 20px/1 Archivo, sans-serif", color: "var(--s-ink-hex)" }}>02</span>
              </div>
            </div>
            <div style={{ width: "min(300px,66%)", aspectRatio: "62 / 44", background: "var(--s-card)", borderRadius: 6, boxShadow: "0 16px 40px rgba(20,19,15,.25)", transform: "rotate(4deg) translateY(26px)", position: "absolute", right: 0, bottom: 0, padding: 16, boxSizing: "border-box" }}>
              <div style={{ font: "400 7px/1 'Roboto Mono', monospace", letterSpacing: ".22em", color: "var(--s-red)" }}>{t.postcards.channel}</div>
              <div style={{ display: "inline-flex", alignItems: "baseline", gap: 4, marginTop: 5 }}>
                <span style={{ font: "700 26px/1 Archivo, sans-serif", color: "var(--s-ink-hex)" }}>02</span>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--s-red)" }} />
              </div>
              <div style={{ font: "600 13px/1.2 Archivo, sans-serif", marginTop: 6 }}>{t.postcards.cardTitle}</div>
              <div style={{ font: "italic 500 11px/1.4 'Cormorant Garamond', serif", color: "rgba(20,19,15,.7)", marginTop: 6 }}>{t.postcards.from}</div>
              <div style={{ position: "absolute", right: 14, top: 12, width: 34, height: 42, background: "var(--s-red-deep)", transform: "rotate(5deg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ font: "italic 600 18px/1 'Cormorant Garamond', serif", color: "var(--s-cream)" }}>R</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 09 Privacy ──────────────────────────────────────────────────── */}
      <section id="privacy" className="s-wrap s-section">
        <div className="s-eyebrow">{t.privacy.eyebrow}</div>
        <h2 className="s-h2">{t.privacy.title}</h2>
        <p className="s-lead s-lead--16" style={{ maxWidth: "52ch" }}>{t.privacy.lead}</p>
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", marginTop: 40 }}>
          {t.privacy.cards.map((c) => (
            <div key={c.label} style={{ border: "1px solid rgba(20,19,15,.14)", borderRadius: 18, padding: 24 }}>
              <div className="s-label s-label--16">{c.label}</div>
              <p style={{ margin: "12px 0 0", font: "400 14px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.6)" }}>{c.body}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28, font: "400 11px/1.7 'Roboto Mono', monospace", letterSpacing: ".16em", color: "rgba(20,19,15,.5)" }}>{t.privacy.mono}</div>
      </section>

      {/* ── 10 Pricing ──────────────────────────────────────────────────── */}
      <section id="pricing" className="s-wrap" style={{ paddingBottom: 90 }}>
        <h2 className="s-h2 s-h2--tight">{t.pricing.title}</h2>
        <p className="s-lead s-lead--16" style={{ maxWidth: "52ch" }}>{t.pricing.lead}</p>
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", marginTop: 40 }}>
          <div style={{ border: "1px solid rgba(20,19,15,.16)", borderRadius: 22, padding: 32, background: "rgba(255,255,255,.55)" }}>
            <div className="s-label">{t.pricing.digital.label}</div>
            <p style={{ margin: "14px 0 0", font: "400 15px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.65)" }}>{t.pricing.digital.body}</p>
            <div style={{ marginTop: 24 }}>
              <span style={{ font: "600 30px/1 Archivo, sans-serif" }}>{t.pricing.digital.price}</span>
              <span style={{ font: "400 14px/1 Roboto, sans-serif", color: "rgba(20,19,15,.55)" }}> {t.pricing.digital.per}</span>
            </div>
            <div style={{ font: "400 11px/1.5 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(20,19,15,.5)", marginTop: 9 }}>{t.pricing.digital.mono}</div>
          </div>
          <div style={{ border: "1px solid rgba(20,19,15,.3)", borderRadius: 22, padding: 32, background: "var(--s-cream)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <span className="s-label">{t.pricing.dock.label}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 12px", borderRadius: 999, background: "var(--s-ink-hex)" }} aria-hidden>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--s-amber-deep)" }} />
                <span style={{ font: "600 9px/1 Archivo, sans-serif", letterSpacing: ".08em", color: "var(--s-paper)" }}>RECALL</span>
              </span>
            </div>
            <p style={{ margin: "14px 0 0", font: "400 15px/1.6 Roboto, sans-serif", color: "rgba(20,19,15,.65)" }}>{t.pricing.dock.body}</p>
            <div style={{ marginTop: 24 }}>
              <span style={{ font: "600 30px/1 Archivo, sans-serif" }}>{t.pricing.dock.price}</span>
              <span style={{ font: "400 14px/1 Roboto, sans-serif", color: "rgba(20,19,15,.55)" }}> {t.pricing.dock.per}</span>
            </div>
            <div style={{ font: "400 11px/1.5 'Roboto Mono', monospace", letterSpacing: ".14em", color: "rgba(20,19,15,.5)", marginTop: 9 }}>{t.pricing.dock.mono}</div>
          </div>
        </div>
        <div style={{ marginTop: 16, border: "1px solid rgba(20,19,15,.16)", borderRadius: 22, padding: "26px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap", background: "rgba(255,255,255,.55)" }}>
          <div>
            <span style={{ font: "600 26px/1 Archivo, sans-serif" }}>{t.pricing.bar.price}</span>
            <span style={{ font: "400 14px/1 Roboto, sans-serif", color: "rgba(20,19,15,.55)" }}> {t.pricing.bar.per}</span>
            <div style={{ font: "400 11px/1.8 'Roboto Mono', monospace", letterSpacing: ".12em", color: "rgba(20,19,15,.5)", marginTop: 8 }}>
              {t.pricing.bar.mono}<br />{t.pricing.bar.includes}
            </div>
          </div>
          <button type="button" className="s-btn s-btn--dark s-btn--sm" onClick={request}>{t.pricing.cta}</button>
        </div>
      </section>

      {/* ── 11 Invitation ───────────────────────────────────────────────── */}
      <section id="invite" style={{ maxWidth: 760, margin: "0 auto", padding: "20px var(--s-gutter) 100px", textAlign: "center" }}>
        <h2 style={{ margin: 0, font: "600 clamp(28px,3.2vw,40px)/1.2 Archivo, sans-serif", letterSpacing: "-.01em" }}>{t.invite.title}</h2>
        <p style={{ margin: "18px auto 0", font: "400 16px/1.65 Roboto, sans-serif", color: "rgba(20,19,15,.68)", maxWidth: "48ch" }}>{t.invite.lead}</p>
        <button type="button" className="s-btn s-btn--dark" style={{ marginTop: 28 }} onClick={request}>{t.invite.cta}</button>
        <div style={{ marginTop: 16, font: "italic 300 13.5px/1.5 Roboto, sans-serif", color: "rgba(20,19,15,.5)" }}>{t.invite.note}</div>
      </section>

      {/* ── 12 Final CTA + footer ───────────────────────────────────────── */}
      <section className="s-dark">
        <div className="s-wrap" style={{ paddingTop: 100, paddingBottom: 56, textAlign: "center" }}>
          <h2 style={{ margin: "0 auto", font: "600 clamp(30px,3.6vw,50px)/1.15 Archivo, sans-serif", letterSpacing: "-.01em", maxWidth: "20ch", textWrap: "pretty" }}>{t.final.title}</h2>
          <p style={{ margin: "20px auto 0", font: "400 16px/1.65 Roboto, sans-serif", color: "rgba(242,241,238,.62)", maxWidth: "50ch" }}>{t.final.lead}</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 32, flexWrap: "wrap" }}>
            <button type="button" className="s-btn s-btn--light" onClick={request}>{t.final.cta}</button>
            <a href="#how" className="s-btn s-btn--ghost">{t.final.how}</a>
          </div>
          <div style={{ marginTop: 40, font: "400 11px/1 'Roboto Mono', monospace", letterSpacing: ".3em", color: "rgba(242,241,238,.45)" }}>{t.final.mono}</div>

          <footer style={{ marginTop: 72, paddingTop: 26, borderTop: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap", textAlign: "left" }}>
            <Wordmark size={15} light />
            <span style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
              {[["#how", t.nav.how], ["#privacy", t.nav.privacy], ["#postcards", t.nav.postcards], ["#pricing", t.nav.pricing]].map(([href, label]) => (
                <a key={href} href={href} style={{ font: "400 12.5px/1 Roboto, sans-serif", color: "rgba(242,241,238,.6)" }}>{label}</a>
              ))}
              {/* The pages every public page owes a stranger (WER XII.6, GDPR Art. 13). */}
              <Link to="/privacy" style={{ font: "400 12.5px/1 Roboto, sans-serif", color: "rgba(242,241,238,.6)" }}>{t.final.legal.privacy}</Link>
              <Link to="/terms" style={{ font: "400 12.5px/1 Roboto, sans-serif", color: "rgba(242,241,238,.6)" }}>{t.final.legal.terms}</Link>
              <Link to="/help" style={{ font: "400 12.5px/1 Roboto, sans-serif", color: "rgba(242,241,238,.6)" }}>{t.final.legal.help}</Link>
            </span>
            <span style={{ font: "400 11px/1 'Roboto Mono', monospace", color: "rgba(242,241,238,.4)" }}>{t.final.copyright}</span>
          </footer>
          <p style={{ margin: "18px 0 0", font: "400 11px/1.7 'Roboto Mono', monospace", letterSpacing: ".06em", color: "rgba(242,241,238,.4)", textAlign: "left" }}>
            {SELLER.tradeName} · {t.final.runBy} {SELLER.operator} {t.final.from} {sellerRegion(lang)} ·{" "}
            <a href={`mailto:${SELLER.email}`} style={{ color: "rgba(242,241,238,.6)" }}>{SELLER.email}</a>
          </p>
        </div>
      </section>
    </div>
  );
}
