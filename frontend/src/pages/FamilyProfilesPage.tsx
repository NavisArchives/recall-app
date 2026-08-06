import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { CodeBoxes } from "@/components/onboarding/bits";

/**
 * Who is this, on a phone somewhere else (M40).
 *
 * Not the kiosk chooser. That one is a designed room: Christine largest and
 * ringed, everyone standing beneath her, her profile opening with one press
 * because the archive exists precisely so she never has to remember a code.
 * None of that belongs here — she is not on this list at all, by design, and
 * the person holding this phone is standing up somewhere.
 *
 * So: a plain list, thumb-sized rows, and the PIN asked in place. The family
 * password got you this far and no further; the PIN is what says which of you
 * is here, which is why a shared password never means a shared identity.
 */

interface FamilyProfile {
  id: string;
  name: string;
  role: "admin" | "co_author";
  has_photo: boolean;
  locked: boolean;
  /** A face nobody has claimed yet cannot be entered from out here. */
  claimable: boolean;
}

export function FamilyProfilesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refresh, profile: signedIn, signOut } = useAuth();
  // The chip carries where it was pressed, so changing your mind is free (M61).
  const cameFrom = (location.state as { from?: string } | null)?.from ?? null;

  const [selected, setSelected] = useState<FamilyProfile | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["family", "profiles"],
    queryFn: () => api.get<{ profiles: FamilyProfile[] }>("/family/profiles"),
  });

  async function enter(person: FamilyProfile, code: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ redirect_to: string }>(`/family/profiles/${person.id}/enter`, {
        pin: code,
      });
      await refresh();
      navigate(res.redirect_to, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "That PIN is not right.");
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  if (selected) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-8 px-6">
        <div className="text-center">
          <InitialsAvatar name={selected.name} size={72} ring={selected.role === "admin"} />
          <p className="mt-4 text-xl font-medium">{selected.name}</p>
          <p className="mt-1 text-sm text-fg-muted">Your 6-digit PIN</p>
        </div>

        <CodeBoxes
          length={6}
          value={pin}
          onValue={(next) => {
            setPin(next);
            if (next.length === 6 && !busy) void enter(selected, next);
          }}
          masked
          digitsOnly
          boxWidth={44}
          boxHeight={56}
        />

        <p
          role="alert"
          className="h-5 text-sm"
          style={{
            visibility: error || busy ? "visible" : "hidden",
            color: error ? "var(--destructive)" : "var(--fg-faint)",
          }}
        >
          {busy ? "Checking…" : error || " "}
        </p>

        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setPin("");
            setError(null);
          }}
          className="text-[13px] text-fg-muted hover:text-fg"
        >
          ← Someone else
        </button>
      </div>
    );
  }

  const profiles = data?.profiles ?? [];

  return (
    /*
     * One column, centred, at any width.
     *
     * A family session is a person somewhere else — usually a phone, but a
     * laptop in a kitchen is the same situation, and this used to render as
     * a small box wedged into the top-left corner of a desktop window.
     */
    <div className="mx-auto flex h-full w-full max-w-[420px] flex-col px-6">
      <div className="flex-none pb-6 pt-10">
        {cameFrom && (
          <button
            type="button"
            onClick={() => navigate(cameFrom)}
            className="mb-4 font-mono text-[11px] tracking-[0.14em] text-fg-faint hover:text-fg"
          >
            ← BACK
          </button>
        )}
        <p className="text-2xl font-bold tracking-tight">Recall</p>
        <p className="mt-1 text-sm text-fg-muted">Who is this?</p>
      </div>

      {/* The page holds still; the list moves. */}
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto pb-6">
        {isLoading && <p className="py-10 text-center text-sm text-fg-muted">Loading…</p>}

        {profiles.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={!p.claimable || p.locked}
            onClick={() => {
              setSelected(p);
              setPin("");
              setError(null);
            }}
            /* 60px tall: a thumb target, not a mouse target. */
            className="mb-2 flex w-full items-center gap-3.5 rounded-[14px] border border-line-soft p-3 text-left disabled:opacity-40"
          >
            <InitialsAvatar name={p.name} size={44} ring={p.role === "admin"} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium">{p.name}</span>
              <span className="block text-xs text-fg-faint">
                {p.locked
                  ? "Locked for a few minutes"
                  : !p.claimable
                    ? "Has not joined yet"
                    : p.role === "admin"
                      ? "Administrator"
                      : "Co-author"}
              </span>
              {/* "You are here, tap someone else to switch" (M61). */}
              {p.id === signedIn?.id && (
                <span
                  className="mt-0.5 block font-mono text-[9px] tracking-[0.2em]"
                  style={{ color: "var(--accent)" }}
                >
                  YOU
                </span>
              )}
            </span>
          </button>
        ))}

        {!isLoading && profiles.length === 0 && (
          <p className="py-10 text-center text-sm text-fg-muted">
            Nobody in this family has a PIN yet.
          </p>
        )}

        {/* Signing out is always available here: this is somebody's own
            device, never the display in her living room. */}
        <button
          type="button"
          onClick={() => {
            void signOut().then(() => navigate("/login", { replace: true }));
          }}
          className="mt-8 w-full py-3 text-center font-mono text-[11px] tracking-[0.14em] text-fg-faint hover:text-fg"
        >
          SIGN OUT OF RECALL ON THIS DEVICE
        </button>
      </div>
    </div>
  );
}
