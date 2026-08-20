import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

/**
 * The last step of the trusted-device replacement ceremony (M117), opened
 * from the link in the family's inbox — on the machine that is about to
 * become the screen.
 *
 * One deliberate press stands between the link and the takeover. An email
 * link can be opened by a scanner, a preview, or a curious tap on the wrong
 * device, and this act retires the screen in the living room — so nothing
 * happens on load, and the button says exactly what it does.
 */
export function ReplaceScreenPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { completeScreenReplacement } = useAuth();
  const token = params.get("t") ?? "";

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function takeOver() {
    setBusy(true);
    setError(null);
    try {
      await completeScreenReplacement(token);
      // This machine is the family screen now; its front door is her display.
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "That link is not valid any more.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <div className="w-full max-w-[380px] text-center">
        <p className="text-2xl font-bold tracking-tight">Recall</p>

        <h1 className="mt-10 text-[22px] font-medium leading-[1.3]">
          Make this the family screen
        </h1>
        <p className="mt-3 text-[13px] leading-[1.6] text-fg-muted">
          This device becomes the one screen the family trusts — the display in
          the living room. The old screen is signed out and stops working the
          moment this one takes over. Your memories are untouched.
        </p>

        {!token && (
          <p className="mt-6 text-sm leading-[1.5] text-destructive-soft">
            This link is missing its key. Open the full link from the family
            email on this device.
          </p>
        )}

        {/* Reserved, so the refusal never moves the button mid-press. */}
        {token && (
          <p
            role="alert"
            className="mt-6 min-h-5 text-sm leading-[1.5] text-destructive-soft"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>
        )}

        {token && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void takeOver()}
            className="mt-4 w-full rounded-[12px] bg-accent px-8 py-[15px] text-[15px] font-medium leading-none text-accent-foreground disabled:opacity-40"
          >
            {busy ? "Taking over…" : "Make this the family screen"}
          </button>
        )}

        <p className="mt-8 text-[13px] leading-[1.6] text-fg-faint">
          Not what you meant to do?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="underline underline-offset-2 hover:text-fg"
          >
            Go to sign-in
          </button>
          {/*
            The reassurance only makes sense when there *is* a button (M193).

            "Nothing changes until the button above is pressed" rendered in
            the no-key state too, where the button is deliberately absent —
            pointing at a control that is not on the screen. Someone who
            opened a truncated link was told to press something they could
            not see, on a page about replacing the screen their family
            depends on. Without the key, the page has already changed
            nothing and cannot, so it says that instead.
          */}
          {token
            ? " — nothing changes until the button above is pressed."
            : " — this page cannot change anything without the key."}
        </p>
      </div>
    </div>
  );
}
