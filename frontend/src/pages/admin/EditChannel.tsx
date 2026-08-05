import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author, ChannelWithMedia, ChannelContentType } from "@/types";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.03] px-3 py-2.5 text-base text-fg placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const PRIVACY = [
  { value: 1, icon: "🔒", label: "Privé" },
  { value: 2, icon: "👥", label: "Choisis" },
  { value: 3, icon: "🌐", label: "Tous" },
] as const;

function selectionStyle(selected: boolean) {
  return {
    borderColor: selected ? "var(--accent)" : "var(--line)",
    background: selected ? "oklch(0.32 0.05 55 / 0.55)" : "rgba(255,255,255,.03)",
  };
}

export function EditChannel() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [contentType, setContentType] = useState<ChannelContentType>("album");
  const [privacy, setPrivacy] = useState<1 | 2 | 3>(3);
  const [authorId, setAuthorId] = useState("");

  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatus({ hint: "MODIFIER" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channel, isLoading, isError } = useQuery({
    queryKey: ["channel-detail", id],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/detail/${id}`),
    enabled: !!id,
  });

  const { data: people } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
  });

  // Seed the form once the channel arrives.
  useEffect(() => {
    if (!channel) return;
    setTitle(channel.title);
    setDescription(channel.description ?? "");
    setDate(channel.date ?? "");
    setContentType(channel.content_type);
    setPrivacy((channel.privacy_level ?? 3) as 1 | 2 | 3);
    setAuthorId(channel.author_id ?? "");
  }, [channel]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/channels/${id}`, {
        title,
        description: description || null,
        date: date || null,
        content_type: contentType,
        privacy_level: privacy,
        ...(isAdmin ? { author_id: authorId || null } : {}),
      });
      await queryClient.invalidateQueries({ queryKey: ["channels"] });
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    setArchiving(true);
    setError(null);
    try {
      await api.delete(`/channels/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["channels"] });
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setArchiving(false);
    }
  }

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (isError || !channel) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <p className="t-title">Canal introuvable</p>
        <button onClick={() => navigate("/admin")} className="rounded-md border border-line px-5 py-3">
          Retour
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto h-full max-w-3xl overflow-y-auto px-6 pb-10 pt-[2vh]">
      <p className="label-caps">Canal {String(channel.number).padStart(2, "0")}</p>
      <h1 className="t-title mt-1 uppercase">{channel.title}</h1>

      <div className="mt-[3vh] grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label-caps" htmlFor="title">
            Titre
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${FIELD} mt-2`}
          />
        </div>

        <div>
          <label className="label-caps" htmlFor="date">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${FIELD} mt-2`}
          />
        </div>

        <div>
          <span className="label-caps">Type de contenu</span>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(["album", "video"] as const).map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={contentType === type}
                onClick={() => setContentType(type)}
                className="rounded-md border px-3 py-2.5 transition-colors"
                style={selectionStyle(contentType === type)}
              >
                {type === "album" ? "Album" : "Vidéo"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <span className="label-caps">Qui peut voir ce souvenir</span>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {PRIVACY.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={privacy === option.value}
              onClick={() => setPrivacy(option.value)}
              className="rounded-md border px-3 py-2.5 transition-colors"
              style={selectionStyle(privacy === option.value)}
            >
              {option.icon} {option.label}
            </button>
          ))}
        </div>
      </div>

      {isAdmin && (
        <div className="mt-5">
          <label className="label-caps" htmlFor="author_id">
            Auteur
          </label>
          <select
            id="author_id"
            value={authorId}
            onChange={(e) => setAuthorId(e.target.value)}
            className={`${FIELD} mt-2`}
          >
            <option value="">Aucun</option>
            {(people ?? [])
              .filter((p) => p.role !== "user")
              .map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
          </select>
        </div>
      )}

      <div className="mt-5">
        <label className="label-caps" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={`${FIELD} mt-2`}
        />
      </div>

      <p className="mt-3 text-sm text-fg-faint">
        Le numéro du canal ne peut pas être modifié : un objet dans la maison porte déjà ce
        numéro.
      </p>

      <p className="label-caps mt-8">{channel.media.length} souvenir(s) dans ce canal</p>
      {channel.media.length > 0 && (
        <div className="thumb-strip mt-3 flex gap-3 overflow-x-auto pb-2">
          {channel.media.map((item) =>
            item.url && item.file_type === "image" ? (
              <img
                key={item.id}
                src={item.url}
                alt=""
                className="h-20 w-28 flex-none rounded-md object-cover"
              />
            ) : (
              <span
                key={item.id}
                className="flex h-20 w-28 flex-none items-center justify-center rounded-md bg-white/10 text-sm"
              >
                vidéo
              </span>
            )
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
        {/* Archiving is recoverable, but still asks — it removes a channel from
            the display Christine sees. */}
        {isAdmin ? (
          confirmArchive ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleArchive}
                disabled={archiving}
                className="rounded-md border border-destructive px-4 py-2.5 text-destructive disabled:opacity-50"
              >
                {archiving ? "Archivage…" : "Confirmer l'archivage"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmArchive(false)}
                className="rounded-md px-3 py-2.5 text-fg-muted"
              >
                Annuler
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmArchive(true)}
              className="rounded-md border border-line px-4 py-2.5 text-fg-muted hover:border-destructive hover:text-destructive"
            >
              Archiver
            </button>
          )
        ) : (
          <span />
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="rounded-md border border-line px-5 py-3"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !title.trim()}
            className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground disabled:opacity-40"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}
