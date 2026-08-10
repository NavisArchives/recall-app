import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth, isSubjectDevice, type Role } from "@/context/AuthContext";
import { PinInput } from "@/components/login/PinInput";
import { PinCard } from "@/components/login/PinCard";

interface Profile {
  id: string;
  name: string;
  relationship: string | null;
  role: Role;
  requires_pin: boolean;
  locked: boolean;
  photo_url: string | null;
}

/**
 * The 20a canvas the frames draw every screen on — stated here because the
 * kiosk chooser renders outside AdminLayout and has to bring its own ground.
 */
const GROUND = {
  background: "#0B0B0C",
  backgroundImage:
    "radial-gradient(900px 520px at 88% -12%, rgba(200,121,65,.16), transparent 62%), radial-gradient(760px 460px at 4% 112%, rgba(200,121,65,.09), transparent 60%)",
} as const;

const TILE_CHIP = "rounded-full px-2.5 py-[5px] font-mono text-[9px] leading-none tracking-[0.08em]";

function Avatar({
  profile,
  size,
  ring,
}: {
  profile: Profile;
  size: number;
  ring?: boolean;
}) {
  const style = {
    width: size,
    height: size,
    // A circle may not be squashed: inside the chooser's flex column, a short
    // viewport would otherwise shrink the fixed height and turn faces into
    // pills.
    flexShrink: 0,
    // The admin's mark: thick but quiet — the accent at tint strength, so it
    // reads as a role, never as a selection (M53).
    ...(ring ? { boxShadow: "0 0 0 4px var(--accent-tint)" } : {}),
  };

  return profile.photo_url ? (
    <img
      src={profile.photo_url}
      alt=""
      style={style}
      className="rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden
      style={{ ...style, fontSize: size / 3 }}
      className="flex items-center justify-center rounded-full bg-white/10 font-medium"
    >
      {profile.name.charAt(0)}
    </span>
  );
}

/** The wordmark pill, exactly as the 2a chooser states it. */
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

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(t);
  }, []);
  return {
    time: now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    date: now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
  };
}

/**
 * Level 2 — who is at the keyboard, on the family screen itself.
 *
 * The owner's rule: every road ends at the one profile-selector design, so
 * this chooser wears the same 20a card system the remote chooser (2a) does —
 * same ground, same wordmark, same tiles. What stays its own is the law
 * underneath: the subject appears here and nowhere else, hers is the one
 * card that opens with a single press — no PIN, because the archive exists
 * precisely so she never has to remember one — and the clock stays, because
 * this is the screen that lives in the room.
 *
 * (M133 — the FINAL·7 chooser — remains this page's next form; this is the
 * 20a dress on today's behavior, not that redesign.)
 */
export function ProfilesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unlockProfile, profile: signedIn, signOut } = useAuth();
  const signedInId = signedIn?.id ?? null;
  // Where the chip was pressed, so the chooser can hand you back (M61).
  const cameFrom = (location.state as { from?: string } | null)?.from ?? null;
  // Her screen's sign-out lives in Settings, deliberately (M29) — a display
  // that signs itself out is a display somebody has to rescue.
  const onHerScreen = isSubjectDevice();
  const clock = useClock();
  // The header's switcher can arrive asking for one person's PIN directly.
  const preselected = useRef(false);

  const [selected, setSelected] = useState<Profile | null>(null);
  const [pin, setPin] = useState("");
  const [state, setState] = useState<"idle" | "error" | "success">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /*
   * Where the held selection stands (M80/F27b) — the 2a idiom: the highlight
   * is a selection that stays where the pointer last stood, opening on the
   * subject, whose card is the one this screen exists for.
   */
  const [held, setHeld] = useState<string | null>(null);

  const { data: profiles, isLoading } = useQuery({
    queryKey: ["profiles"],
    queryFn: () => api.get<Profile[]>("/auth/profiles"),
  });

  const enter = useCallback(
    async (profile: Profile, code?: string) => {
      setBusy(true);
      try {
        const res = await unlockProfile(profile.id, code);
        setState("success");
        setMessage(`Hello, ${profile.name}`);
        setTimeout(() => navigate(res.redirect_to, { replace: true }), 600);
      } catch (err) {
        const text = err instanceof Error ? err.message : "Wrong code.";

        // Too many wrong codes locks the profile server-side, but the screen
        // never says so: no countdown, no "locked" — the dots shake once and
        // the display simply returns to Christine. Whoever forgot their PIN
        // asks an admin; her screen is not the place to wait out a timer.
        if (/locked|too many/i.test(text)) {
          setState("error");
          setMessage(null);
          setPin("");
          setTimeout(async () => {
            const home = profiles?.find((p) => !p.requires_pin);
            if (home) {
              try {
                const res = await unlockProfile(home.id);
                navigate(res.redirect_to, { replace: true });
                return;
              } catch {
                /* fall back to the chooser */
              }
            }
            setSelected(null);
            setState("idle");
          }, 900);
          return;
        }

        setState("error");
        setMessage(text);
        setPin("");
      } finally {
        setBusy(false);
      }
    },
    [navigate, unlockProfile, profiles]
  );

  function choose(profile: Profile) {
    setMessage(null);
    setState("idle");
    setPin("");

    // A profile without a PIN opens straight away.
    if (!profile.requires_pin) {
      void enter(profile);
      return;
    }
    setSelected(profile);
  }

  useEffect(() => {
    if (selected && pin.length === 6 && !busy) void enter(selected, pin);
  }, [pin, selected, busy, enter]);

  useEffect(() => {
    const wanted = (location.state as { selectId?: string } | null)?.selectId;
    if (!wanted || preselected.current || !profiles) return;
    const target = profiles.find((p) => p.id === wanted);
    if (target) {
      preselected.current = true;
      choose(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles, location.state]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-fg-muted" style={GROUND}>
        Loading…
      </div>
    );
  }

  const subject = profiles?.find((p) => p.role === "user");
  const others = profiles?.filter((p) => p.role !== "user") ?? [];

  // ------------------------------------------------------------ PIN entry
  if (selected) {
    return (
      <div className="flex h-screen flex-col overflow-hidden px-8 pb-8 pt-6 md:px-9" style={GROUND}>
        <div className="flex flex-none items-start justify-between">
          <div className="flex flex-col items-start gap-3">
            <Wordmark />
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setPin("");
                setMessage(null);
              }}
              className="pl-2 text-[12px] text-fg-muted hover:text-fg"
            >
              ← Back to profiles
            </button>
          </div>
          <div className="text-right">
            <p className="font-mono text-[26px] leading-none" style={{ color: "var(--cream, #F2F1EE)" }}>
              {clock.time}
            </p>
            <p className="mt-1.5 text-[12px] text-fg-faint">{clock.date}</p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
          <PinCard
            avatar={<Avatar profile={selected} size={104} ring={selected.role === "admin"} />}
            title={selected.name}
            subtitle="Your 6-digit PIN"
            footer={
              <>
                Forgot your PIN?{" "}
                <span style={{ color: "rgba(242,241,238,.85)" }}>Ask an administrator to reset it</span>
              </>
            }
          >
            <PinInput
              value={pin}
              onChange={(next) => {
                /*
                 * The verdict clears on the person's own action, not on a clock
                 * (M72): fresh digits must never paint red under a stale
                 * "Wrong code".
                 */
                if (state === "error") {
                  setState("idle");
                  setMessage(null);
                }
                setPin(next);
              }}
              state={state}
              disabled={busy}
            />

            {/* Always present: text appearing must never re-centre the column. */}
            <p
              role={state === "error" ? "alert" : "status"}
              className="mt-5 h-6 text-base"
              style={{
                color: state === "error" ? "var(--destructive)" : "var(--fg-muted)",
                visibility: message ? "visible" : "hidden",
              }}
            >
              {message || " "}
            </p>
          </PinCard>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ chooser
  return (
    <div className="flex h-screen flex-col overflow-hidden px-8 pb-6 pt-6 md:px-9" style={GROUND}>
      <div className="flex flex-none items-start justify-between">
        <div className="flex flex-col items-start gap-3">
          <Wordmark />
          {/*
            A way back, only when there is one (M61) — and under the wordmark
            rather than beside it (M80). Arriving by typing 99, or because a
            session expired, shows no Back — there is nowhere to return to,
            and offering one would lie.
          */}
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
        {/* The clock stays: this is the screen that lives in the room. */}
        <div className="text-right">
          <p className="font-mono text-[26px] leading-none" style={{ color: "var(--cream, #F2F1EE)" }}>
            {clock.time}
          </p>
          <p className="mt-1.5 text-[12px] text-fg-faint">{clock.date}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <p
          className="text-[44px] font-light"
          style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em", lineHeight: 1.05 }}
        >
          Who's here?
        </p>
        <p className="mt-3.5 text-[13px]" style={{ color: "rgba(242,241,238,.6)" }}>
          Your PIN says which of you is here{subject ? ` — ${subject.name} needs none` : ""}.
        </p>

        <div className="thumb-strip mt-11 flex max-w-full items-stretch gap-4 overflow-x-auto px-4 py-1">
          {/*
            The subject first, and one size up: hers is the card this screen
            exists for, and the one that opens with a single press (M29). The
            warmth that used to be the halo now lives in the card's standing
            accent border — a fact about whose archive this is, not a
            selection.
          */}
          {subject && (
            <button
              type="button"
              onClick={() => choose(subject)}
              aria-label={`${subject.name} — this is their archive, opens with one touch`}
              onMouseEnter={() => setHeld(subject.id)}
              onFocus={() => setHeld(subject.id)}
              className="flex w-[232px] flex-none flex-col items-center justify-center gap-3.5 rounded-[26px] px-5 pb-6 pt-7"
              style={{
                background: "rgba(255,255,255,.045)",
                border:
                  subject.id === (held ?? subject.id)
                    ? "1.5px solid rgba(200,121,65,.65)"
                    : "1.5px solid rgba(200,121,65,.35)",
              }}
            >
              <Avatar profile={subject} size={104} />
              <span className="flex flex-col items-center gap-[5px] text-center">
                <span
                  className="text-[19px] font-semibold leading-[1.2]"
                  style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}
                >
                  {subject.name}
                </span>
                <span className="text-[11px]" style={{ color: "rgba(242,241,238,.6)" }}>
                  This is their archive
                </span>
              </span>
              <span
                className={TILE_CHIP}
                style={{ background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }}
              >
                ONE TOUCH — NO PIN
              </span>
            </button>
          )}

          {others.map((profile) => {
            const isHeld = profile.id === (held ?? subject?.id ?? signedInId);
            return (
              <button
                key={profile.id}
                type="button"
                disabled={profile.locked}
                aria-label={`${profile.name}${profile.relationship ? ` — ${profile.relationship}` : ""}`}
                onClick={() => choose(profile)}
                /*
                  Hover holds (M80/F27b): the highlight is a selection that
                  stays where the pointer last stood, moved by enter events
                  and focus alike.
                */
                onMouseEnter={() => setHeld(profile.id)}
                onFocus={() => setHeld(profile.id)}
                className="flex w-[216px] flex-none flex-col items-center gap-3.5 rounded-[26px] px-5 pb-6 pt-7 disabled:opacity-40"
                style={{
                  background: "rgba(255,255,255,.045)",
                  border: isHeld
                    ? "1.5px solid rgba(200,121,65,.65)"
                    : "1px solid rgba(255,255,255,.09)",
                }}
              >
                <Avatar profile={profile} size={88} ring={profile.role === "admin"} />
                <span className="flex flex-col items-center gap-[5px] text-center">
                  <span
                    className="text-[17px] font-semibold leading-[1.2]"
                    style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}
                  >
                    {profile.name}
                  </span>
                  <span className="text-[11px]" style={{ color: "rgba(242,241,238,.6)" }}>
                    {profile.relationship ?? (profile.role === "admin" ? "Administrator" : "Co-author")}
                  </span>
                </span>
                <span
                  className={TILE_CHIP}
                  style={
                    profile.locked
                      ? { border: "1px solid rgba(255,255,255,.16)", color: "var(--fg-faint)" }
                      : profile.role === "admin"
                        ? { background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }
                        : { background: "rgba(255,255,255,.08)", color: "rgba(242,241,238,.85)" }
                  }
                >
                  {profile.locked ? "LOCKED" : profile.role === "admin" ? "ADMIN" : "CONTRIBUTOR"}
                </span>
                {/* So the page reads "you are here, tap someone else to
                    switch" rather than as a list of strangers. */}
                {profile.id === signedInId && (
                  <span
                    className="font-mono text-[9px] tracking-[0.2em]"
                    style={{ color: "var(--accent)" }}
                  >
                    YOU
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p
          role="status"
          className="mt-6 h-8 text-xl text-fg-muted"
          style={{ visibility: message && state === "success" ? "visible" : "hidden" }}
        >
          {message || " "}
        </p>
      </div>

      {/*
        The old dropdown's Sign out, rehoused (M61). Absent on her screen:
        Christine's display signs itself out of nothing — the machine stays
        trusted so her screen is never interrupted, and the installation's
        own sign-out lives in Settings where an admin is already looking
        (M29).
      */}
      {!onHerScreen && (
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
      )}
    </div>
  );
}
