import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  OnboardingChrome,
  PrimaryButton,
  CodeBoxes,
  LABEL,
  INPUT,
  INPUT_BORDER,
} from "@/components/onboarding/bits";

/**
 * Sign up, frames 11a–11c. One toggle decides the path: the person the
 * archive is about, or the person setting it up for them. Either way the
 * signer owns the archive and manages it — the first contributor is the
 * admin. The archive is created the moment its person is known; inviting
 * the others is the last step and can wait.
 */

type About = "me" | "someone";
type Step = "who" | "verify" | "subject" | "pin" | "invites";

// "She is my Mother" describes the subject; what the shelf shows under the
// signer's own name is the other direction of the same fact.
const RELATION_OPTIONS: [string, string][] = [
  ["Mother", "Child"],
  ["Father", "Child"],
  ["Grandmother", "Grandchild"],
  ["Grandfather", "Grandchild"],
  ["Wife", "Spouse"],
  ["Husband", "Spouse"],
  ["Partner", "Partner"],
  ["Sister", "Sibling"],
  ["Brother", "Sibling"],
  ["Friend", "Friend"],
  ["Someone I care for", "Caregiver"],
];

const INVITE_RELATIONS = [
  "Daughter",
  "Son",
  "Grandchild",
  "Sister",
  "Brother",
  "Wife",
  "Husband",
  "Partner",
  "Friend",
  "Neighbour",
  "Caregiver",
  "Nurse",
];

interface InviteRow {
  name: string;
  email: string;
  relationship: string;
}

interface InviteResult {
  email: string;
  sent: boolean;
  code?: string;
  error?: string;
}

export function SignUpPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();

  const [step, setStep] = useState<Step>("who");
  const [about, setAbout] = useState<About>("me");
  const [yourName, setYourName] = useState("");
  const [email, setEmail] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [location, setLocation] = useState("");
  const [relationship, setRelationship] = useState(RELATION_OPTIONS[0][0]);

  const [invites, setInvites] = useState<InviteRow[]>([
    { name: "", email: "", relationship: INVITE_RELATIONS[0] },
  ]);
  const [results, setResults] = useState<InviteResult[] | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [checking, setChecking] = useState(false);
  // The proof that *this* browser answered the code. Held in memory only: it
  // is spent once, by the sign-up call, and never written anywhere.
  const [receipt, setReceipt] = useState("");
  const [pin, setPin] = useState("");

  const subjectFirst = (about === "me" ? yourName : subjectName).trim().split(/\s+/)[0] || "";

  // The founder proves the address before anything is created: a code goes
  // to the inbox, and only the inbox knows it.
  async function sendCode() {
    setBusy(true);
    setError(null);
    try {
      await api.post("/onboarding/verify-email/send", {
        email: email.trim(),
        name: yourName.trim(),
      });
      setVerifyCode("");
      setStep("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The code could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  async function checkCode(code: string) {
    setChecking(true);
    setError(null);
    try {
      const proof = await api.post<{ receipt: string }>("/onboarding/verify-email/check", {
        email: email.trim(),
        code,
      });
      setReceipt(proof.receipt);
      setStep(about === "me" ? "pin" : "subject");
    } catch (err) {
      setError(err instanceof Error ? err.message : "This code is not valid any more.");
      setVerifyCode("");
    } finally {
      setChecking(false);
    }
  }

  async function createArchive() {
    setBusy(true);
    setError(null);
    try {
      await api.post("/onboarding/sign-up", {
        about,
        your_name: yourName.trim(),
        email: email.trim(),
        receipt,
        pin,
        subject: {
          full_name: (about === "me" ? yourName : subjectName).trim(),
          birth_date: birthDate || null,
          location: location.trim() || null,
        },
        relationship:
          about === "someone"
            ? (RELATION_OPTIONS.find(([label]) => label === relationship)?.[1] ?? null)
            : null,
      });
      await refresh();
      setStep("invites");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The archive could not be created.");
    } finally {
      setBusy(false);
    }
  }

  async function sendInvites() {
    const rows = invites.filter((r) => r.name.trim() || r.email.trim());
    if (rows.length === 0) {
      navigate("/admin", { replace: true });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ results: InviteResult[] }>("/onboarding/invites", {
        invites: rows,
      });
      if (res.results.every((r) => r.sent)) {
        navigate("/admin", { replace: true });
      } else {
        // Some codes did not travel by mail; show them once so the admin can
        // pass them on in person, then continue.
        setResults(res.results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "The invitations could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  const stepLabel =
    step === "who"
      ? undefined
      : step === "subject"
        ? "STEP 2 OF 3 · THE PERSON"
        : "STEP 3 OF 3 · CONTRIBUTORS";

  return (
    <OnboardingChrome step={stepLabel}>
      {step === "who" && (
        <div className="flex w-[520px] flex-col gap-7">
          <div className="text-center">
            <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">
              Welcome to Recall
            </h1>
            <p className="mt-2 text-[15px] leading-[1.5] text-fg-muted">
              Every archive is built around one person.
            </p>
          </div>

          <div
            className="flex gap-1 rounded-xl p-1"
            style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)" }}
          >
            {(
              [
                ["me", "This archive is about me"],
                ["someone", "I'm setting it up for someone"],
              ] as [About, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setAbout(key)}
                className="flex-1 rounded-[9px] px-2.5 py-3.5 text-center text-sm transition-colors"
                style={
                  about === key
                    ? { background: "var(--accent)", color: "#fff", fontWeight: 500 }
                    : { color: "var(--fg-muted)" }
                }
              >
                {label}
              </button>
            ))}
          </div>

          <form
            className="flex flex-col gap-[18px]"
            onSubmit={(e) => {
              e.preventDefault();
              void sendCode();
            }}
          >
            <label>
              <span className={LABEL}>{about === "me" ? "FULL NAME" : "YOUR FULL NAME"}</span>
              <input
                autoFocus
                required
                value={yourName}
                onChange={(e) => setYourName(e.target.value)}
                className={INPUT}
                style={INPUT_BORDER}
              />
            </label>

            <label>
              <span className={LABEL}>YOUR EMAIL</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={INPUT}
                style={INPUT_BORDER}
              />
            </label>

            {about === "me" && (
              <div className="flex gap-[18px]">
                <label className="w-[180px] flex-none">
                  <span className={LABEL}>BIRTH DATE</span>
                  <input
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className={INPUT}
                    style={INPUT_BORDER}
                  />
                </label>
                <label className="flex-1">
                  <span className={LABEL}>LOCATION</span>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Brussels, Belgium"
                    className={INPUT}
                    style={INPUT_BORDER}
                  />
                </label>
              </div>
            )}

            <p
              role="alert"
              className="h-5 text-sm text-destructive"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <div className="flex flex-col gap-3.5">
              <PrimaryButton type="submit" disabled={busy}>
                {busy ? "Sending code…" : "Continue"}
              </PrimaryButton>
              <p className="text-center text-xs leading-[1.5] text-fg-faint">
                We'll email you a code to confirm the address, then
                {about === "me" ? " ask for an admin PIN." : " ask about them."}
              </p>
            </div>
          </form>
        </div>
      )}

      {step === "verify" && (
        <div className="flex w-[560px] flex-col items-center gap-8 text-center">
          <div>
            <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">
              Check your email
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-fg-muted">
              We sent a 6-character code to {email.trim()}.
            </p>
          </div>

          <CodeBoxes
            length={6}
            value={verifyCode}
            onValue={(next) => {
              setVerifyCode(next);
              if (next.length === 6 && !checking) void checkCode(next);
            }}
          />

          <p
            role="alert"
            className="h-5 text-sm"
            style={{
              visibility: error || checking || busy ? "visible" : "hidden",
              color: error ? "var(--destructive)" : "var(--fg-faint)",
            }}
          >
            {checking || busy ? "Checking…" : error || " "}
          </p>

          <div className="flex gap-8 text-[13px] text-fg-muted">
            <button type="button" onClick={() => setStep("who")} className="hover:text-fg">
              ← Use a different address
            </button>
            <button type="button" onClick={() => void sendCode()} className="hover:text-fg">
              Resend the code
            </button>
          </div>
        </div>
      )}

      {/*
        The founder's PIN.

        Passwordless is for the subject alone — the app exists because she
        cannot reliably recall things. An administrator has no such excuse,
        and their profile can delete every memory in the archive. On the
        family screen that stays signed in so her display is never
        interrupted, this PIN is what stands between a visitor and admin.
      */}
      {step === "pin" && (
        <div className="flex w-[560px] flex-col items-center gap-8 text-center">
          <div>
            <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">
              Choose your admin PIN
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-fg-muted">
              Six digits, entered when you manage the archive from the family screen.
              {about === "me" && " Your own display profile stays open without one."}
            </p>
          </div>

          <CodeBoxes
            length={6}
            value={pin}
            onValue={setPin}
            masked
            digitsOnly
            boxWidth={56}
            boxHeight={70}
          />

          <p
            role="alert"
            className="h-5 text-sm"
            style={{
              visibility: error || busy ? "visible" : "hidden",
              color: error ? "var(--destructive)" : "var(--fg-faint)",
            }}
          >
            {busy ? "Creating…" : error || " "}
          </p>

          <div className="w-[320px]">
            <PrimaryButton
              type="button"
              disabled={busy || pin.length !== 6}
              onClick={() => void createArchive()}
            >
              {busy ? "Creating…" : `Create ${subjectFirst || "the"}'s archive`}
            </PrimaryButton>
          </div>

          <button
            type="button"
            onClick={() => setStep(about === "me" ? "verify" : "subject")}
            className="text-[13px] text-fg-muted hover:text-fg"
          >
            ← Back
          </button>
        </div>
      )}

      {step === "subject" && (
        <div className="flex w-[520px] flex-col gap-7">
          <div className="text-center">
            <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">
              Who are you creating this archive for?
            </h1>
            <p className="mt-2 text-[15px] leading-[1.5] text-fg-muted">
              You'll manage it as admin, {yourName.trim().split(/\s+/)[0]}. This is their shelf.
            </p>
          </div>

          <form
            className="flex flex-col gap-[18px]"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              setStep("pin");
            }}
          >
            <label>
              <span className={LABEL}>THEIR FULL NAME</span>
              <input
                autoFocus
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className={INPUT}
                style={INPUT_BORDER}
              />
            </label>

            <div className="flex gap-[18px]">
              <label className="w-[180px] flex-none">
                <span className={LABEL}>BIRTH DATE</span>
                <input
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className={INPUT}
                  style={INPUT_BORDER}
                />
              </label>
              <label className="flex-1">
                <span className={LABEL}>LOCATION</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Brussels, Belgium"
                  className={INPUT}
                  style={INPUT_BORDER}
                />
              </label>
            </div>

            <label>
              <span className={LABEL}>THEY ARE MY</span>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className={INPUT}
                style={{ ...INPUT_BORDER, background: "#0a0a0a" }}
              >
                {RELATION_OPTIONS.map(([label]) => (
                  <option key={label} value={label}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <p
              role="alert"
              className="h-5 text-sm text-destructive"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <PrimaryButton type="submit" disabled={!subjectName.trim()}>
              Continue
            </PrimaryButton>
          </form>
        </div>
      )}

      {step === "invites" && !results && (
        <div className="flex w-[760px] flex-col gap-7">
          <div className="text-center">
            <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">
              Who will help build {subjectFirst}'s archive?
            </h1>
            <p className="mt-2 text-[15px] leading-[1.5] text-fg-muted">
              They'll get an email with a personal login code — no password to remember.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div
              className="grid gap-3 px-[18px] font-mono text-[10px] tracking-[0.16em] text-fg-faint"
              style={{ gridTemplateColumns: "1fr 1.3fr 150px" }}
            >
              <span>NAME</span>
              <span>EMAIL</span>
              <span>THEY ARE {subjectFirst.toUpperCase()}'S</span>
            </div>

            {invites.map((row, i) => (
              <div
                key={i}
                className="grid h-[56px] items-center gap-3 rounded-xl px-[18px]"
                style={{
                  gridTemplateColumns: "1fr 1.3fr 150px",
                  border: `1px ${row.name || row.email ? "solid rgba(255,255,255,.22)" : "dashed rgba(255,255,255,.25)"}`,
                }}
              >
                <input
                  value={row.name}
                  placeholder="Full name"
                  onChange={(e) =>
                    setInvites((list) =>
                      list.map((r, j) => (j === i ? { ...r, name: e.target.value } : r))
                    )
                  }
                  className="bg-transparent text-[15px] outline-none placeholder:text-white/25"
                />
                <input
                  type="email"
                  value={row.email}
                  placeholder="email@example.com"
                  onChange={(e) =>
                    setInvites((list) =>
                      list.map((r, j) => (j === i ? { ...r, email: e.target.value } : r))
                    )
                  }
                  className="bg-transparent text-[15px] outline-none placeholder:text-white/25"
                />
                <select
                  value={row.relationship}
                  onChange={(e) =>
                    setInvites((list) =>
                      list.map((r, j) => (j === i ? { ...r, relationship: e.target.value } : r))
                    )
                  }
                  className="bg-transparent text-[15px] outline-none"
                  style={{ background: "#0a0a0a" }}
                >
                  {INVITE_RELATIONS.map((rel) => (
                    <option key={rel} value={rel}>
                      {rel}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setInvites((list) => [
                  ...list,
                  { name: "", email: "", relationship: INVITE_RELATIONS[0] },
                ])
              }
              className="px-[18px] text-left text-[13px] text-fg-muted hover:text-fg"
            >
              + Add another person
            </button>
          </div>

          <p
            role="alert"
            className="h-5 text-center text-sm text-destructive"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <div className="flex items-center gap-5">
            <div className="flex-1">
              <PrimaryButton onClick={() => void sendInvites()} disabled={busy}>
                {busy
                  ? "Sending…"
                  : (() => {
                      const n = invites.filter((r) => r.name.trim() && r.email.trim()).length;
                      return n > 0 ? `Send ${n} invite${n === 1 ? "" : "s"}` : "Send invites";
                    })()}
              </PrimaryButton>
            </div>
            <button
              type="button"
              onClick={() => navigate("/admin", { replace: true })}
              className="text-[13px] text-fg-muted hover:text-fg"
            >
              Skip for now
            </button>
          </div>
        </div>
      )}

      {step === "invites" && results && (
        <div className="flex w-[560px] flex-col gap-6">
          <div className="text-center">
            <h1 className="text-[28px] font-bold leading-[1.2]">Some invitations need a hand</h1>
            <p className="mt-2 text-[15px] leading-[1.5] text-fg-muted">
              These codes could not be emailed. Pass them on yourself — each works once.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            {results.map((r) => (
              <div
                key={r.email}
                className="flex items-center justify-between rounded-xl px-5 py-3.5"
                style={{ border: "1px solid rgba(255,255,255,.16)" }}
              >
                <span className="text-sm">{r.email}</span>
                {r.sent ? (
                  <span className="text-sm text-fg-faint">Sent ✓</span>
                ) : r.code ? (
                  <span className="font-mono text-lg tracking-[0.2em]">{r.code}</span>
                ) : (
                  <span className="text-sm text-destructive">{r.error}</span>
                )}
              </div>
            ))}
          </div>
          <PrimaryButton onClick={() => navigate("/admin", { replace: true })}>
            Open the archive
          </PrimaryButton>
        </div>
      )}
    </OnboardingChrome>
  );
}
