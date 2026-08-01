import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { UserRound, Square, Upload } from "lucide-react";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author, Channel } from "@/types";

const ACTIONS = [
  { to: "/admin/create-author", label: "Nouvel auteur", Icon: UserRound, highlighted: false },
  { to: "/admin/create-entry", label: "Nouveau canal", Icon: Square, highlighted: true },
  { to: "/admin/create-entry", label: "Ajouter du contenu", Icon: Upload, highlighted: false },
];

export function Admin() {
  const { setStatus } = useDisplay();

  useEffect(() => {
    setStatus({ hint: "TABLEAU DE BORD" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });
  const { data: authors } = useQuery({
    queryKey: ["authors"],
    queryFn: () => api.get<Author[]>("/authors"),
  });

  const itemCount = channels?.reduce((n, c) => n + (c.media_count ?? 0), 0) ?? 0;

  return (
    <div className="flex h-full flex-col px-[4vw] pb-[3vh] pt-[2vh]">
      <h1 className="t-title uppercase">Tableau de bord</h1>
      <p className="mt-3 text-lg text-fg-muted">
        La famille et les aidants gèrent ce que Christine voit. Cette page est pour vous, pas pour
        elle.
      </p>

      <div className="mt-[4vh] grid gap-6 sm:grid-cols-3">
        {ACTIONS.map(({ to, label, Icon, highlighted }) => (
          <Link
            key={label}
            to={to}
            className="flex flex-col items-center justify-center gap-5 rounded-2xl border p-10 transition-colors"
            style={{
              borderColor: highlighted ? "var(--accent)" : "var(--line)",
              background: highlighted ? "oklch(0.32 0.05 55 / 0.55)" : "rgba(255,255,255,.03)",
            }}
          >
            <Icon
              className="h-12 w-12"
              style={{ color: highlighted ? "var(--accent)" : "rgba(255,255,255,.35)" }}
              aria-hidden
            />
            <span className="text-xl">{label}</span>
          </Link>
        ))}
      </div>

      <p className="label-caps mt-auto pt-[4vh]">
        {channels?.length ?? 0} canaux · {authors?.length ?? 0} proches · {itemCount} souvenirs
      </p>
    </div>
  );
}
