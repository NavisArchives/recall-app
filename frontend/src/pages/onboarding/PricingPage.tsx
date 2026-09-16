import { useNavigate } from "react-router-dom";
import { useLang } from "@/lib/publicLang";
import { LangToggle } from "@/components/login/LangToggle";
import { PublicFooter } from "@/components/public/PublicFooter";

/**
 * The four configurations (backlog #2, priced by 15-product-ladder.md).
 *
 * The ladder's own rules, kept: every tier has a card arriving in the post,
 * so no tier is labelled "with postcards" — the ladder is frequency and
 * access method. The up-front price is real; the monthly shows the ladder's
 * pinned figure as "from €X — confirmed at your invoice" (owner, 28 Aug:
 * hold the public commitment until he confirms). "Connected" is the word
 * for NFC — never the product name.
 */

const COPY = {
  en: {
    eyebrow: "WHAT RECALL COSTS",
    title: "One archive, four ways to hold it.",
    lead:
      "Every configuration is the same archive and the same subscription loop — a card in the letterbox, memories on the screen. What changes is the hardware in the room and how often something arrives.",
    once: "one-time · incl. 21% VAT · setup and your first memories",
    monthly: (n: number) => `then from €${n}/month incl. VAT — confirmed at your invoice`,
    askUs: "Ask us",
    inDevelopment: "In development. The price is confirmed when it ships — not before.",
    arrives: "What arrives",
    includes: "Every configuration includes",
    included: [
      "The personal archive — channels, photographs, films, stories",
      "The family workspace, from any phone or laptop",
      "A card in the post, addressed to them, opening a channel on their screen",
      "Storage, updates and a person to email",
    ],
    tiers: [
      { name: "Recall Archive", price: 49, monthly: 20,
        arrives: "One printed card a month", hardware: "Their own screen — nothing to install" },
      { name: "Recall Control", price: 160, monthly: 20,
        arrives: "One printed card a month", hardware: "The Recall Control — one remote, made simple" },
      { name: "Recall Connect", price: 200, monthly: 29,
        arrives: "One card a week", hardware: "Control + the connected-card reader" },
      { name: "Recall Dock", price: null, monthly: null,
        arrives: "One connected card a week", hardware: "Computer, reader and control in one dock" },
    ],
    cta: "Request an invitation",
    note: "Recall is invitation-only. Payment is by invoice after your invitation is approved — no card details on this site.",
    smallPrint: "The small print, in full",
    promises: [
      "Every price is the total you pay, including 21% VAT. No hidden costs, no minimum term.",
      "Fixed monthly price. Cancel any month by email; it ends at the end of the paid month.",
      "30-day guarantee: stop within 30 days of your first payment and everything comes back, the one-time amount included.",
      "On a death, billing stops the day you tell us. You receive the whole archive as a download within 14 days.",
      "Setup is included. Recall works with the screen you already own; hardware arrives by post, from Flanders.",
      "The legal 14-day right of withdrawal applies as well. Terms and the model form are on the terms page.",
    ],
    back: "← Back",
  },
  nl: {
    eyebrow: "WAT RECALL KOST",
    title: "Eén archief, vier manieren om het vast te houden.",
    lead:
      "Elke configuratie is hetzelfde archief en dezelfde kringloop — een kaart in de brievenbus, herinneringen op het scherm. Wat verschilt, is de apparatuur in de kamer en hoe vaak er iets toekomt.",
    once: "eenmalig · incl. 21% btw · opstart en de eerste herinneringen",
    monthly: (n: number) => `daarna vanaf €${n}/maand incl. btw — bevestigd op je factuur`,
    askUs: "Vraag ernaar",
    inDevelopment: "In ontwikkeling. De prijs wordt bevestigd wanneer het verzendklaar is — niet eerder.",
    arrives: "Wat er toekomt",
    includes: "Elke configuratie omvat",
    included: [
      "Het persoonlijke archief — kanalen, foto's, films, verhalen",
      "De familieruimte, vanop elke telefoon of laptop",
      "Een kaart met de post, aan haar gericht, die een kanaal op haar scherm opent",
      "Opslag, updates en een mens die je kunt mailen",
    ],
    tiers: [
      { name: "Recall Archive", price: 49, monthly: 20,
        arrives: "Eén gedrukte kaart per maand", hardware: "Hun eigen scherm — niets te installeren" },
      { name: "Recall Control", price: 160, monthly: 20,
        arrives: "Eén gedrukte kaart per maand", hardware: "De Recall Control — één afstandsbediening, eenvoudig gemaakt" },
      { name: "Recall Connect", price: 200, monthly: 29,
        arrives: "Eén kaart per week", hardware: "Control + de lezer voor verbonden kaarten" },
      { name: "Recall Dock", price: null, monthly: null,
        arrives: "Eén verbonden kaart per week", hardware: "Computer, lezer en bediening in één dock" },
    ],
    cta: "Vraag een uitnodiging aan",
    note: "Recall is enkel op uitnodiging. Betalen gaat per factuur nadat je uitnodiging is goedgekeurd — geen kaartgegevens op deze site.",
    smallPrint: "De kleine lettertjes, voluit",
    promises: [
      "Elke prijs is het totaal dat je betaalt, inclusief 21% btw. Geen verborgen kosten, geen minimumduur.",
      "Vaste maandprijs. Maandelijks opzegbaar per mail; het eindigt op het einde van de betaalde maand.",
      "30 dagen garantie: stop binnen 30 dagen na je eerste betaling en je krijgt alles terug, ook het eenmalige bedrag.",
      "Bij een overlijden stopt de facturatie de dag dat je het ons zegt. Binnen 14 dagen krijg je het volledige archief als download.",
      "Installatie inbegrepen. Recall werkt op het scherm dat je al hebt; apparatuur komt met de post, vanuit Vlaanderen.",
      "Het wettelijke herroepingsrecht van 14 dagen geldt daarbovenop. Voorwaarden en modelformulier staan op de voorwaardenpagina.",
    ],
    back: "← Terug",
  },
};

export function PricingPage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];

  return (
    <div className="scroll-thin flex h-full flex-col overflow-y-auto">
      <header
        className="flex h-[84px] flex-none items-center justify-between px-6 md:px-14"
        style={{ borderBottom: "1px solid rgba(var(--ink),.12)" }}
      >
        <button type="button" onClick={() => navigate("/")} className="flex items-baseline gap-3.5">
          <span className="text-[17px] font-medium">Recall</span>
          <span className="hidden text-[13px] font-light italic text-fg-faint sm:inline">
            A living archive
          </span>
        </button>
        <div className="flex items-center gap-4">
          <LangToggle />
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-[14px] leading-none text-fg-muted transition-colors hover:text-fg"
          >
            {t.back}
          </button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1080px] px-6 py-14 md:px-10">
        <p className="font-mono text-[11px] leading-none tracking-[0.18em] text-accent">
          {t.eyebrow}
        </p>
        <h1
          className="mt-5 text-[34px] font-bold leading-[1.15] md:text-[44px]"
          style={{ letterSpacing: "-.015em", textWrap: "balance" }}
        >
          {t.title}
        </h1>
        <p className="mt-4 max-w-[62ch] text-[16px] leading-[1.65] text-fg-muted" style={{ textWrap: "pretty" }}>
          {t.lead}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {t.tiers.map((tier) => (
            <div
              key={tier.name}
              className="flex flex-col rounded-[18px] p-6"
              style={{ border: "1px solid rgba(var(--ink),.14)", background: "rgba(var(--ink),.03)" }}
            >
              <h2 className="text-[17px] font-medium">{tier.name}</h2>
              {/* A tier without a settled cost shows no number (15-product-ladder:
                  "settle the real production cost before this number goes on a
                  page"). The Dock lands above its old price at 1–10 units. */}
              {tier.price === null ? (
                <>
                  <p className="mt-4 text-[28px] font-light leading-none">{t.askUs}</p>
                  <p className="mt-1.5 text-[12px] leading-[1.5] text-fg-faint">{t.inDevelopment}</p>
                </>
              ) : (
                <>
                  <p className="mt-4 text-[36px] font-light leading-none" style={{ fontVariantNumeric: "tabular-nums" }}>
                    €{tier.price}
                  </p>
                  <p className="mt-1.5 text-[12px] leading-[1.5] text-fg-faint">{t.once}</p>
                  <p className="mt-1 text-[12.5px] leading-[1.5]" style={{ color: "var(--accent-soft)" }}>
                    {t.monthly(tier.monthly as number)}
                  </p>
                </>
              )}
              <div className="mt-5 flex flex-col gap-2 border-t border-line-soft pt-5 text-[13.5px] leading-[1.55]">
                <p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-faint">
                    {t.arrives}
                  </span>
                  <span className="mt-0.5 block">{tier.arrives}</span>
                </p>
                <p className="text-fg-muted">{tier.hardware}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-[18px] p-6" style={{ border: "1px solid rgba(var(--ink),.14)" }}>
          <p className="font-mono text-[11px] tracking-[0.18em] text-accent">{t.includes}</p>
          <ul className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {t.included.map((line) => (
              <li key={line} className="flex gap-2.5 text-[14px] leading-[1.6] text-fg-muted">
                <span className="mt-[9px] size-1 flex-none rounded-full" style={{ background: "var(--accent-soft)" }} aria-hidden />
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 rounded-[18px] p-6" style={{ border: "1px solid rgba(var(--ink),.14)" }}>
          <p className="font-mono text-[11px] tracking-[0.18em] text-accent">{t.smallPrint}</p>
          <ul className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {t.promises.map((line) => (
              <li key={line} className="flex gap-2.5 text-[14px] leading-[1.6] text-fg-muted">
                <span className="mt-[9px] size-1 flex-none rounded-full" style={{ background: "var(--accent-soft)" }} aria-hidden />
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-col items-start gap-4">
          <button
            type="button"
            onClick={() => navigate("/request")}
            className="rounded-[12px] bg-accent px-8 py-[17px] text-[15px] font-medium leading-none text-accent-foreground transition-opacity hover:opacity-90"
          >
            {t.cta}
          </button>
          <p className="max-w-[62ch] text-[13px] leading-[1.6] text-fg-faint">{t.note}</p>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
