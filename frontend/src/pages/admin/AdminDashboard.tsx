import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author, Channel } from "@/types";

interface SubjectProfile {
  display_name: string;
  full_name: string | null;
  birth_date: string | null;
  residence: string | null;
  preferred_language: string | null;
  care_since: string | null;
  photo_url: string | null;
}

const PRIVACY = {
  1: { icon: "🔒", label: "Privé" },
  2: { icon: "👥", label: "Choisis" },
  3: { icon: "🌐", label: "Tous" },
} as const;

function formatDate(value: string | null, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("fr-FR", opts ?? { dateStyle: "long" });
}

/** Grays out an element rather than hiding it — unavailable, not explained. */
const disabledStyle = { opacity: 0.35, pointerEvents: "none" as const };

/**
 * One dashboard for both admin and co_author.
 *
 * Same layout, same components. The role decides which parts are interactive;
 * a co_author sees an action greyed out rather than rearranged, so the page
 * never looks like a different app. Only the people section is hidden
 * outright, because it holds other families' contact details.
 */
export function AdminDashboard() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  useEffect(() => {
    setStatus({ hint: isAdmin ? "TABLEAU DE BORD" : `Bonjour, ${profile?.name ?? ""}` });
    return () => setStatus(null);
  }, [setStatus, isAdmin, profile]);

  const { data: subject } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const { data: people } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
    enabled: isAdmin,
  });

  const contributors = people?.filter((p) => p.role !== "user") ?? [];
  const visible = channels ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[2.5vh] pt-[2vh]">
      {/* Subject card — identical for both roles */}
      <section
        role="link"
        tabIndex={0}
        onClick={() => navigate("/admin/christine")}
        onKeyDown={(e) => e.key === "Enter" && navigate("/admin/christine")}
        className="flex flex-none cursor-pointer items-center gap-6 rounded-2xl border border-line-soft bg-white/[0.02] p-5 transition-colors hover:border-line"
      >
        {subject?.photo_url ? (
          <img
            src={subject.photo_url}
            alt=""
            className="h-24 w-24 flex-none rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-24 w-24 flex-none items-center justify-center rounded-full border border-dashed border-line text-sm text-fg-faint"
          >
            photo
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold">
            {subject?.full_name || subject?.display_name || "—"}
          </h1>
          <p className="mt-1 text-fg-muted">
            {[
              subject?.birth_date && `Née le ${formatDate(subject.birth_date)}`,
              subject?.residence,
            ]
              .filter(Boolean)
              .join(" · ") || "Profil à compléter"}
          </p>
          <p className="mt-1 text-sm text-fg-faint">
            {[
              subject?.preferred_language && `Langue préférée : ${subject.preferred_language}`,
              subject?.care_since &&
                `En soins depuis ${formatDate(subject.care_since, { month: "long", year: "numeric" })}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        {/* Stats are an admin's overview of the whole archive. */}
        {isAdmin && (
          <div className="flex flex-none gap-3">
            {[
              { value: visible.length, label: "canaux", to: "/admin/channels" },
              { value: contributors.length, label: "proches", to: "/admin/contributors" },
            ].map((stat) => (
              <Link
                key={stat.label}
                to={stat.to}
                onClick={(e) => e.stopPropagation()}
                className="rounded-xl border border-line px-6 py-3 text-center transition-[filter] hover:brightness-125"
              >
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-fg-faint">{stat.label}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Actions — same three cards, different ones live */}
      <div className="mt-[2vh] grid flex-none gap-4 sm:grid-cols-3">
        <Link
          to="/admin/create-entry"
          className="rounded-2xl border border-line bg-white/[0.03] p-5 transition-colors hover:border-accent"
        >
          <p className="text-xl">+ {isAdmin ? "Créer un canal" : "Ajouter un souvenir"}</p>
          <p className="mt-1 text-sm text-fg-faint">
            {isAdmin ? "Ajouter un album ou une vidéo" : "Photos ou vidéo pour Christine"}
          </p>
        </Link>

        <Link
          to="/admin/create-author"
          aria-disabled={!isAdmin}
          style={isAdmin ? undefined : disabledStyle}
          className="rounded-2xl border border-line bg-white/[0.03] p-5 transition-colors hover:border-accent"
        >
          <p className="text-xl">+ Ajouter un proche</p>
          <p className="mt-1 text-sm text-fg-faint">Famille, ami, soignant</p>
        </Link>

        <div style={disabledStyle} className="rounded-2xl border border-line p-5">
          <p className="text-xl">⚡ Intégration IA</p>
          <p className="mt-1 text-sm text-fg-faint">Bientôt disponible</p>
        </div>
      </div>

      {/* Channels — fills the remaining height; only the rows scroll */}
      <div className="mb-2 mt-[2.5vh] flex flex-none items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold">
          {isAdmin ? "Canaux existants" : "Mes contributions"}
        </h2>
        {isAdmin && (
          <Link to="/admin/channels/deleted" className="text-sm text-fg-faint hover:text-accent">
            Récemment supprimés →
          </Link>
        )}
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto rounded-xl border border-line-soft">
        <table className="w-full text-left">
          <thead className="sticky top-0 z-10" style={{ background: "#141210" }}>
            <tr className="label-caps border-b border-line-soft">
              <th className="px-4 py-3 font-normal">N°</th>
              <th className="px-4 py-3 font-normal">Titre</th>
              <th className="px-4 py-3 font-normal">Type</th>
              {isAdmin && <th className="px-4 py-3 font-normal">Accès</th>}
              <th className="px-4 py-3 font-normal">Auteur</th>
              <th className="px-4 py-3 text-right font-normal">Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((channel) => {
              const mine = channel.created_by === profile?.id;
              const canEdit = isAdmin || mine;
              const privacy = PRIVACY[(channel.privacy_level ?? 3) as 1 | 2 | 3];

              return (
                <tr key={channel.id} className="border-b border-line-soft last:border-0">
                  <td className="px-4 py-3 tabular-nums">
                    {String(channel.number).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3">{channel.title}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-line px-3 py-1 text-sm">
                      {channel.content_type === "album" ? "album" : "vidéo"}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3" title={privacy.label}>
                      {privacy.icon} <span className="text-sm text-fg-faint">{privacy.label}</span>
                    </td>
                  )}
                  <td className="px-4 py-3 text-fg-muted">{channel.author?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    {/* Archiving lives on the edit screen, behind a confirm,
                        rather than one click away from a whole channel. */}
                    {canEdit ? (
                      <Link
                        to={`/admin/edit-channel/${channel.id}`}
                        className="text-accent hover:underline"
                      >
                        {isAdmin ? "Modifier" : "Ajouter photos"}
                      </Link>
                    ) : (
                      <span style={disabledStyle} className="text-accent">
                        Modifier
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}

            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-fg-muted">
                  Aucun canal pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!isAdmin && (
        <p className="mt-2 flex-none text-sm text-fg-faint">
          Vous pouvez modifier les canaux dont vous êtes l'auteur. Pour en créer un nouveau ou en
          archiver un, contactez l'administrateur.
        </p>
      )}

      {/* People — hidden outright, not greyed: it holds other people's details */}
      {isAdmin && (
        <div className="flex-none">
          <h2 className="mb-2 mt-[2vh] text-xl font-semibold">Proches enregistrés</h2>
          <div className="thumb-strip flex gap-4 overflow-x-auto pb-1">
            {contributors.map((person) => (
              <div
                key={person.id}
                role="link"
                tabIndex={0}
                onClick={() => navigate(`/admin/contributors/${person.id}`)}
                onKeyDown={(e) => e.key === "Enter" && navigate(`/admin/contributors/${person.id}`)}
                className="flex w-72 flex-none cursor-pointer items-center gap-3 rounded-xl border border-line-soft bg-white/[0.02] p-4 transition-colors hover:border-line"
              >
                {person.profile_picture_url ? (
                  <img
                    src={person.profile_picture_url}
                    alt=""
                    className="h-11 w-11 flex-none rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="h-11 w-11 flex-none rounded-full bg-white/10"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{person.name}</p>
                  <p className="truncate text-sm text-fg-muted">{person.relationship ?? "—"}</p>
                </div>
                <span
                  className="flex-none rounded-full px-3 py-1 text-xs"
                  style={
                    person.status === "active"
                      ? { background: "oklch(0.72 0.16 150 / .25)", color: "oklch(0.85 0.12 150)" }
                      : { background: "var(--accent-tint)", color: "var(--accent-soft)" }
                  }
                >
                  {person.status === "active" ? "actif" : "en attente"}
                </span>
              </div>
            ))}
            {contributors.length === 0 && (
              <p className="py-4 text-sm text-fg-muted">Personne pour le moment.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
