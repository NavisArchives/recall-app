import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth, isSubjectDevice, type Role } from "@/context/AuthContext";
import { PinInput } from "@/components/login/PinInput";

interface Profile {
  id: string;
  name: string;
  relationship: string | null;
  role: Role;
  requires_pin: boolean;
  locked: boolean;
  photo_url: string | null;
}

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
      className="rounded-full object-cover transition-transform"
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

/** The subject's avatar inside its two orange halos — frame 2q's hero. */
function Halo({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="halo-outer rounded-full p-[14px]"
      style={{ border: "1px solid var(--accent-tint)" }}
    >
      <span
        className="halo-inner block rounded-full p-[10px]"
        style={{
          border: "1px solid oklch(0.68 0.13 55 / 0.5)",
          boxShadow: "0 0 70px var(--accent-tint)",
        }}
      >
        {children}
      </span>
    </span>
  );
}

/** The label under a contributor: relationship, and the admin says so. */
function RoleLine({ profile }: { profile: Profile }) {
  const isAdmin = profile.role === "admin";
  const parts = [profile.relationship?.toUpperCase(), isAdmin ? "ADMIN" : null].filter(
    Boolean
  );
  if (parts.length === 0) return null;

  return (
    <span
      className="font-mono text-[10px] tracking-[0.18em]"
      style={{ color: isAdmin ? "var(--accent-soft)" : "var(--fg-faint)" }}
    >
      {parts.join(" · ")}
    </span>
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
 * Level 2 — who is at the keyboard. Frame 2q.
 *
 * The subject is the hero: largest, ringed in the warm halos, and hers is the
 * one profile that opens with a single press — no PIN, because the archive
 * exists precisely so she never has to remember one. Everyone else stands in
 * a row beneath her, wearing their relationship; the admin's label says so.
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
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-fg-muted">
        Loading…
      </div>
    );
  }

  const subject = profiles?.find((p) => p.role === "user");
  const others = profiles?.filter((p) => p.role !== "user") ?? [];

  // ------------------------------------------------------------ PIN entry
  if (selected) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-8 bg-[#0a0a0a] px-6">
        <Avatar profile={selected} size={160} ring={selected.role === "admin"} />
        <p className="text-3xl font-medium">{selected.name}</p>

        <PinInput
          value={pin}
          onChange={(next) => {
            /*
             * The verdict clears on the person's own action, not on a clock
             * (M72). It used to clear on a 600ms timer, so fresh digits
             * painted solid red under a stale "Wrong code" — telling someone
             * who had just fumbled that they were still wrong while they
             * typed a code that might be perfectly right.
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
          className="h-7 text-lg"
          style={{
            color: state === "error" ? "var(--destructive)" : "var(--fg-muted)",
            visibility: message ? "visible" : "hidden",
          }}
        >
          {message || " "}
        </p>

        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setPin("");
            setMessage(null);
          }}
          className="rounded-md px-4 py-2 text-fg-muted transition-colors hover:text-fg"
        >
          ← Back to profiles
        </button>
      </div>
    );
  }

  // ------------------------------------------------------------ chooser
  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#0a0a0a]">
      {/* The warmth pooled at the floor of the screen, as in the frame. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%]"
        style={{
          background: "radial-gradient(ellipse 75% 100% at 50% 100%, var(--accent-tint), transparent 70%)",
          opacity: 0.55,
        }}
      />

      {/* `min-h` rather than a fixed height: with no Back the header is the
          84px it always was, and with one it grows just enough to seat it. */}
      <header className="relative flex min-h-[84px] flex-none items-start justify-between px-12 pt-8 pb-3">
        <div>
          <div className="flex items-baseline gap-3.5">
            <span className="text-[17px] font-medium">Recall</span>
            <span className="text-[13px] font-light italic text-fg-faint">A living archive</span>
          </div>
          {/*
            A way back, only when there is one (M61) — and under the
            wordmark rather than beside it (M80), so the logo reads as one
            thing and the way out is its own line.

            The chip carries the path it was pressed from, so coming here to
            look at the faces and changing your mind costs nothing. Arriving
            by typing 99, or because a session expired, shows no Back —
            there is nowhere to return to, and offering one would lie.
          */}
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
        <div className="text-right">
          <p className="font-mono text-[26px] leading-none">{clock.time}</p>
          <p className="mt-1.5 text-[12px] text-fg-faint">{clock.date}</p>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-10 px-6">
        {subject && (
          <button
            type="button"
            onClick={() => choose(subject)}
            className="profile-pick flex shrink-0 flex-col items-center gap-6"
          >
            <Halo>
              <Avatar profile={subject} size={168} />
            </Halo>
            <span className="flex flex-col items-center gap-3.5">
              <span className="text-[44px] font-bold leading-none tracking-[-0.01em]">
                {subject.name}
              </span>
              <span className="font-mono text-[12px] tracking-[0.22em] text-accent-soft">
                THIS IS THEIR ARCHIVE — TAP TO ENTER
              </span>
            </span>
          </button>
        )}

        {others.length > 0 && (
          <div className="thumb-strip flex max-w-full gap-12 overflow-x-auto px-4 py-2">
            {others.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => choose(profile)}
                className="profile-pick flex flex-none flex-col items-center gap-4"
              >
                <span className="profile-face">
                  <Avatar profile={profile} size={100} ring={profile.role === "admin"} />
                </span>
                <span className="flex shrink-0 flex-col items-center gap-1.5">
                  <span className="text-[19px] font-medium leading-none">{profile.name}</span>
                  <RoleLine profile={profile} />
                  {/* So the page reads "you are here, tap someone else to
                      switch" rather than as a list of strangers. The admin
                      ring is a different fact and stays. */}
                  {profile.id === signedInId && (
                    <span
                      className="font-mono text-[9px] tracking-[0.2em]"
                      style={{ color: "var(--accent)" }}
                    >
                      YOU
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        <p
          role="status"
          className="h-8 text-xl text-fg-muted"
          style={{ visibility: message && state === "success" ? "visible" : "hidden" }}
        >
          {message || " "}
        </p>

        {/*
          The old dropdown's Sign out, rehoused (M61).

          Absent on her screen. Christine's display signs itself out of
          nothing — the machine stays trusted so her screen is never
          interrupted, and the installation's own sign-out lives in Settings
          where an admin is already looking (M29). Offering it here would put
          the one irreversible thing on the page she taps every day.

          The label carries the price since M111: sign-out relinquishes the
          machine's installation row, and the way back is the family
          password — the access code that used to reopen it is retired. A
          button that got stronger without saying so would read as "done for
          today" and mean "this machine forgets us".
        */}
        {!onHerScreen && (
          <button
            type="button"
            onClick={() => {
              void signOut().then(() => navigate("/login", { replace: true }));
            }}
            className="font-mono text-[11px] tracking-[0.14em] text-fg-faint hover:text-fg"
          >
            SIGN THIS DEVICE OUT — THE FAMILY PASSWORD SIGNS IT BACK IN
          </button>
        )}
      </div>
    </div>
  );
}
