import { useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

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

  const roleName =
    profile.role === "co_author" ? "CO-AUTHOR" : profile.role === "admin" ? "ADMIN" : "USER";

  return (
    <div className="relative flex items-center gap-6" onMouseEnter={enter} onMouseLeave={leave}>
      {/*
       * The chip is the panel's first row, closed: same width, same padding,
       * same 38px photo. Opening the panel adds the tint and the ring around
       * a picture and a name that never move.
       */}
      <button
        type="button"
        onClick={() => navigate("/profiles")}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex w-[304px] items-center gap-3.5 rounded-[10px] px-3.5 py-3 text-left"
      >
        {me ? (
          <Face profile={me} size={38} />
        ) : (
          <span aria-hidden className="h-[38px] w-[38px] flex-none rounded-full bg-white/10" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{profile.name.split(" ")[0]}</span>
          <span
            className="block font-mono text-[0.62rem] tracking-[0.16em]"
            style={{ color: "var(--fg-faint)" }}
          >
            {roleName}
          </span>
        </span>
      </button>

      {/* Just the symbol — the word lives in the hover panel. */}
      <button
        type="button"
        onClick={handleSignOut}
        aria-label="Sign out"
        title="Sign out"
        className="text-fg-faint transition-colors hover:text-fg"
      >
        <LogOut className="h-[18px] w-[18px]" aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute z-50 w-80 rounded-[14px] p-2 text-left shadow-2xl"
          style={{
            background: "#161311",
            border: "1px solid rgba(255,255,255,.18)",
            // -9px = the panel's border + padding, so its first row lands
            // exactly on the chip: the photo and name do not move a pixel.
            top: "-9px",
            left: "-9px",
          }}
        >
          {/* The person at the keyboard, in place — not a button. */}
          {me && (
            <div
              className="flex items-center gap-3.5 rounded-[10px] px-3.5 py-3 text-left"
              style={{ background: "rgba(200,121,65,.12)" }}
            >
              <span
                className="flex-none rounded-full"
                style={{ boxShadow: "0 0 0 2px var(--accent)" }}
              >
                <Face profile={me} size={38} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{me.name}</span>
                <span
                  className="block font-mono text-[0.62rem] tracking-[0.16em]"
                  style={{ color: "var(--accent-soft)" }}
                >
                  CURRENT · {me.role.toUpperCase().replace("_", "-")}
                </span>
              </span>
            </div>
          )}

          {others.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitem"
              onClick={() => navigate("/profiles", { state: { selectId: p.id } })}
              className="flex w-full items-center gap-3.5 rounded-[10px] px-3.5 py-2.5 text-left hover:bg-white/[0.06]"
            >
              <Face profile={p} size={34} />
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
            </button>
          ))}

          <div className="mx-2 my-1.5 border-t" style={{ borderColor: "rgba(255,255,255,.12)" }} />

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="w-full rounded-[10px] px-3.5 py-2.5 text-left text-fg-muted hover:bg-white/[0.06] hover:text-fg"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
