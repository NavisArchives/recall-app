import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth, type Role } from "@/context/AuthContext";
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
    ...(ring ? { boxShadow: "0 0 0 3px var(--accent)" } : {}),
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

/**
 * Level 2 — who is at the keyboard.
 *
 * The person the archive is for is shown first and largest, and her card
 * opens without a PIN. Everyone else has one.
 */
export function ProfilesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unlockProfile } = useAuth();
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
        setMessage(`Bonjour, ${profile.name}`);
        setTimeout(() => navigate(res.redirect_to, { replace: true }), 600);
      } catch (err) {
        setState("error");
        setMessage(err instanceof Error ? err.message : "Code incorrect.");
        setPin("");
        setTimeout(() => setState("idle"), 600);
      } finally {
        setBusy(false);
      }
    },
    [navigate, unlockProfile]
  );

  function choose(profile: Profile) {
    if (profile.locked) return;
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
        Chargement…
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

        <PinInput value={pin} onChange={setPin} state={state} disabled={busy} />

        {/* Always present: text appearing must never re-centre the column. */}
        <p
          role={state === "error" ? "alert" : "status"}
          className="h-7 text-lg"
          style={{
            color: state === "error" ? "var(--destructive)" : "var(--fg-muted)",
            visibility: message ? "visible" : "hidden",
          }}
        >
          {message || " "}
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
          ← Retour aux profils
        </button>
      </div>
    );
  }

  // ------------------------------------------------------------ chooser
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-14 bg-[#0a0a0a] px-6">
      {subject && (
        <button
          type="button"
          onClick={() => choose(subject)}
          className="flex flex-col items-center gap-5 transition-opacity hover:opacity-80"
        >
          <Avatar profile={subject} size={180} />
          <span className="text-3xl font-medium">{subject.name}</span>
        </button>
      )}

      {others.length > 0 && (
        <div className="thumb-strip flex max-w-full gap-10 overflow-x-auto px-4 py-2">
          {others.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => choose(profile)}
              disabled={profile.locked}
              className="flex flex-none flex-col items-center gap-3 transition-opacity hover:opacity-80 disabled:opacity-30"
            >
              <Avatar profile={profile} size={110} ring={profile.role === "admin"} />
              <span className="text-lg">{profile.name}</span>
              {profile.locked && <span className="text-sm text-destructive">Bloqué</span>}
            </button>
          ))}
        </div>
      )}

      <p
        role="status"
        className="h-8 text-xl text-fg-muted"
        style={{ visibility: message && state === "success" ? "visible" : "hidden" }}
      >
        {message || " "}
      </p>
    </div>
  );
}
