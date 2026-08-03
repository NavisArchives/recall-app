import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author, Channel, ChannelContentType } from "@/types";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.03] px-3 py-2.5 text-base text-fg placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Reserved by the display for its own pages. */
const RESERVED = new Set([0, 10, 11, 98, 99]);

const PRIVACY = [
  { value: 1, icon: "🔒", label: "Privé", hint: "Christine et les administrateurs" },
  { value: 2, icon: "👥", label: "Choisis", hint: "Plus les co-auteurs sélectionnés" },
  { value: 3, icon: "🌐", label: "Tous", hint: "Tous les profils" },
] as const;

export function AdminUpload() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contentType, setContentType] = useState<ChannelContentType>("album");
  const [privacy, setPrivacy] = useState<1 | 2 | 3>(3);
  const [authorId, setAuthorId] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  useEffect(() => {
    setStatus({ hint: "NOUVEAU SOUVENIR" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const { data: people } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
  });

  // Only numbers that are free: taken ones and the display's own are excluded.
  const availableNumbers = useMemo(() => {
    const taken = new Set((channels ?? []).map((c) => c.number));
    return Array.from({ length: 99 }, (_, i) => i + 1).filter(
      (n) => !RESERVED.has(n) && !taken.has(n)
    );
  }, [channels]);

  const coAuthors = (people ?? []).filter((p) => p.role !== "user");

  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFiles(Array.from(event.target.files ?? []).map((f) => f.name));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const fileInput = form.elements.namedItem("files") as HTMLInputElement;
    const files = Array.from(fileInput.files ?? []);

    try {
      const channel = await api.post<Channel>("/channels", {
        number: Number(formData.get("number")),
        title: formData.get("title"),
        description: formData.get("description") || null,
        content_type: contentType,
        date: formData.get("date") || null,
        // A co_author always writes under their own name.
        author_id: isAdmin ? authorId || null : (profile?.id ?? null),
        privacy_level: privacy,
      });

      if (files.length > 0) {
        const mediaFormData = new FormData();
        mediaFormData.set("channel_id", channel.id);
        // captions/taken_on are appended per file, index-aligned with files.
        files.forEach((file, i) => {
          mediaFormData.append("files", file);
          mediaFormData.append("captions", String(formData.get(`caption_${i}`) ?? ""));
          mediaFormData.append("taken_on", String(formData.get(`taken_on_${i}`) ?? ""));
        });

        try {
          await api.post("/media-files", mediaFormData);
        } catch (uploadErr) {
          // Roll the channel back so a failed upload doesn't strand an empty
          // channel occupying its number.
          await api.delete(`/channels/${channel.id}`).catch(() => {});
          throw uploadErr;
        }
      }

      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto h-full max-w-3xl overflow-y-auto px-6 pb-10 pt-[2vh]"
    >
      <h1 className="t-title uppercase">
        {isAdmin ? "Créer un canal" : "Ajouter un souvenir"}
      </h1>

      <div className="mt-[3vh] grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label-caps" htmlFor="number">
            Canal
          </label>
          <select id="number" name="number" required className={`${FIELD} mt-2`}>
            <option value="">Choisir un numéro libre…</option>
            {availableNumbers.map((n) => (
              <option key={n} value={n}>
                {String(n).padStart(2, "0")}
              </option>
            ))}
          </select>
          {availableNumbers.length === 0 && (
            <p className="mt-1 text-sm text-destructive">Tous les numéros sont pris.</p>
          )}
        </div>

        <div>
          <label className="label-caps" htmlFor="title">
            Titre
          </label>
          <input id="title" name="title" required className={`${FIELD} mt-2`} />
        </div>

        <div>
          <label className="label-caps" htmlFor="date">
            Date
          </label>
          <input id="date" name="date" type="date" className={`${FIELD} mt-2`} />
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
                style={{
                  borderColor: contentType === type ? "var(--accent)" : "var(--line)",
                  background:
                    contentType === type ? "oklch(0.32 0.05 55 / 0.55)" : "rgba(255,255,255,.03)",
                }}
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
              className="rounded-md border px-3 py-3 text-left transition-colors"
              style={{
                borderColor: privacy === option.value ? "var(--accent)" : "var(--line)",
                background:
                  privacy === option.value
                    ? "oklch(0.32 0.05 55 / 0.55)"
                    : "rgba(255,255,255,.03)",
              }}
            >
              <span className="block">
                {option.icon} {option.label}
              </span>
              <span className="mt-0.5 block text-sm text-fg-faint">{option.hint}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Only an admin chooses whose memory this is. */}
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
            {coAuthors.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
                {person.relationship ? ` — ${person.relationship}` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-5">
        <span className="label-caps">Médias</span>
        <label
          htmlFor="files"
          className="mt-2 flex cursor-pointer items-center justify-center rounded-md border border-dashed border-line px-4 py-8 text-center text-fg-muted hover:border-accent"
        >
          {selectedFiles.length
            ? `${selectedFiles.length} fichier(s) sélectionné(s)`
            : contentType === "album"
              ? "Déposez des photos, ou cliquez pour choisir"
              : "Déposez une vidéo, ou cliquez pour choisir"}
        </label>
        <input
          id="files"
          name="files"
          type="file"
          accept={contentType === "album" ? "image/*" : "video/*,image/*"}
          multiple={contentType === "album"}
          onChange={handleFilesChange}
          className="sr-only"
        />
      </div>

      <div className="mt-5">
        <label className="label-caps" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Que doit retenir Christine de ce souvenir ?"
          className={`${FIELD} mt-2`}
        />
      </div>

      {selectedFiles.length > 0 && (
        <fieldset className="mt-5 space-y-4 rounded-md border border-line p-4">
          <legend className="label-caps px-1">Détail par photo (facultatif)</legend>
          {selectedFiles.map((name, i) => (
            <div key={`${name}-${i}`} className="space-y-2">
              <p className="truncate text-sm text-fg-muted">{name}</p>
              <input name={`caption_${i}`} placeholder="Légende de cette photo" className={FIELD} />
              <input
                name={`taken_on_${i}`}
                type="date"
                aria-label={`Date de ${name}`}
                className={FIELD}
              />
            </div>
          ))}
        </fieldset>
      )}

      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="rounded-md border border-line px-5 py-3"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground disabled:opacity-50"
        >
          {submitting ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
