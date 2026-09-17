import { Link } from "react-router-dom";
import { useLang } from "@/lib/publicLang";
import { SELLER, sellerIsRegistered } from "@/lib/seller";
import { PublicPage, Clause } from "@/components/public/PublicPage";

/**
 * The terms (Belgian Code of Economic Law, Book VI — distance and off-premises
 * contracts with consumers), launch sweep.
 *
 * Every number in here is a commitment the owner was handed as a default on
 * 16 Sep 2026: prices incl. 21% VAT, a 30-day guarantee, monthly cancellation,
 * the bereavement promise (stop the same day, export within 14 days, keep 12
 * months). Change a number here and in the pricing page together.
 */

const UPDATED = { en: "16 September 2026", nl: "16 september 2026" };

export function TermsPage() {
  const [lang] = useLang();
  const seller = sellerIsRegistered()
    ? `${SELLER.legalName}${SELLER.registration ? ` (${SELLER.registration})` : ""}${SELLER.vat ? `, ${SELLER.vat}` : ""}, ${SELLER.address}`
    : null;

  if (lang === "nl") {
    return (
      <PublicPage
        eyebrow="VOORWAARDEN"
        title="Wat we beloven, en wat we van jullie vragen."
        lead={`Laatst bijgewerkt op ${UPDATED.nl}. Kort, in gewone taal, en bindend voor ons allebei.`}
        back="← Terug"
      >
        <Clause n="01" title="Wie verkoopt">
          <p>
            Recall wordt gerund door {SELLER.operator} vanuit {SELLER.regionNl}. {seller ? `Verkoper: ${seller}. ` : ""}
            E-mail: <a href={`mailto:${SELLER.email}`} className="underline underline-offset-2">{SELLER.email}</a>
            {SELLER.phone ? `, telefoon ${SELLER.phone}` : ""}.
            {!seller && " De geregistreerde verkopersgegevens (naam, ondernemingsnummer, btw-nummer, adres) verschijnen hier vóór de eerste factuur."}
          </p>
        </Clause>

        <Clause n="02" title="Wat Recall is">
          <p>
            Een persoonlijk geheugenarchief voor iemand die met geheugenverlies leeft: haar foto's, films en ingesproken
            verhalen, geordend in kanalen met een nummer, getoond op een scherm bij haar thuis en geopend met een nummer op
            de afstandsbediening of een kaart die op de lezer wordt gelegd. De familie bouwt en beheert het archief vanop
            elke telefoon of laptop. Elke maand komt er een gedrukte kaart met de post, gericht aan haar.
          </p>
          <p>
            Recall is geen medisch hulpmiddel, geen behandeling en geen vervanging voor zorg of toezicht. Het is een
            archief.
          </p>
        </Clause>

        <Clause n="03" title="Uitnodiging en account">
          <p>
            Recall is enkel op uitnodiging. Wie een archief aanmaakt, is meerderjarig, beheert de familieaccount en verklaart
            bij het aanmaken dat zij zelf toestemt met het tonen van haar leven op haar scherm — of dat wie wettelijk voor haar
            mag beslissen dat doet. Zonder die verklaring wordt geen archief geactiveerd. Zie de{" "}
            <Link to="/privacy" className="underline underline-offset-2">privacyverklaring</Link>.
          </p>
        </Clause>

        <Clause n="04" title="Prijzen en betaling">
          <p>
            Alle prijzen op <Link to="/pricing" className="underline underline-offset-2">recall.family/pricing</Link> zijn
            totaalprijzen in euro, <strong>inclusief 21% btw</strong>. Er is een eenmalige installatiekost bij de start:
            <strong>€75</strong> voor Recall, <strong>€490</strong> voor de Recall Dock, waarbij het toestel zelf inbegrepen
            is. Daarna kosten beide configuraties €25 per maand, of €275 per jaar met één maand gratis. Geen verborgen kosten.
          </p>
          <p>
            Je betaalt per factuur, via overschrijving; er worden op deze site geen kaartgegevens gevraagd. Het archief wordt
            geactiveerd na ontvangst van de eerste betaling; de maandprijs loopt vanaf die dag. Apparatuur die nog niet
            beschikbaar is, wordt pas gefactureerd wanneer ze verzendklaar is, met een concrete leverdatum.
          </p>
          <p>
            Blijft een factuur meer dan 14 dagen na de vervaldag onbetaald, dan pauzeren we de familieruimte tot ze betaald
            is. Haar scherm blijft altijd spelen.
          </p>
        </Clause>

        <Clause n="05" title="Herroepingsrecht (14 dagen) en onze garantie (30 dagen)">
          <p>
            Als consument heb je het wettelijke recht om binnen 14 dagen af te zien van de aankoop zonder reden: voor de
            dienst vanaf de dag van de overeenkomst, voor apparatuur vanaf de dag dat je ze ontvangt. Laat het ons weten per
            mail, of met het modelformulier onderaan. Vraag je ons om de familieruimte meteen te openen, dan stem je ermee in
            dat de dienst binnen die 14 dagen begint; trek je je dan toch terug, dan betaal je enkel voor de dagen dat ze
            open was.
          </p>
          <p>
            Daarbovenop: <strong>binnen 30 dagen na je eerste betaling</strong> kun je om welke reden ook stoppen en krijg je
            alles terug, ook de eenmalige kost. Apparatuur stuur je dan onbeschadigd terug; de verzendkost daarvan draag je
            zelf. Het archief blijft van jullie: je krijgt het als download.
          </p>
        </Clause>

        <Clause n="06" title="Maandelijks opzegbaar">
          <p>
            Er is geen minimumduur. Opzeggen kan elke maand, per mail; het abonnement eindigt op het einde van de betaalde
            maand. Tot dan blijft alles werken.
          </p>
        </Clause>

        <Clause n="07" title="Bij een overlijden">
          <p>
            Zeg het ons. De facturatie stopt dezelfde dag — geen opzegtermijn, geen laatste maand. Binnen 14 dagen krijg je het
            volledige archief als download (foto's, films, verhalen, teksten). We bewaren het 12 maanden, dan wordt het
            verwijderd, tenzij je anders vraagt.
          </p>
        </Clause>

        <Clause n="08" title="Jullie inhoud">
          <p>
            De foto's, films en verhalen blijven van jullie. Je geeft ons enkel het recht ze te bewaren en te tonen zoals de
            dienst het vraagt. Je zorgt ervoor dat je ze mag delen — ook wat andere mensen op de foto's betreft. Wat
            onrechtmatig is, verwijderen we na melding.
          </p>
        </Clause>

        <Clause n="09" title="Apparatuur">
          <p>
            Wat er per configuratie toekomt, staat op de prijzenpagina. Op apparatuur geldt de wettelijke garantie van twee
            jaar. Een defect toestel wordt hersteld of vervangen; schrijf ons. Een scherm dat wij leveren bewaart het archief
            op het toestel zelf — behandel het als een fotoalbum dat in huis staat.
          </p>
        </Clause>

        <Clause n="10" title="Beschikbaarheid en aansprakelijkheid">
          <p>
            We doen wat redelijkerwijs kan om Recall dag en nacht te laten werken en om onderbrekingen kort te houden, maar
            een dienst over het internet is nooit ononderbroken. We zijn niet aansprakelijk voor schade die voortkomt uit het
            gebruik van het archief als iets anders dan een archief. Waar de wet het toelaat, is onze aansprakelijkheid
            beperkt tot wat je de voorbije 12 maanden aan ons betaalde. Niets hier beperkt jullie wettelijke rechten als
            consument.
          </p>
        </Clause>

        <Clause n="11" title="Wijzigingen">
          <p>
            Veranderen deze voorwaarden of de prijzen, dan verwittigen we de beheerder van het archief minstens 30 dagen
            vooraf per mail. Ben je niet akkoord, dan kun je opzeggen vóór de wijziging ingaat.
          </p>
        </Clause>

        <Clause n="12" title="Recht, geschillen, klachten">
          <p>
            Belgisch recht is van toepassing. Een geschil hoort voor de rechtbank van je woonplaats. Eerst praten we: schrijf
            naar <a href={`mailto:${SELLER.email}`} className="underline underline-offset-2">{SELLER.email}</a>. Kom je er met
            ons niet uit, dan kun je terecht bij de Consumentenombudsdienst (
            <a href="https://consumentenombudsdienst.be" className="underline underline-offset-2">consumentenombudsdienst.be</a>) of
            het Europese platform voor onlinegeschillen (
            <a href="https://ec.europa.eu/odr" className="underline underline-offset-2">ec.europa.eu/odr</a>).
          </p>
        </Clause>

        <Clause title="Modelformulier voor herroeping">
          <p className="whitespace-pre-line font-mono text-[13px] leading-[1.7]">
            {`Aan ${SELLER.tradeName}${seller ? ` (${seller})` : ""}, ${SELLER.email}:

Ik/Wij (*) deel/delen (*) u hiermee mede dat ik/wij (*) onze overeenkomst
betreffende de verkoop van de volgende goederen/levering van de volgende
dienst (*) herroep/herroepen (*):
— besteld op (*) / ontvangen op (*):
— naam/namen consument(en):
— adres consument(en):
— handtekening (alleen op papier):
— datum:

(*) doorhalen wat niet van toepassing is`}
          </p>
        </Clause>
      </PublicPage>
    );
  }

  return (
    <PublicPage
      eyebrow="TERMS"
      title="What we promise, and what we ask of you."
      lead={`Last updated ${UPDATED.en}. Short, in plain words, and binding on both of us.`}
      back="← Back"
    >
      <Clause n="01" title="Who sells">
        <p>
          Recall is run by {SELLER.operator} from {SELLER.region}. {seller ? `Seller: ${seller}. ` : ""}
          Email: <a href={`mailto:${SELLER.email}`} className="underline underline-offset-2">{SELLER.email}</a>
          {SELLER.phone ? `, phone ${SELLER.phone}` : ""}.
          {!seller && " Registered seller details (name, company number, VAT number, address) appear here before the first invoice is issued."}
        </p>
      </Clause>

      <Clause n="02" title="What Recall is">
        <p>
          A personal memory archive for someone living with memory loss: her photographs, films and recorded stories, arranged
          in numbered channels, shown on a screen in her home and opened with a number on the remote or a card laid on the
          reader. The family builds and manages the archive from any phone or laptop. Every month a printed card arrives in
          the post, addressed to her.
        </p>
        <p>Recall is not a medical device, not a treatment and not a substitute for care or supervision. It is an archive.</p>
      </Clause>

      <Clause n="03" title="Invitation and account">
        <p>
          Recall is invitation-only. Whoever creates an archive is an adult, manages the family account, and declares at
          creation that she herself consents to her life being shown on her screen — or that whoever may legally decide for
          her does. No archive is activated without that declaration. See the{" "}
          <Link to="/privacy" className="underline underline-offset-2">privacy policy</Link>.
        </p>
      </Clause>

      <Clause n="04" title="Prices and payment">
        <p>
          All prices on <Link to="/pricing" className="underline underline-offset-2">recall.family/pricing</Link> are total
          prices in euro, <strong>including 21% VAT</strong>. There is a one-time setup fee at the start:
          <strong>€75</strong> for Recall, <strong>€490</strong> for the Recall Dock, which includes the device itself.
          After that both configurations cost €25 a month, or €275 a year with one month free. No hidden costs.
        </p>
        <p>
          You pay by invoice, by bank transfer; no card details are asked for on this site. The archive is activated when the
          first payment arrives; the monthly price runs from that day. Hardware that is not yet available is invoiced only
          when it is ready to ship, with a concrete delivery date.
        </p>
        <p>
          If an invoice stays unpaid more than 14 days after its due date, we pause the family workspace until it is paid. Her
          screen always keeps playing.
        </p>
      </Clause>

      <Clause n="05" title="Right of withdrawal (14 days) and our guarantee (30 days)">
        <p>
          As a consumer you have the legal right to withdraw from the purchase within 14 days without giving a reason: for
          the service from the day of the contract, for hardware from the day you receive it. Tell us by email, or with the
          model form at the bottom. If you ask us to open the workspace straight away, you agree that the service starts
          within those 14 days; if you then withdraw, you pay only for the days it was open.
        </p>
        <p>
          On top of that: <strong>within 30 days of your first payment</strong> you can stop for any reason and get everything
          back, the one-time amount included. Hardware goes back undamaged; you bear its return postage. The archive stays
          yours: you receive it as a download.
        </p>
      </Clause>

      <Clause n="06" title="Cancel any month">
        <p>
          There is no minimum term. Cancel any month by email; the subscription ends at the end of the paid month. Until then
          everything keeps working.
        </p>
      </Clause>

      <Clause n="07" title="On a death">
        <p>
          Tell us. Billing stops the same day — no notice period, no last month. Within 14 days you receive the whole archive
          as a download (photographs, films, stories, text). We keep it 12 months, then delete it, unless you ask otherwise.
        </p>
      </Clause>

      <Clause n="08" title="Your content">
        <p>
          The photographs, films and stories remain yours. You give us only the right to store and show them as the service
          requires. You make sure you may share them — including as regards other people in the pictures. What is unlawful we
          remove on notice.
        </p>
      </Clause>

      <Clause n="09" title="Hardware">
        <p>
          What arrives with each configuration is on the pricing page. Hardware carries the legal two-year guarantee. A faulty
          device is repaired or replaced; write to us. A screen we supply keeps the archive on the device itself — treat it as
          a photo album that lives in the house.
        </p>
      </Clause>

      <Clause n="10" title="Availability and liability">
        <p>
          We do what can reasonably be done to keep Recall running day and night and to keep interruptions short, but a
          service over the internet is never uninterrupted. We are not liable for damage arising from using the archive as
          anything other than an archive. Where the law allows, our liability is limited to what you paid us in the past 12
          months. Nothing here limits your legal rights as a consumer.
        </p>
      </Clause>

      <Clause n="11" title="Changes">
        <p>
          If these terms or the prices change, we tell the archive's admin by email at least 30 days ahead. If you do not
          agree, you can cancel before the change takes effect.
        </p>
      </Clause>

      <Clause n="12" title="Law, disputes, complaints">
        <p>
          Belgian law applies. A dispute belongs before the court of your place of residence. We talk first: write to{" "}
          <a href={`mailto:${SELLER.email}`} className="underline underline-offset-2">{SELLER.email}</a>. If we cannot resolve it,
          you can turn to the Belgian Consumer Mediation Service (
          <a href="https://consumerombudsman.be" className="underline underline-offset-2">consumerombudsman.be</a>) or the European
          online dispute resolution platform (
          <a href="https://ec.europa.eu/odr" className="underline underline-offset-2">ec.europa.eu/odr</a>).
        </p>
      </Clause>

      <Clause title="Model withdrawal form">
        <p className="whitespace-pre-line font-mono text-[13px] leading-[1.7]">
          {`To ${SELLER.tradeName}${seller ? ` (${seller})` : ""}, ${SELLER.email}:

I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract
of sale of the following goods (*) / for the provision of the following
service (*):
— ordered on (*) / received on (*):
— name of consumer(s):
— address of consumer(s):
— signature of consumer(s) (only if this form is notified on paper):
— date:

(*) delete as appropriate`}
        </p>
      </Clause>
    </PublicPage>
  );
}
