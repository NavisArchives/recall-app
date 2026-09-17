import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useLang } from "@/lib/publicLang";
import { OnboardingChrome, PrimaryButton, LABEL, INPUT, INPUT_BORDER } from "@/components/onboarding/bits";

/**
 * Asking to be let in (M44), as the owner drew the flow on 17 Sep 2026.
 *
 * One page, one coherent walk: who you are, who it is for, which of the two
 * configurations you want (Recall on your own screen, or the Recall Dock —
 * "a media hub with a keyboard and a connected-card reader"), and how you
 * would like to pay (€25 a month, or €275 a year with one month free). Then
 * a person gets back to you and sends an invoice by hand; nothing is charged
 * here, and the page says so.
 *
 * Public, so strangers write to it, and it answers the same way whatever
 * happens behind it — new address, address that already asked, address that
 * already belongs to a family. Anything else would make this form a
 * membership oracle (M19). So there is one outcome on screen, and it is
 * honest about what it promises: that the message arrived, not that an
 * invitation will follow.
 */

type Tier = "digital" | "dock";
type Period = "monthly" | "yearly";

const COPY = {
  fr: {
    title: "Demander une invitation",
    lead: "Quatre choses, et une personne les lit. Rien n’est facturé sur cette page.",
    yourEmail: "VOTRE E-MAIL",
    yourName: "VOTRE NOM",
    forWhom: "POUR QUI EST-CE",
    forWhomHint: "Une phrase suffit — de qui il s’agit, et où vous habitez.",
    which: "QUEL RECALL",
    tiers: {
      digital: { name: "Recall", line: "Sur l’écran qu’ils ont déjà. Rien à installer." },
      dock: { name: "Recall Dock — précommander l’appareil", line: "Un média-hub avec un clavier et un lecteur de cartes connectées. Facturé séparément quand il sera prêt à être expédié." },
    },
    how: "COMMENT VOUS SOUHAITEZ PAYER",
    periods: {
      monthly: { name: "Mensuel", line: "€25 par mois, TVA comprise" },
      setup: "Plus des frais d’installation uniques — €75 pour Recall, €490 pour le Recall Dock.",
      yearly: { name: "Annuel", line: "€275 par an — un mois gratuit" },
    },
    send: "Envoyer",
    sending: "Envoi…",
    privacy: "Nous gardons ce que vous envoyez pour y répondre, et pour rien d’autre. Lisez la",
    privacyLink: "politique de confidentialité",
    thanks: "Merci",
    arrived: "Votre demande est bien arrivée. Recall est volontairement petit et les invitations partent lentement — une personne lira ceci et vous répondra à cette adresse, avec une facture si cela vous convient.",
    back: "Retour",
    failed: "Cela n’a pas pu être envoyé.",
  },
  en: {
    title: "Ask for an invitation",
    lead: "Four things, and a person reads them. Nothing is charged on this page.",
    yourEmail: "YOUR EMAIL",
    yourName: "YOUR NAME",
    forWhom: "WHO IS IT FOR",
    forWhomHint: "A sentence is plenty — who they are, and where you are.",
    which: "WHICH RECALL",
    tiers: {
      digital: { name: "Recall", line: "On the screen they already have. Nothing to install." },
      dock: { name: "Recall Dock — pre-order the device", line: "A media hub with a keyboard and a connected-card reader. Invoiced separately when it is ready to ship." },
    },
    how: "HOW YOU WOULD LIKE TO PAY",
    periods: {
      monthly: { name: "Monthly", line: "€25 a month, incl. VAT" },
      setup: "Plus a one-time setup fee — €75 for Recall, €490 for the Recall Dock.",
      yearly: { name: "Yearly", line: "€275 a year — one month free" },
    },
    send: "Send",
    sending: "Sending…",
    privacy: "We keep what you send to answer it, and for nothing else. Read the",
    privacyLink: "privacy policy",
    thanks: "Thank you",
    arrived: "Your request has arrived. Recall is small on purpose and invitations go out slowly — a person will read this and get back to you at this address, with an invoice if it is right for you.",
    back: "Back",
    failed: "That could not be sent.",
  },
  nl: {
    title: "Vraag een uitnodiging aan",
    lead: "Vier dingen, en een mens leest ze. Op deze pagina wordt niets aangerekend.",
    yourEmail: "JE E-MAIL",
    yourName: "JE NAAM",
    forWhom: "VOOR WIE IS HET",
    forWhomHint: "Eén zin volstaat — wie ze zijn, en waar jullie wonen.",
    which: "WELKE RECALL",
    tiers: {
      digital: { name: "Recall", line: "Op het scherm dat ze al hebben. Niets te installeren." },
      dock: { name: "Recall Dock — het toestel vooraf bestellen", line: "Een mediahub met klavier en lezer voor verbonden kaarten. Apart gefactureerd wanneer het verzendklaar is." },
    },
    how: "HOE JE WILT BETALEN",
    periods: {
      monthly: { name: "Maandelijks", line: "€25 per maand, incl. btw" },
      setup: "Plus een eenmalige installatiekost — €75 voor Recall, €490 voor de Recall Dock.",
      yearly: { name: "Jaarlijks", line: "€275 per jaar — één maand gratis" },
    },
    send: "Versturen",
    sending: "Bezig…",
    privacy: "We bewaren wat je stuurt om te antwoorden, en voor niets anders. Lees de",
    privacyLink: "privacyverklaring",
    thanks: "Bedankt",
    arrived: "Je aanvraag is toegekomen. Recall is bewust klein en uitnodigingen gaan traag uit — een mens leest dit en antwoordt je op dit adres, met een factuur als het bij jullie past.",
    back: "Terug",
    failed: "Dat kon niet verstuurd worden.",
  },
} as const;

const CHOICE = "flex cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 text-left transition-colors";

export function RequestInvitePage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [tier, setTier] = useState<Tier>("digital");
  const [period, setPeriod] = useState<Period>("monthly");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/onboarding/founding/request", {
        email: email.trim(),
        name: name.trim(),
        note: note.trim(),
        interested_tier: tier,
        billing_period: period,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.failed);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <OnboardingChrome>
        <div className="w-[460px] max-w-full text-center">
          <h1 className="text-[28px] font-bold leading-[1.2] tracking-[-0.01em]">{t.thanks}</h1>
          <p className="mt-3 text-[15px] leading-[1.6] text-fg-muted">{t.arrived}</p>
          <button
            type="button"
            onClick={() => navigate("/welcome")}
            className="mt-7 text-[13px] text-fg-muted underline underline-offset-2 hover:text-fg"
          >
            {t.back}
          </button>
        </div>
      </OnboardingChrome>
    );
  }

  return (
    <OnboardingChrome>
      <div className="flex w-[560px] max-w-full flex-col gap-7">
        <div className="text-center">
          <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">{t.title}</h1>
          <p className="mt-2 text-[15px] leading-[1.5] text-fg-muted">{t.lead}</p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-[18px]">
          <label>
            <span className={LABEL}>{t.yourEmail}</span>
            <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} style={INPUT_BORDER} />
          </label>

          <label>
            <span className={LABEL}>{t.yourName}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={INPUT} style={INPUT_BORDER} />
          </label>

          <label>
            <span className={LABEL}>{t.forWhom}</span>
            <textarea
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.forWhomHint}
              className="mt-2 w-full resize-none rounded-[10px] border bg-transparent px-4 py-3 text-[15px] leading-[1.55] outline-none placeholder:italic placeholder:text-white/35 focus:border-accent"
              style={INPUT_BORDER}
            />
          </label>

          {/* Which of the two, and how to pay — recorded with the request so
              the owner's doorstep shows it and the first invoice needs no
              second conversation. */}
          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>{t.which}</legend>
            {(["digital", "dock"] as Tier[]).map((k) => (
              <label key={k} className={CHOICE} style={{ borderColor: tier === k ? "var(--accent)" : "rgba(var(--ink),.22)" }}>
                <input type="radio" name="tier" className="mt-1" checked={tier === k} onChange={() => setTier(k)} />
                <span>
                  <span className="block text-[15px]">{t.tiers[k].name}</span>
                  <span className="block text-[13px] text-fg-faint">{t.tiers[k].line}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>{t.how}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(["monthly", "yearly"] as Period[]).map((k) => (
                <label key={k} className={CHOICE} style={{ borderColor: period === k ? "var(--accent)" : "rgba(var(--ink),.22)" }}>
                  <input type="radio" name="period" className="mt-1" checked={period === k} onChange={() => setPeriod(k)} />
                  <span>
                    <span className="block text-[15px]">{t.periods[k].name}</span>
                    <span className="block text-[13px] text-fg-faint">{t.periods[k].line}</span>
                  </span>
                </label>
              ))}
            </div>
            {/* The setup fee is the same whichever period they pick, so it
                belongs under the pair rather than inside either choice. */}
            <p className="mt-1 text-[12.5px] leading-[1.55] text-fg-faint">{t.periods.setup}</p>
          </fieldset>

          <p role="alert" className="h-5 text-sm text-destructive-soft" style={{ visibility: error ? "visible" : "hidden" }}>
            {error || " "}
          </p>

          <PrimaryButton type="submit" disabled={busy}>
            {busy ? t.sending : t.send}
          </PrimaryButton>
          <p className="text-center text-[12px] leading-[1.6] text-fg-faint">
            {t.privacy}{" "}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-fg">{t.privacyLink}</Link>.
          </p>
        </form>
      </div>
    </OnboardingChrome>
  );
}
