import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import {
  OnboardingChrome,
  PrimaryButton,
  CodeBoxes,
  LABEL,
  INPUT,
  INPUT_BORDER,
} from "@/components/onboarding/bits";

const CODE_LENGTH = 6;
const PIN_LENGTH = 6;

interface Invitation {
  invitee_name: string;
  relationship: string | null;
  subject: {
    display_name: string;
    full_name: string;
    birth_date: string | null;
    residence: string | null;
  };
  inviter_name: string | null;
}

/**
 * Joining an archive, frames 11d–11e.
 *
 * The emailed code is the whole credential: entering it shows whose archive
 * this is and who you are to them, then asks for the two things only you can
 * choose — a PIN for shared screens, and your name as you want it written.
 */
export function JoinPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();

  const [code, setCode] = useState("");
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [checking, setChecking] = useState(false);

  const [pin, setPin] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A full code looks itself up; a wrong one clears and says so.
  useEffect(() => {
    if (code.length !== CODE_LENGTH || invitation || checking) return;
    setChecking(true);
    setError(null);
    api
      .post<Invitation>("/onboarding/join/lookup", { code })
      .then((data) => {
        setInvitation(data);
        setName(data.invitee_name ?? "");
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "This code is not valid any more.");
        setCode("");
      })
      .finally(() => setChecking(false));
  }, [code, invitation, checking]);

  async function complete() {
    setBusy(true);
    setError(null);
    try {
      const result = await api.post<{ redirect_to: string }>("/onboarding/join/complete", {
        code,
        pin,
        name: name.trim(),
        address: address.trim() || null,
      });
      await refresh();
      navigate(result.redirect_to ?? "/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Joining did not work. Try again.");
      setBusy(false);
    }
  }

  if (!invitation) {
    return (
      <OnboardingChrome>
        <div className="flex w-[560px] flex-col items-center gap-8 text-center">
          <div>
            <h1 className="text-[34px] font-bold leading-[1.3] tracking-[-0.01em]">
              You've been invited to build an archive
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-fg-muted">
              Enter the login code from your email.
            </p>
          </div>

          <CodeBoxes length={CODE_LENGTH} value={code} onValue={setCode} />

          <p
            role="alert"
            className="h-5 text-sm"
            style={{
              visibility: error || checking ? "visible" : "hidden",
              color: error ? "var(--destructive)" : "var(--fg-faint)",
            }}
          >
            {checking ? "Checking…" : error || " "}
          </p>

          <p className="text-[13px] leading-[1.5] text-fg-faint">
            Didn't get a code?{" "}
            <span className="text-fg-muted">Ask the person who invited you to resend it.</span>
          </p>
        </div>
      </OnboardingChrome>
    );
  }

  const subject = invitation.subject;
  const subjectFirst = subject.display_name || subject.full_name;
  const born = subject.birth_date
    ? new Date(subject.birth_date).toLocaleDateString("en-GB", { dateStyle: "long" })
    : null;
  const joinFirst = (invitation.invitee_name || name).trim().split(/\s+/)[0];

  return (
    <OnboardingChrome>
      <div className="flex items-stretch gap-16">
        {/* Whose archive this is */}
        <div
          className="flex w-[360px] flex-col items-center gap-[18px] rounded-[18px] px-9 py-10 text-center"
          style={{ border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.03)" }}
        >
          <InitialsAvatar name={subject.full_name || "?"} size={110} />
          <div>
            <p className="text-2xl font-bold leading-[1.2]">{subject.full_name}</p>
            <p className="mt-1.5 text-[13px] leading-[1.5] text-fg-muted">
              {[born, subject.residence].filter(Boolean).join(" · ")}
            </p>
          </div>
          {invitation.relationship && (
            <span
              className="rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em]"
              style={{ border: "1px solid rgba(255,255,255,.25)", color: "rgba(255,255,255,.7)" }}
            >
              YOU ARE {subjectFirst.toUpperCase()}'S {invitation.relationship.toUpperCase()}
            </span>
          )}
          <p className="mt-auto text-[13px] leading-[1.6] text-fg-faint">
            Once you're in, you can add photos, stories and voice memories to{" "}
            {subjectFirst}'s shelf.
          </p>
        </div>

        {/* The two things only they can choose */}
        <div className="flex w-[480px] flex-col gap-[26px]">
          <div>
            <h1 className="text-[28px] font-bold leading-[1.2] tracking-[-0.01em]">
              Almost there, {joinFirst}
            </h1>
            <p className="mt-1.5 text-sm leading-[1.5] text-fg-muted">
              Choose a PIN to protect your profile on shared devices.
            </p>
          </div>

          <div>
            <span className={LABEL}>YOUR PIN</span>
            <div className="mt-2.5 flex justify-start">
              <CodeBoxes
                length={PIN_LENGTH}
                value={pin}
                onValue={setPin}
                masked
                digitsOnly
                boxWidth={56}
                boxHeight={64}
                autoFocus
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label>
              <span className={LABEL}>YOUR NAME</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT}
                style={{ ...INPUT_BORDER, height: 50 }}
              />
            </label>
            <label>
              <span className={LABEL}>
                ADDRESS <span className="text-white/30">· OPTIONAL</span>
              </span>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, number, city"
                className={INPUT}
                style={{ ...INPUT_BORDER, height: 50 }}
              />
            </label>
          </div>

          <p
            role="alert"
            className="h-5 text-sm text-destructive"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <PrimaryButton
            onClick={() => void complete()}
            disabled={busy || pin.length !== PIN_LENGTH || !name.trim()}
          >
            {busy ? "Entering…" : "Enter the archive"}
          </PrimaryButton>
        </div>
      </div>
    </OnboardingChrome>
  );
}
