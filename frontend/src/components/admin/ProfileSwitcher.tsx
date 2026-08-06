import { useNavigate, useLocation } from "react-router-dom";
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

/**
 * Top-right of every management page: who is signed in, and a way to the
 * chooser (M61).
 *
 * It used to open a dropdown. The owner's words: "it is not part of the app…
 * it feels like a different design, and the top corner is over the actual
 * border." Both true — the panel was anchored into the header's corner and
 * hung over its border, and with a seven-person family it had grown into a
 * tall mini-copy of the chooser rendered in an idiom this app uses nowhere
 * else. Recall has exactly one other dropdown: none.
 *
 * So the chip is a chip. Pressing it goes to `/profiles`, the full page of
 * faces that already exists, is already touch-sized, and is already the one
 * place in the app that asks for a code. The path it came from travels with
 * it so the chooser can offer a way back.
 *
 * M58 tried to make the dropdown open without moving. This deletes the
 * dropdown, which is the better answer to the same complaint and makes M58
 * moot.
 */
export function ProfileSwitcher() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useAuth();

  const { data: profiles } = useQuery({
    queryKey: ["profiles"],
    queryFn: () => api.get<ProfileRow[]>("/auth/profiles"),
    retry: false,
  });

  if (!profile) return null;
  const me = profiles?.find((p) => p.id === profile.id);
  const initial = (profile.name || "?").charAt(0).toUpperCase();

  return (
    <button
      type="button"
      onClick={() => navigate("/profiles", { state: { from: location.pathname } })}
      className="pressable flex items-center gap-2.5 rounded-[10px] px-2.5 py-2"
    >
      <span className="min-w-0 flex-1 text-left">
        <span className="block max-w-[160px] truncate text-sm font-medium">{profile.name}</span>
        <span
          className="block font-mono text-[9px] tracking-[0.14em]"
          style={{ color: "var(--fg-faint)" }}
        >
          {roleLabel(profile.role).toUpperCase()}
        </span>
      </span>

      {me?.photo_url ? (
        <img src={me.photo_url} alt="" className="h-8 w-8 flex-none rounded-full object-cover" />
      ) : (
        <span
          aria-hidden
          className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-white/10 text-[13px] font-medium"
        >
          {initial}
        </span>
      )}
    </button>
  );
}
