import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { PinInput } from "@/components/login/PinInput";
import { useIsMobile } from "@/mobile/useIsMobile";

/**
 * Who is this, signed in from somewhere else (M40, M61, M67, M110).
 *
 * Not the kiosk chooser — she is not on this list at all, by design, and the
 * person holding this device is standing up somewhere. But it must *read* as
 * the same product: M67's finding was that the mechanics passed and the
 * design did not rhyme, and M110's was the same finding one size up — on a
 * desktop the phone list floated in a void, a narrow column of compact rows
 * on a 1440px canvas.
 *
 * So it borrows the kiosk chooser's language rather than inventing a second
 * one, at both sizes. One responsive component: at phone widths the compact
 * list, at desktop the kiosk's composition — halo faces at hero scale, the
 * warmth pooled at the floor, hover that holds (M80). Different room, same
 * house; same room on every machine.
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
 * The chooser's halo, in two sizes.
 *
 * The kiosk wraps the subject in a double ring with a wide glow; that is a
 * 168px portrait on a television. In the phone list it is a 44px face, so
 * the same idea is carried by a ring and a much tighter glow. At desktop the
 * faces stand at hero scale and the halo breathes again — more padding, a
 * wider glow — without pretending a contributor is the subject.
 */
function HaloRing({
  children,
  strong,
  wide = false,
}: {
  children: React.ReactNode;
  strong: boolean;
  wide?: boolean;
}) {
  return (
    <span
      className={`halo-outer flex-none rounded-full ${wide ? "p-[8px]" : "p-[3px]"}`}
      style={{
        border: `1px solid ${strong ? "oklch(0.68 0.13 55 / 0.5)" : "var(--accent-tint)"}`,
        boxShadow: strong ? (wide ? "0 0 44px var(--accent-tint)" : "0 0 18px var(--accent-tint)") : "none",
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
  const compact = useIsMobile();
  // The chip carries where it was pressed, so changing your mind is free (M61).
  const cameFrom = (location.state as { from?: string } | null)?.from ?? null;

  const [selected, setSelected] = useState<FamilyProfile | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /*
   * Where the desktop strip's held selection stands (F27b). Null until the
   * pointer or keyboard first moves it, so the ring opens on the signed-in
   * face — and then it stays wherever it was last put.
   */
  const [held, setHeld] = useState<string | null>(null);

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

  /*
   * One press, one meaning, at every width.
   *
   * A pending member is not a dead row (M67): "invited — not joined yet" is
   * a true fact with a real next action, so pressing it goes where that
   * action lives rather than rendering as broken software.
   */
  function press(person: FamilyProfile) {
    if (!person.claimable) {
      navigate("/admin/contributors/invite", { state: { personId: person.id } });
      return;
    }
    setSelected(person);
    setPin("");
    setError(null);
  }

  function fact(person: FamilyProfile): string {
    return person.locked
      ? "Locked for a few minutes"
      : !person.claimable
        ? "Invited — not joined yet"
        : person.role === "admin"
          ? "Administrator"
          : "Co-author";
  }

  function label(person: FamilyProfile): string {
    return !person.claimable
      ? `${person.name} — invited, not joined yet. Invite again`
      : `${person.name} — ${person.role === "admin" ? "administrator" : "co-author"}`;
  }

  // ------------------------------------------------------------- PIN entry
  if (selected) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-8 px-6">
        <div className="flex flex-col items-center text-center">
          <HaloRing strong wide={!compact}>
            <InitialsAvatar name={selected.name} size={compact ? 96 : 128} ring={selected.role === "admin"} />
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

  // ------------------------------------------------------- phone: the list
  if (compact) {
    return (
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
                aria-label={label(p)}
                onClick={() => press(p)}
                className="mb-2.5 flex w-full items-center gap-3.5 rounded-[16px] border border-line-soft p-3 text-left disabled:opacity-40"
              >
                <HaloRing strong={p.id === signedIn?.id}>
                  <InitialsAvatar name={p.name} size={44} ring={p.role === "admin"} />
                </HaloRing>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{p.name}</span>
                  <span className="block text-xs text-fg-faint">{fact(p)}</span>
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
            SIGN THIS DEVICE OUT — THE FAMILY PASSWORD SIGNS IT BACK IN
          </button>
        </div>
      </div>
    );
  }

  // -------------------------------------------- desktop: the kiosk's room
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* The warmth pooled at the floor of the screen, as on the kiosk. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%]"
        style={{
          background:
            "radial-gradient(ellipse 75% 100% at 50% 100%, var(--accent-tint), transparent 70%)",
          opacity: 0.55,
        }}
      />

      <header className="relative flex min-h-[84px] flex-none items-start justify-between px-12 pb-3 pt-8">
        <div>
          <div className="flex items-baseline gap-3.5">
            <span className="text-[17px] font-medium">Recall</span>
            <span className="text-[13px] font-light italic text-fg-faint">A living archive</span>
          </div>
          {/* Under the wordmark, not beside it (M80); only when there is
              truly a way back (M61). */}
          {cameFrom && (
            <button
              type="button"
              onClick={() => navigate(cameFrom)}
              className="mt-2.5 block font-mono text-[11px] tracking-[0.14em] text-fg-faint hover:text-fg"
            >
              ← BACK
            </button>
          )}
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-12 px-10">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <p className="text-[36px] font-bold leading-none tracking-tight">Who is this?</p>
          <p className="text-[14px] text-fg-muted">Your PIN says which of you is here.</p>
        </div>

        {isLoading && <p className="text-sm text-fg-muted">Loading…</p>}

        {/* The kiosk's strip of standing faces, wearing this list's facts:
            the role, the invited state, the lock — nothing was traded for
            the scale. */}
        {profiles.length > 0 && (
          <div className="thumb-strip flex max-w-full gap-12 overflow-x-auto px-4 py-2">
            {profiles.map((p) => {
              const pending = !p.claimable;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={p.locked}
                  aria-label={label(p)}
                  onClick={() => press(p)}
                  /*
                    Hover holds (M80/F27b). The strong ring is a selection
                    that *stays* where the pointer last stood — state moved
                    by the enter events, not a `:hover` glow that leaves
                    with the pointer. Focus moves it too, so a keyboard
                    walks the strip the same way a mouse does. It starts on
                    whoever is signed in, which is also who YOU names.
                  */
                  onMouseEnter={() => setHeld(p.id)}
                  onFocus={() => setHeld(p.id)}
                  className="profile-pick flex flex-none flex-col items-center gap-4 disabled:opacity-40"
                >
                  <span className="profile-face">
                    <HaloRing strong={p.id === (held ?? signedIn?.id)} wide>
                      <InitialsAvatar name={p.name} size={104} ring={p.role === "admin"} />
                    </HaloRing>
                  </span>
                  <span className="flex shrink-0 flex-col items-center gap-1.5">
                    <span className="text-[19px] font-medium leading-none">{p.name}</span>
                    <span
                      className="font-mono text-[10px] tracking-[0.18em]"
                      style={{
                        color:
                          pending || p.locked
                            ? "var(--fg-faint)"
                            : p.role === "admin"
                              ? "var(--accent-soft)"
                              : "var(--fg-faint)",
                      }}
                    >
                      {fact(p).toUpperCase()}
                    </span>
                    {p.id === signedIn?.id && (
                      <span
                        className="font-mono text-[9px] tracking-[0.2em]"
                        style={{ color: "var(--accent)" }}
                      >
                        YOU
                      </span>
                    )}
                    {pending && (
                      <span className="text-[12px]" style={{ color: "var(--accent)" }}>
                        Invite again →
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {!isLoading && profiles.length === 0 && (
          <p className="text-sm text-fg-muted">Nobody in this family has a PIN yet.</p>
        )}
      </div>

      {/* The foot keeps the list's one exit — this is always somebody's own
          device, so the M29 suppression does not apply here. */}
      <div className="relative flex-none pb-8 text-center">
        <button
          type="button"
          onClick={() => {
            void signOut().then(() => navigate("/login", { replace: true }));
          }}
          className="font-mono text-[11px] tracking-[0.14em] text-fg-faint hover:text-fg"
        >
          SIGN THIS DEVICE OUT — THE FAMILY PASSWORD SIGNS IT BACK IN
        </button>
      </div>
    </div>
  );
}
