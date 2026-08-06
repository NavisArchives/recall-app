import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { PinInput } from "@/components/login/PinInput";

/**
 * Who is this, signed in from somewhere else (M40, M61, M67).
 *
 * Not the kiosk chooser — she is not on this list at all, by design, and the
 * person holding this phone is standing up somewhere. But it must *read* as
 * the same product: M67's finding was that the mechanics passed and the
 * design did not rhyme. It was a flat left-leaning list sharing nothing with
 * the composition the owner said they love.
 *
 * So it borrows the kiosk chooser's language rather than inventing a second
 * one: a centred column, the `--accent-tint` ring around every face, and the
 * same PIN dots. Different room, same house.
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

/**
 * The chooser's halo, at row scale.
 *
 * The kiosk wraps the subject in a double ring with a wide glow; that is a
 * 168px portrait on a television. Here it is a 44px face in a list, so the
 * same idea is carried by a ring and a much tighter glow — recognisably the
 * same warmth without pretending a phone row is a hero.
 */
function HaloRing({ children, strong }: { children: React.ReactNode; strong: boolean }) {
  return (
    <span
      className="flex-none rounded-full p-[3px]"
      style={{
        border: `1px solid ${strong ? "oklch(0.68 0.13 55 / 0.5)" : "var(--accent-tint)"}`,
        boxShadow: strong ? "0 0 18px var(--accent-tint)" : "none",
      }}
    >
      {children}
    </span>
  );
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

  const { data, isLoading, isError } = useQuery({
    queryKey: ["family", "profiles"],
    queryFn: () => api.get<{ profiles: FamilyProfile[] }>("/family/profiles"),
    retry: false,
  });

  /*
   * An empty list and a failed request are not the same thing (M77).
   *
   * `data?.profiles ?? []` renders both as "Nobody in this family has a PIN
   * yet" — so a session the server has just refused shows a calm sentence
   * about a family nobody read. I hit this myself: the route was 500ing on a
   * bad column and the page reported it as a fact about the family. Same
   * mistake the owner dashboard made with its database light.
   */
  useEffect(() => {
    if (isError) navigate("/login", { replace: true });
  }, [isError, navigate]);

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

  // ------------------------------------------------------------- PIN entry
  if (selected) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-8 px-6">
        <div className="flex flex-col items-center text-center">
          <HaloRing strong>
            <InitialsAvatar name={selected.name} size={96} ring={selected.role === "admin"} />
          </HaloRing>
          <p className="mt-5 text-2xl font-medium">{selected.name}</p>
          <p className="mt-1.5 text-sm text-fg-muted">Your 6-digit PIN</p>
        </div>

        {/* The same dots the family screen uses, so a PIN is a PIN
            everywhere — and they now wear the chooser's warmth (M66). */}
        <PinInput
          value={pin}
          onChange={(next) => {
            // The verdict was about the code they just tried; typing a new
            // one makes it history (M72).
            if (error) setError(null);
            setPin(next);
          }}
          onComplete={(code) => {
            if (!busy) void enter(selected, code);
          }}
          state={error ? "error" : "idle"}
          disabled={busy}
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
     * A centred column at any width — the kiosk chooser's composition, not a
     * list pinned to the left edge. A laptop in a kitchen is the same
     * situation as a phone.
     */
    <div className="mx-auto flex h-full w-full max-w-[420px] flex-col px-6">
      <div className="flex-none pb-7 pt-10 text-center">
        {cameFrom && (
          <button
            type="button"
            onClick={() => navigate(cameFrom)}
            className="float-left font-mono text-[11px] tracking-[0.14em] text-fg-faint hover:text-fg"
          >
            ← BACK
          </button>
        )}
        <p className="text-[22px] font-bold tracking-tight">Who is this?</p>
        {/* It is a PIN, and the family password is the other credential —
            calling this one a "code" blurs the two (M72/F8). */}
        <p className="mt-1 text-[13px] text-fg-muted">
          Your PIN says which of you is here.
        </p>
      </div>

      {/* The page holds still; the list moves. */}
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
        {isLoading && <p className="py-10 text-center text-sm text-fg-muted">Loading…</p>}

        {profiles.map((p) => {
          const pending = !p.claimable;
          return (
            <button
              key={p.id}
              type="button"
              disabled={p.locked}
              aria-label={
                pending
                  ? `${p.name} — invited, not joined yet. Invite again`
                  : `${p.name} — ${p.role === "admin" ? "administrator" : "co-author"}`
              }
              onClick={() => {
                /*
                 * A pending member is not a dead row (M67).
                 *
                 * "Marie — Has not joined yet" used to render greyed and
                 * unpressable, which reads as broken software rather than as
                 * a true fact about a person. It is a real state with a real
                 * next action, so pressing it goes where that action lives.
                 */
                if (pending) {
                  navigate("/admin/contributors/invite", { state: { personId: p.id } });
                  return;
                }
                setSelected(p);
                setPin("");
                setError(null);
              }}
              className="mb-2.5 flex w-full items-center gap-3.5 rounded-[16px] border border-line-soft p-3 text-left disabled:opacity-40"
            >
              <HaloRing strong={p.id === signedIn?.id}>
                <InitialsAvatar name={p.name} size={44} ring={p.role === "admin"} />
              </HaloRing>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{p.name}</span>
                <span className="block text-xs text-fg-faint">
                  {p.locked
                    ? "Locked for a few minutes"
                    : pending
                      ? "Invited — not joined yet"
                      : p.role === "admin"
                        ? "Administrator"
                        : "Co-author"}
                </span>
                {p.id === signedIn?.id && (
                  <span
                    className="mt-0.5 block font-mono text-[9px] tracking-[0.2em]"
                    style={{ color: "var(--accent)" }}
                  >
                    YOU
                  </span>
                )}
              </span>

              {pending && (
                <span className="flex-none text-[12px]" style={{ color: "var(--accent)" }}>
                  Invite again →
                </span>
              )}
            </button>
          );
        })}

        {!isLoading && profiles.length === 0 && (
          <p className="py-10 text-center text-sm text-fg-muted">
            Nobody in this family has a PIN yet.
          </p>
        )}
      </div>

      {/*
        Anchored to the foot, not floating in the middle of the page. This is
        always somebody's own device — her display never gets a family
        session — so the M29 suppression does not apply here.
      */}
      <div className="flex-none border-t border-line-soft py-4">
        <button
          type="button"
          onClick={() => {
            void signOut().then(() => navigate("/login", { replace: true }));
          }}
          className="w-full text-center font-mono text-[10px] tracking-[0.14em] text-fg-faint hover:text-fg"
        >
          SIGN OUT OF RECALL ON THIS DEVICE
        </button>
      </div>
    </div>
  );
}
