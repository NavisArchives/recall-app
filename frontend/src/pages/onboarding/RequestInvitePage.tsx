import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { OnboardingChrome, PrimaryButton, LABEL, INPUT, INPUT_BORDER } from "@/components/onboarding/bits";

/**
 * Asking to be let in (M44).
 *
 * Public, so strangers write to it, and it answers the same way whatever
 * happens behind it — new address, address that already asked, address that
 * already belongs to a family. Anything else would make this form a
 * membership oracle: feed it a list of addresses and learn which of them
 * belong to a family caring for someone with dementia, which is exactly the
 * targeting signal a scam aimed at carers is looking for.
 *
 * So there is one outcome on screen, and it is honest about what it promises:
 * that the message arrived, not that an invitation will follow.
 */
export function RequestInvitePage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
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
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <OnboardingChrome>
        <div className="w-[460px] max-w-full text-center">
          <h1 className="text-[28px] font-bold leading-[1.2] tracking-[-0.01em]">Thank you</h1>
          <p className="mt-3 text-[15px] leading-[1.6] text-fg-muted">
            Your message has arrived. Recall is small on purpose and invitations go out slowly — if
            one is right for you, it will come to this address.
          </p>
          <button
            type="button"
            onClick={() => navigate("/welcome")}
            className="mt-7 text-[13px] text-fg-muted underline underline-offset-2 hover:text-fg"
          >
            Back
          </button>
        </div>
      </OnboardingChrome>
    );
  }

  return (
    <OnboardingChrome>
      <div className="flex w-[520px] max-w-full flex-col gap-7">
        <div className="text-center">
          <h1 className="text-[34px] font-bold leading-[1.2] tracking-[-0.01em]">
            Ask for an invitation
          </h1>
          <p className="mt-2 text-[15px] leading-[1.5] text-fg-muted">
            Tell us a little about who you would be building this for.
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-[18px]">
          <label>
            <span className={LABEL}>YOUR EMAIL</span>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT}
              style={INPUT_BORDER}
            />
          </label>

          <label>
            <span className={LABEL}>YOUR NAME</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT}
              style={INPUT_BORDER}
            />
          </label>

          <label>
            <span className={LABEL}>WHO IS IT FOR</span>
            <textarea
              rows={4}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="A sentence is plenty — who they are, and where you are."
              className="mt-2 w-full resize-none rounded-[10px] border bg-transparent px-4 py-3 text-[15px] leading-[1.55] outline-none placeholder:italic placeholder:text-white/35 focus:border-accent"
              style={INPUT_BORDER}
            />
          </label>

          <p
            role="alert"
            className="h-5 text-sm text-destructive-soft"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <PrimaryButton type="submit" disabled={busy}>
            {busy ? "Sending…" : "Send"}
          </PrimaryButton>
          {/* The form collects a stranger's email and a sentence about a person
              with dementia; it owes them a word about what happens to it. */}
          <p className="text-center text-[12px] leading-[1.6] text-fg-faint">
            We keep what you send to answer it, and for nothing else. Read the{" "}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-fg">privacy policy</Link>.
          </p>
        </form>
      </div>
    </OnboardingChrome>
  );
}
