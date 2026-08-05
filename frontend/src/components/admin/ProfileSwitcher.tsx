import { useRef, useState } from "react";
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
      className="rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size / 2.6 }}
      className="flex items-center justify-center rounded-full bg-white/10 font-medium"
    >
      {profile.name.charAt(0)}
    </span>
  );
}

/**
 * Top-right of every management page: who is signed in, and the way out.
 *
 * Hovering reveals the other profiles; choosing one goes to the profile
 * screen with that person pre-selected, where the PIN is asked as always.
 * There is deliberately no inline PIN here — one place asks for codes.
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
    <div className="flex items-center justify-end gap-4">
      <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
        <button
          type="button"
          onClick={() => navigate("/profiles")}
          aria-haspopup="true"
          aria-expanded={open}
          className="flex items-center gap-2.5"
        >
          {me ? (
            <Face profile={me} size={36} />
          ) : (
            <span aria-hidden className="h-9 w-9 rounded-full bg-white/10" />
          )}
          <span className="t-hint" style={{ color: "var(--fg)" }}>
            {profile.name.split(" ")[0]}
          </span>
        </button>

        {open && others.length > 0 && (
          <div
            role="menu"
            className="absolute right-0 top-full z-50 mt-3 w-56 rounded-xl border border-line bg-[#141210] p-2 shadow-2xl"
          >
            <p className="label-caps px-2 pb-1 pt-1">Switch profile</p>
            {others.map((p) => (
              <button
                key={p.id}
                type="button"
                role="menuitem"
                onClick={() => navigate("/profiles", { state: { selectId: p.id } })}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/[0.06]"
              >
                <Face profile={p} size={32} />
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {p.role === "admin" && (
                  <span
                    aria-hidden
                    className="h-2 w-2 flex-none rounded-full"
                    style={{ background: "var(--accent)" }}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <button type="button" onClick={handleSignOut} className="t-hint hover:text-fg">
        Sign out
      </button>
    </div>
  );
}
