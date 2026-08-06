import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth, isSubjectDevice } from "@/context/AuthContext";
import { roleLabel } from "@/lib/labels";
import { useDisplay } from "@/lib/DisplayContext";

interface ProfileRow {
  id: string;
  name: string;
  role: string;
  requires_pin: boolean;
  photo_url: string | null;
}

function Face({ profile, size }: { profile: ProfileRow; size: number }) {
  return profile.photo_url ? (
    <img
      src={profile.photo_url}
      alt=""
      style={{ width: size, height: size }}
      className="flex-none rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size / 2.6 }}
      className="flex flex-none items-center justify-center rounded-full bg-white/10 font-medium"
    >
      {profile.name.charAt(0)}
    </span>
  );
}

/**
 * Top-right of every management page: who is signed in, and the way out.
 *
 * Pressed, not hovered — nothing in this app is revealed by a pointer
 * resting somewhere, because its screens are touched and its pointers are
 * sometimes a remote. Pressing the face opens the panel; pressing anywhere
 * else, or Escape, closes it. Choosing a profile opens the profile screen
 * with that person pre-selected — the PIN is asked there, never here, so
 * exactly one place in the app asks for codes.
 */
/** The chip and the panel's rows are the same width, by construction. */
const PANEL_WIDTH = 216;

export function ProfileSwitcher() {
  /*
   * Whose archive this is. "Christine" was written into these sentences when
   * there was only ever one family; every other family read somebody else's
   * mother's name on their own screens. Falls back to a neutral word rather
   * than a wrong one.
   */
  const { subjectName } = useDisplay();
  const who = subjectName ?? "she";

  const navigate = useNavigate();
  const { profile, signOut, switchProfile, unlockProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const { data: profiles } = useQuery({
    queryKey: ["profiles"],
    queryFn: () => api.get<ProfileRow[]>("/auth/profiles"),
  });

  const me = profiles?.find((p) => p.id === profile?.id);
  const others = (profiles ?? []).filter((p) => p.id !== profile?.id);
  const subject = profiles?.find((p) => !p.requires_pin);

  // On her screen, a management session is a visit: the way out leads back to
  // her display, and the installation is never signed out from here. On a
  // device she has never used, signing out means what it says.
  const onHerScreen = isSubjectDevice();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  async function handleBackToHerScreen() {
    await switchProfile();
    // Her profile opens without a PIN; if it somehow cannot, the chooser is
    // the honest fallback rather than a dead screen.
    if (subject) {
      try {
        await unlockProfile(subject.id);
        navigate("/", { replace: true });
        return;
      } catch {
        /* fall through to the chooser */
      }
    }
    navigate("/profiles", { replace: true });
  }

  if (!profile) return null;

  return (
    <div ref={root} className="relative flex items-center">
      {/*
       * The chip is the panel's first row, closed: same padding, same photo.
       * Pressing it opens the panel in place.
       */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        /*
         * The closed chip is the panel's first row (M58).
         *
         * It used to be narrower and right-aligned while the row inside the
         * panel was wider and left-aligned, so opening the panel slid the
         * name sideways under the pointer — the one motion a menu should
         * never make. Same width, same alignment, same padding: now the
         * panel appears *around* the chip instead of replacing it.
         */
        style={{ width: PANEL_WIDTH }}
        className="pressable flex items-center gap-2.5 rounded-[10px] px-2.5 py-2"
      >
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-medium">{profile.name}</span>
          <span
            className="block font-mono text-[9px] tracking-[0.14em]"
            style={{ color: "var(--fg-faint)" }}
          >
            {roleLabel(profile.role).toUpperCase()}
          </span>
        </span>
        {me ? (
          <Face profile={me} size={32} />
        ) : (
          <span aria-hidden className="h-8 w-8 flex-none rounded-full bg-white/10" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute z-50 rounded-[14px] p-2 shadow-2xl"
          style={{
            background: "#161311",
            border: "1px solid rgba(255,255,255,.18)",
            // Anchored by its right edge so the faces stack in one column
            // exactly where the chip's face already is; the panel grows
            // leftward, which is where the room is.
            // -9px = the panel's own 1px border plus its 8px padding, so
            // the first row lands exactly where the chip was.
            top: "-9px",
            right: "-9px",
            width: PANEL_WIDTH + 18,
          }}
        >
          {/*
           * One grid for every name: the faces keep their right-hand column,
           * and all the names — the signed-in one included — start on the
           * same left edge, with Sign out on that edge too.
           */}
          {me && (
            <div
              className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2"
              style={{ background: "rgba(200,121,65,.12)" }}
            >
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium">{me.name}</span>
                <span
                  className="block font-mono text-[9px] tracking-[0.14em]"
                  style={{ color: "var(--accent-soft)" }}
                >
                  {roleLabel(me.role).toUpperCase()}
                </span>
              </span>
              <span
                className="flex-none rounded-full"
                style={{ boxShadow: "0 0 0 2px var(--accent)" }}
              >
                <Face profile={me} size={32} />
              </span>
            </div>
          )}

          {others.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitem"
              onClick={() => navigate("/profiles", { state: { selectId: p.id } })}
              className="pressable flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2"
            >
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm">{p.name}</span>
                <span
                  className="block font-mono text-[9px] tracking-[0.14em]"
                  style={{ color: "var(--fg-faint)" }}
                >
                  {roleLabel(p.role).toUpperCase()}
                </span>
              </span>
              <Face profile={p} size={32} />
            </button>
          ))}

          <div className="mx-1.5 my-1 border-t" style={{ borderColor: "rgba(255,255,255,.12)" }} />

          {onHerScreen ? (
            <button
              type="button"
              role="menuitem"
              onClick={handleBackToHerScreen}
              className="pressable w-full rounded-[10px] px-2.5 py-2 text-left text-sm text-fg-muted"
            >
              ▶ Back to {who}'s screen
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="pressable w-full rounded-[10px] px-2.5 py-2 text-left text-sm text-fg-muted"
            >
              Sign out
            </button>
          )}
        </div>
      )}
    </div>
  );
}
