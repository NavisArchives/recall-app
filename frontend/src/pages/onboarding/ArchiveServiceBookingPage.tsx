import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { OnboardingChrome, SecondaryButton } from "@/components/onboarding/bits";
import { api } from "@/lib/api";
import { useLang } from "@/lib/publicLang";

type TimeWindow = "weekday_morning" | "weekday_afternoon" | "weekday_evening" | "saturday";

const COPY = {
  fr: {
    eyebrow: "SERVICE D’ARCHIVAGE",
    title: "Parlons de vos photos",
    lead: "Dites-nous où vous êtes et quand vous êtes disponible. Une personne vous répondra pour organiser la séance.",
    fullName: "NOM COMPLET",
    email: "E-MAIL",
    phone: "TÉLÉPHONE (FACULTATIF)",
    location: "VILLE OU CODE POSTAL",
    locationHint: "Par exemple : 1000 Bruxelles",
    availability: "QUAND POURRIONS-NOUS VOUS APPELER ?",
    windows: {
      weekday_morning: "En semaine · matin",
      weekday_afternoon: "En semaine · après-midi",
      weekday_evening: "En semaine · soir",
      saturday: "Samedi",
    },
    note: "AUTRE CHOSE À SAVOIR ? (FACULTATIF)",
    noteHint: "Le nombre approximatif de photos, leur état, une date souhaitée…",
    summary: "UNE DEMI-JOURNÉE CHEZ VOUS",
    price: "€450",
    includes: ["Jusqu’à 500 photos", "Numérisation et organisation", "Export complet de votre archive"],
    noCharge: "Rien n’est réservé ni facturé aujourd’hui.",
    send: "Demander un rendez-vous",
    sending: "Envoi…",
    privacy: "Nous utilisons ces informations uniquement pour répondre et organiser la séance.",
    privacyLink: "Confidentialité",
    back: "Retour",
    thanks: "Votre demande est arrivée",
    arrived: "Nous vous répondrons personnellement pour convenir d’un bref appel. Rien n’est encore réservé ou facturé.",
    service: "Revoir le service",
    failed: "La demande n’a pas pu être envoyée. Réessayez.",
  },
  nl: {
    eyebrow: "ARCHIEFSERVICE",
    title: "Laten we over je foto’s praten",
    lead: "Vertel ons waar je bent en wanneer je tijd hebt. Een persoon antwoordt je om de sessie af te spreken.",
    fullName: "VOLLEDIGE NAAM",
    email: "E-MAIL",
    phone: "TELEFOON (OPTIONEEL)",
    location: "GEMEENTE OF POSTCODE",
    locationHint: "Bijvoorbeeld: 1000 Brussel",
    availability: "WANNEER KUNNEN WE JE BELLEN?",
    windows: {
      weekday_morning: "Weekdag · voormiddag",
      weekday_afternoon: "Weekdag · namiddag",
      weekday_evening: "Weekdag · avond",
      saturday: "Zaterdag",
    },
    note: "NOG IETS DAT WE MOETEN WETEN? (OPTIONEEL)",
    noteHint: "Ongeveer hoeveel foto’s, hun staat, een gewenste datum…",
    summary: "EEN HALVE DAG BIJ JE THUIS",
    price: "€ 450",
    includes: ["Tot 500 foto’s", "Scannen en ordenen", "Volledige export van je archief"],
    noCharge: "Vandaag wordt niets geboekt of aangerekend.",
    send: "Een afspraak aanvragen",
    sending: "Bezig…",
    privacy: "We gebruiken deze gegevens alleen om te antwoorden en de sessie te organiseren.",
    privacyLink: "Privacy",
    back: "Terug",
    thanks: "Je aanvraag is aangekomen",
    arrived: "We antwoorden je persoonlijk om een kort gesprek af te spreken. Er is nog niets geboekt of aangerekend.",
    service: "Bekijk de dienst opnieuw",
    failed: "De aanvraag kon niet worden verstuurd. Probeer opnieuw.",
  },
  en: {
    eyebrow: "ARCHIVE SERVICE",
    title: "Let’s talk about your photographs",
    lead: "Tell us where you are and when you are free. A person will reply to arrange the session.",
    fullName: "FULL NAME",
    email: "EMAIL",
    phone: "PHONE (OPTIONAL)",
    location: "TOWN OR POSTCODE",
    locationHint: "For example: 1000 Brussels",
    availability: "WHEN COULD WE CALL YOU?",
    windows: {
      weekday_morning: "Weekday · morning",
      weekday_afternoon: "Weekday · afternoon",
      weekday_evening: "Weekday · evening",
      saturday: "Saturday",
    },
    note: "ANYTHING ELSE WE SHOULD KNOW? (OPTIONAL)",
    noteHint: "Rough number of photographs, their condition, a preferred date…",
    summary: "A HALF DAY IN YOUR HOME",
    price: "€450",
    includes: ["Up to 500 photographs", "Scanning and organising", "Complete archive export included"],
    noCharge: "Nothing is booked or charged today.",
    send: "Request a meeting",
    sending: "Sending…",
    privacy: "We use these details only to reply and arrange the session.",
    privacyLink: "Privacy",
    back: "Back",
    thanks: "Your request has arrived",
    arrived: "We will reply personally to arrange a short call. Nothing has been booked or charged yet.",
    service: "Review the service",
    failed: "The request could not be sent. Please try again.",
  },
} as const;

const WINDOWS: TimeWindow[] = [
  "weekday_morning",
  "weekday_afternoon",
  "weekday_evening",
  "saturday",
];
const INK = "#14130f";
const MUTED = "rgba(20,19,15,.62)";
const LINE = "rgba(20,19,15,.18)";
const RED = "#c13b22";
const LABEL = "block font-mono text-[10px] tracking-[0.16em]";
const FIELD =
  "mt-2 h-[50px] w-full rounded-[10px] border bg-transparent px-4 text-[15px] outline-none transition-colors focus:border-[#c13b22]";

export function ArchiveServiceBookingPage() {
  const navigate = useNavigate();
  const [lang] = useLang();
  const t = COPY[lang];
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [availability, setAvailability] = useState<TimeWindow[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function toggle(window: TimeWindow) {
    setAvailability((current) =>
      current.includes(window) ? current.filter((item) => item !== window) : [...current, window]
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (availability.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      await api.post("/onboarding/archive-service/request", {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        availability,
        note: note.trim(),
        preferred_language: lang,
      });
      setSent(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.failed);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <OnboardingChrome tone="paper">
        <div className="w-[500px] max-w-full text-center">
          <div className="s-eyebrow">{t.eyebrow}</div>
          <h1 className="mt-3 text-[clamp(28px,4vw,40px)] font-semibold leading-[1.12]" style={{ color: INK }}>
            {t.thanks}<span className="s-dot" />
          </h1>
          <p className="mx-auto mt-4 max-w-[48ch] text-[15px] leading-7" style={{ color: MUTED }}>{t.arrived}</p>
          <div className="mt-7 flex justify-center">
            <SecondaryButton onClick={() => navigate("/archive-service")}>{t.service}</SecondaryButton>
          </div>
        </div>
      </OnboardingChrome>
    );
  }

  return (
    <OnboardingChrome tone="paper" back={t.back}>
      <div className="my-4 flex w-[980px] max-w-full flex-col gap-4">
        <div className="text-center">
          <div className="s-eyebrow">{t.eyebrow}</div>
          <h1 className="mt-2 text-[clamp(28px,4vw,42px)] font-semibold leading-[1.08] tracking-[-.02em]" style={{ color: INK }}>
            {t.title}<span className="s-dot" />
          </h1>
          <p className="mx-auto mt-2 max-w-[58ch] text-[14px] leading-6" style={{ color: MUTED }}>{t.lead}</p>
        </div>

        <form onSubmit={submit} className="s-card s-card--white grid grid-cols-1 overflow-hidden md:grid-cols-[1.55fr_.85fr]">
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 md:p-7">
            <label>
              <span className={LABEL} style={{ color: MUTED }}>{t.fullName}</span>
              <input autoFocus required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={FIELD} style={{ borderColor: LINE, color: INK }} />
            </label>
            <label>
              <span className={LABEL} style={{ color: MUTED }}>{t.email}</span>
              <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} style={{ borderColor: LINE, color: INK }} />
            </label>
            <label>
              <span className={LABEL} style={{ color: MUTED }}>{t.phone}</span>
              <input type="tel" maxLength={40} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={FIELD} style={{ borderColor: LINE, color: INK }} />
            </label>
            <label>
              <span className={LABEL} style={{ color: MUTED }}>{t.location}</span>
              <input required minLength={2} maxLength={160} autoComplete="postal-code" placeholder={t.locationHint} value={location} onChange={(e) => setLocation(e.target.value)} className={`${FIELD} placeholder:italic`} style={{ borderColor: LINE, color: INK }} />
            </label>

            <fieldset className="sm:col-span-2">
              <legend className={LABEL} style={{ color: MUTED }}>{t.availability}</legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {WINDOWS.map((window) => {
                  const selected = availability.includes(window);
                  return (
                    <button key={window} type="button" aria-pressed={selected} onClick={() => toggle(window)} className="flex min-h-[46px] items-center gap-3 rounded-[10px] border px-3.5 text-left text-[14px] transition-colors" style={{ borderColor: selected ? RED : LINE, background: selected ? "rgba(193,59,34,.06)" : "transparent", color: INK }}>
                      <span aria-hidden className="flex h-4 w-4 flex-none items-center justify-center rounded-[4px] border text-[11px]" style={{ borderColor: selected ? RED : LINE, background: selected ? RED : "transparent", color: "white" }}>{selected ? "✓" : ""}</span>
                      {t.windows[window]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="sm:col-span-2">
              <span className={LABEL} style={{ color: MUTED }}>{t.note}</span>
              <textarea rows={3} maxLength={1000} placeholder={t.noteHint} value={note} onChange={(e) => setNote(e.target.value)} className="mt-2 w-full resize-none rounded-[10px] border bg-transparent px-4 py-3 text-[15px] outline-none transition-colors focus:border-[#c13b22] placeholder:italic" style={{ borderColor: LINE, color: INK }} />
            </label>

            {error && <p role="alert" className="text-sm sm:col-span-2" style={{ color: "#a6301b" }}>{error}</p>}
          </div>

          <aside className="flex flex-col justify-between border-t p-5 md:border-l md:border-t-0 md:p-7" style={{ borderColor: LINE, background: "#efe6d8" }}>
            <div>
              <div className={LABEL} style={{ color: MUTED }}>{t.summary}</div>
              <div className="mt-3 text-[44px] font-light leading-none tracking-[-.04em]" style={{ color: INK }}>{t.price}</div>
              <ul className="mt-6 space-y-3">
                {t.includes.map((item) => <li key={item} className="flex gap-2.5 text-[14px] leading-5" style={{ color: MUTED }}><span style={{ color: RED }}>✓</span>{item}</li>)}
              </ul>
            </div>
            <div className="mt-8">
              <p className="mb-3 text-[13px] font-medium" style={{ color: INK }}>{t.noCharge}</p>
              <button type="submit" disabled={busy || availability.length === 0} className="s-btn s-btn--red s-btn--block disabled:cursor-not-allowed disabled:opacity-40">{busy ? t.sending : t.send}</button>
              <p className="mt-3 text-[11.5px] leading-[1.5]" style={{ color: MUTED }}>
                {t.privacy} <Link to="/privacy" className="underline underline-offset-2">{t.privacyLink}</Link>
              </p>
            </div>
          </aside>
        </form>
      </div>
    </OnboardingChrome>
  );
}
