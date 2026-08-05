import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/labels";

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
 * Hovering reveals the panel from the design's 3a frame: the current person
 * pinned at the top with an amber tint, every other profile beneath, and
 * Sign out at the bottom. Choosing a profile opens the profile screen with
 * that person pre-selected — the PIN is asked there, never here, so exactly
 * one place in the app asks for codes.
 */
export function ProfileSwitcher() {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();

  const { data: profiles } = useQuery({
    queryKey: ["profiles"],
    queryFn: () => api.get<ProfileRow[]>("/auth/profiles"),
  });

  const me = profiles?.find((p) => p.id === profile?.id);
  const others = (profiles ?? []).filter((p) => p.id !== profile?.id);

  function enter() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  }

  function leave() {
    closeTimer.current = setTimeout(() => setOpen(false), 250);
  }

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  if (!profile) return null;

  return (
    <div className="relative flex items-center" onMouseEnter={enter} onMouseLeave={leave}>
      {/*
       * The chip is the panel's first row, closed: same width, same padding,
       * same photo. Opening the panel adds the tint and the amber ring around
       * a picture and a name that never move.
       *
       * There is no sign-out button beside it — leaving is something people
       * look for by going to their own face, and it waits inside the panel.
       */}
      <button
        type="button"
        onClick={() => navigate("/profiles")}
        aria-haspopup="true"
        aria-expanded={open}
        // The face sits in the corner and the name reads back towards it, so
        // the chip needs no fixed width and nothing trails off to its right.
        className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-right"
      >
        <span className="min-w-0">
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
          className="absolute z-50 rounded-[14px] p-2 text-right shadow-2xl"
          style={{
            background: "#161311",
            border: "1px solid rgba(255,255,255,.18)",
            // Anchored by its right edge so the faces stack in one column
            // exactly where the chip's face already is; the panel grows
            // leftward instead, which is where the room is.
            top: "-9px",
            right: "-9px",
            minWidth: 208,
          }}
        >
          {/* The person at the keyboard, in place — not a button. The amber
              ring says which one they are; no label needs to repeat it. */}
          {me && (
            <div
              className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2"
              style={{ background: "rgba(200,121,65,.12)" }}
            >
              <span className="min-w-0 flex-1">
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
              className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 hover:bg-white/[0.06]"
            >
              <span className="min-w-0 flex-1">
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

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="w-full rounded-[10px] px-2.5 py-2 text-sm text-fg-muted hover:bg-white/[0.06] hover:text-fg"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
