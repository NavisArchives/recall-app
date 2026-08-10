import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { PinInput } from "@/components/login/PinInput";
import { useScreenState } from "@/hooks/useAdminData";
import { useIsMobile } from "@/mobile/useIsMobile";

/**
 * Who is this, signed in from somewhere else — frames 2a/2b (M108, absorbing
 * M40, M61, M67, M80, M110).
 *
 * Not the kiosk chooser — she is not on this list at all, by design, and the
 * person holding this device is standing up somewhere. The desktop wears the
 * 20a system now: card tiles with name · relationship · role, a dashed
 * "First time here?" door for the invited-but-not-set-up, and the display's
 * own status stated once — "profiles are for the family; her frame just
 * keeps playing."
 *
 * What the frames did not draw but the page must not lose: M79's guard (no
 * session → /login), M80's held selection and under-wordmark Back, M67's
 * pending tiles ("invited — not joined yet" is a true fact with a real next
 * action), the lock state, and the sign-out foot whose price M111 set. The
 * frame's "Ask to join the family" footer is deliberately absent: its flow
 * (4b, a request to the family owner) is not built, and a drawn control that
 * does nothing is the lie the register exists to prevent (F26).
 */

interface FamilyProfile {
  id: string;
  name: string;
  relationship: string | null;
  role: "admin" | "co_author";
  /** The photograph they chose for themselves, or null. */
  photo_url: string | null;
  locked: boolean;
  /** A face nobody has claimed yet cannot be entered from out here. */
  claimable: boolean;
}

const TILE_CHIP = "rounded-full px-2.5 py-[5px] font-mono text-[9px] leading-none tracking-[0.08em]";

/**
 * Somebody's actual face, when they have given one.
 *
 * "Who's here?" is a question answered fastest by recognition, and the
 * people on this list have already chosen photographs of themselves — the
 * chooser was drawing initials over them. Initials remain the honest
 * fallback for a profile with no picture, and for one whose picture fails
 * to load: a broken-image glyph on the sign-in screen would be worse than
 * the letter it replaced.
 */
function Face({
  person,
  size,
  ring,
}: {
  person: { name: string; photo_url: string | null; role: string };
  size: number;
  ring?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!person.photo_url || failed) {
    return <InitialsAvatar name={person.name} size={size} ring={ring ?? person.role === "admin"} />;
  }

  return (
    <img
      src={person.photo_url}
      alt=""
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        ...((ring ?? person.role === "admin") ? { boxShadow: "0 0 0 4px var(--accent-tint)" } : {}),
      }}
      className="flex-none rounded-full object-cover"
    />
  );
}

/** The pre-auth wordmark, stated once, as the frames draw it. */
function Wordmark() {
  return (
    <div
      className="flex items-baseline gap-2.5 rounded-full px-5 py-[11px]"
      style={{ border: "1px solid rgba(255,255,255,.13)" }}
    >
      <span className="text-[16px] font-medium" style={{ color: "var(--cream, #F2F1EE)" }}>
        Recall
      </span>
      <span className="text-[11px] font-light italic" style={{ color: "rgba(242,241,238,.6)" }}>
        A living archive
      </span>
    </div>
  );
}

export function FamilyProfilesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refresh, profile: signedIn, signOut } = useAuth();
  const { subjectName } = useDisplay();
  const compact = useIsMobile();
  // The chip carries where it was pressed, so changing your mind is free (M61).
  const cameFrom = (location.state as { from?: string } | null)?.from ?? null;

  const [selected, setSelected] = useState<FamilyProfile | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /*
   * Where the held selection stands (M80/F27b). Null until the pointer or
   * keyboard first moves it, so the ring opens on the signed-in face — and
   * then it stays wherever it was last put.
   */
  const [held, setHeld] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["family", "profiles"],
    queryFn: () => api.get<{ profiles: FamilyProfile[] }>("/family/profiles"),
    retry: false,
  });

  /*
   * The display's status, stated once (2a). `/screen-state` answers a family
   * session through requireDevice's M40 fallback, so the chooser may ask
   * before anyone has chosen — and if it cannot answer, the pill simply does
   * not render rather than inventing a screen.
   */
  const { data: screen } = useScreenState();

  /*
   * An empty list and a failed request are not the same thing (M77/M79).
   */
  useEffect(() => {
    if (isError) navigate("/login", { replace: true });
  }, [isError, navigate]);

  const subject = subjectName?.trim() || null;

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
   * One press, one meaning, at every width. A pending member is not a dead
   * row (M67): "invited — not joined yet" is a true fact with a real next
   * action, so pressing it goes where that action lives.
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

  const profiles = data?.profiles ?? [];

  // ------------------------------------------------------------- 2b · PIN
  if (selected) {
    // The reset path goes through another admin — no email flows here (2b).
    const otherAdmin = profiles.find(
      (p) => p.role === "admin" && p.id !== selected.id && p.claimable
    );
    const first = selected.name.trim().split(/\s+/)[0];

    return (
      <div className="flex h-full flex-col overflow-hidden px-8 pb-8 pt-6 md:px-9">
        <div className="flex flex-none items-start justify-between">
          <div className="flex flex-col items-start gap-3">
            <Wordmark />
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setPin("");
                setError(null);
              }}
              className="pl-2 text-[12px] text-fg-muted hover:text-fg"
            >
              ← Back to profiles
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              setPin("");
              setError(null);
            }}
            className="text-[12px] text-fg-muted hover:text-fg"
          >
            Not {first}? Switch profile
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
          <Face person={selected} size={76} />
          <p
            className="mt-5 text-[30px] font-light md:text-[36px]"
            style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}
          >
            Hi {first}
          </p>
          <p className="mt-2.5 text-[13px]" style={{ color: "rgba(242,241,238,.6)" }}>
            Enter your PIN to open {subject ? `${subject}'s` : "the family"} archive.
          </p>

          <div className="mt-8">
            <PinInput
              variant="cells"
              value={pin}
              onChange={(next) => {
                // The verdict was about the code they just tried; typing a
                // new one makes it history (M72).
                if (error) setError(null);
                setPin(next);
              }}
              onComplete={(code) => {
                if (!busy) void enter(selected, code);
              }}
              state={error ? "error" : "idle"}
              disabled={busy}
            />
          </div>

          <p
            role="alert"
            className="mt-6 h-5 text-sm"
            style={{
              visibility: error || busy ? "visible" : "hidden",
              color: error ? "var(--destructive)" : "var(--fg-faint)",
            }}
          >
            {busy ? "Checking…" : error || " "}
          </p>

          <p className="mt-4 text-[12px]" style={{ color: "rgba(242,241,238,.55)" }}>
            Forgot your PIN?{" "}
            <span style={{ color: "rgba(242,241,238,.85)" }}>
              Ask {otherAdmin ? otherAdmin.name.trim().split(/\s+/)[0] : "an administrator"} to
              reset it
            </span>
          </p>
        </div>
      </div>
    );
  }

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
          <p className="text-[22px] font-bold tracking-tight">Who's here?</p>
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
                <Face person={p} size={44} />

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{p.name}</span>
                  <span className="block text-xs text-fg-faint">
                    {p.relationship ? `${p.relationship} · ` : ""}
                    {fact(p)}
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

          {/* The join door, on the phone too — the device most invites are
              opened on. */}
          {!isLoading && (
            <button
              type="button"
              onClick={() => navigate("/join")}
              className="mb-2.5 flex w-full items-center gap-3.5 rounded-[16px] p-3 text-left"
              style={{ border: "1px dashed rgba(255,255,255,.25)" }}
            >
              <span
                className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-xl font-light"
                style={{ border: "1px dashed rgba(255,255,255,.3)", color: "rgba(242,241,238,.6)" }}
              >
                +
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium" style={{ color: "rgba(242,241,238,.85)" }}>
                  First time here?
                </span>
                <span className="block text-xs text-fg-faint">
                  Invited but not set up yet? Enter your code.
                </span>
              </span>
            </button>
          )}

          {!isLoading && profiles.length === 0 && (
            <p className="py-10 text-center text-sm text-fg-muted">
              Nobody in this family has a PIN yet.
            </p>
          )}
        </div>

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

  // ------------------------------------------------------ 2a · the desktop
  return (
    <div className="flex h-full flex-col overflow-hidden px-8 pb-6 pt-6 md:px-9">
      <div className="flex flex-none items-start justify-between">
        <div className="flex flex-col items-start gap-3">
          <Wordmark />
          {/* Under the wordmark, not beside it (M80); only when there is
              truly a way back (M61). */}
          {cameFrom && (
            <button
              type="button"
              onClick={() => navigate(cameFrom)}
              className="pl-2 text-[12px] text-fg-muted hover:text-fg"
            >
              ← Back
            </button>
          )}
        </div>

        {/* Her screen's status, stated once — profiles are for the family. */}
        {screen && (
          <div
            className="flex items-center gap-2.5 rounded-full px-4 py-2.5"
            style={{ border: "1px solid rgba(255,255,255,.13)" }}
          >
            <span
              className="h-[7px] w-[7px] rounded-full"
              style={{
                background:
                  screen.current_channel_number !== null ? "#57B26B" : "rgba(242,241,238,.35)",
              }}
            />
            <span className="text-[12px]" style={{ color: "rgba(242,241,238,.75)" }}>
              {screen.current_channel_number !== null
                ? `The family screen · playing CH ${String(screen.current_channel_number).padStart(2, "0")}`
                : "The family screen · quiet right now"}
            </span>
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <p
          className="text-[44px] font-light"
          style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em", lineHeight: 1.05 }}
        >
          Who's here?
        </p>
        <p className="mt-3.5 text-[13px]" style={{ color: "rgba(242,241,238,.6)" }}>
          Profiles are for the family — {subject ? `${subject}'s` : "the"} frame just keeps
          playing.
        </p>

        {isLoading && <p className="mt-11 text-sm text-fg-muted">Loading…</p>}

        {!isLoading && (
          <div className="thumb-strip mt-11 flex max-w-full items-stretch gap-4 overflow-x-auto px-4 py-1">
            {profiles.map((p) => {
              const pending = !p.claimable;
              const isHeld = p.id === (held ?? signedIn?.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={p.locked}
                  aria-label={label(p)}
                  onClick={() => press(p)}
                  /*
                    Hover holds (M80/F27b): the highlight is a selection that
                    stays where the pointer last stood, moved by enter events
                    and focus alike, opening on whoever is signed in.
                  */
                  onMouseEnter={() => setHeld(p.id)}
                  onFocus={() => setHeld(p.id)}
                  className="flex w-[216px] flex-none flex-col items-center gap-3.5 rounded-[26px] px-5 pb-6 pt-7 disabled:opacity-40"
                  style={{
                    background: "rgba(255,255,255,.045)",
                    border: isHeld
                      ? "1.5px solid rgba(200,121,65,.65)"
                      : "1px solid rgba(255,255,255,.09)",
                  }}
                >
                  <Face person={p} size={88} />
                  <span className="flex flex-col items-center gap-[5px] text-center">
                    <span
                      className="text-[17px] font-semibold leading-[1.2]"
                      style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}
                    >
                      {p.name}
                    </span>
                    <span className="text-[11px]" style={{ color: "rgba(242,241,238,.6)" }}>
                      {p.relationship ?? (p.role === "admin" ? "Administrator" : "Co-author")}
                    </span>
                  </span>
                  <span
                    className={TILE_CHIP}
                    style={
                      pending || p.locked
                        ? { border: "1px solid rgba(255,255,255,.16)", color: "var(--fg-faint)" }
                        : p.role === "admin"
                          ? { background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }
                          : { background: "rgba(255,255,255,.08)", color: "rgba(242,241,238,.85)" }
                    }
                  >
                    {p.locked
                      ? "LOCKED"
                      : pending
                        ? "INVITED"
                        : p.role === "admin"
                          ? "ADMIN"
                          : "CONTRIBUTOR"}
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
                </button>
              );
            })}

            {/* The door for the invited-but-not-set-up: find your name and
                enter the code from your email. */}
            <button
              type="button"
              onClick={() => navigate("/join")}
              className="flex w-[216px] flex-none flex-col items-center justify-center gap-3.5 rounded-[26px] px-5 pb-6 pt-7"
              style={{ border: "1px dashed rgba(255,255,255,.22)" }}
            >
              <span
                className="flex h-[88px] w-[88px] items-center justify-center rounded-full text-[34px] font-light"
                style={{ border: "1px dashed rgba(255,255,255,.3)", color: "rgba(242,241,238,.6)" }}
              >
                +
              </span>
              <span className="text-center">
                <span
                  className="block text-[15px] font-medium"
                  style={{ color: "rgba(242,241,238,.85)" }}
                >
                  First time here?
                </span>
                <span
                  className="mt-[5px] block text-[11px] leading-[1.4]"
                  style={{ color: "rgba(242,241,238,.55)" }}
                >
                  Invited but not set up yet?
                  <br />
                  Enter the code from your email.
                </span>
              </span>
            </button>
          </div>
        )}

        {!isLoading && profiles.length === 0 && (
          <p className="mt-8 text-sm text-fg-muted">Nobody in this family has a PIN yet.</p>
        )}
      </div>

      {/* The foot keeps the list's one exit — this is always somebody's own
          device, so the M29 suppression does not apply here. */}
      <div className="flex-none pb-2 text-center">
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
