import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author, Channel, ChannelContentType } from "@/types";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.03] px-3 py-2.5 text-base text-fg placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function AdminUpload() {
  const navigate = useNavigate();
  const { setStatus } = useDisplay();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contentType, setContentType] = useState<ChannelContentType>("album");
  const [authorId, setAuthorId] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  useEffect(() => {
    setStatus({ hint: "NOUVEAU SOUVENIR" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: authors } = useQuery({
    queryKey: ["authors"],
    queryFn: () => api.get<Author[]>("/authors"),
  });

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
        author_id: authorId || null,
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
    <form onSubmit={handleSubmit} className="flex h-full min-h-0">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[4vw] pb-[3vh] pt-[2vh]">
        <h1 className="t-title uppercase">Créer un souvenir</h1>

        <div className="mt-[3vh] grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label-caps" htmlFor="number">
              Canal
            </label>
            <input
              id="number"
              name="number"
              type="number"
              min={1}
              max={99}
              required
              placeholder="03"
              className={`${FIELD} mt-2`}
            />
          </div>

          <div>
            <label className="label-caps" htmlFor="title">
              Titre
            </label>
            <input
              id="title"
              name="title"
              required
              placeholder="Texte"
              className={`${FIELD} mt-2`}
            />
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
                  className="rounded-md border px-3 py-2.5 text-base transition-colors"
                  style={{
                    borderColor: contentType === type ? "var(--accent)" : "var(--line)",
                    background:
                      contentType === type
                        ? "oklch(0.32 0.05 55 / 0.55)"
                        : "rgba(255,255,255,.03)",
                  }}
                >
                  {type === "album" ? "Album" : "Vidéo"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <span className="label-caps">Médias</span>
          <label
            htmlFor="files"
            className="mt-2 flex cursor-pointer items-center justify-center rounded-md border border-dashed border-line px-4 py-7 text-center text-fg-muted hover:border-accent"
          >
            {selectedFiles.length
              ? `${selectedFiles.length} fichier(s) sélectionné(s)`
              : "Déposez des photos, ou une vidéo"}
          </label>
          <input
            id="files"
            name="files"
            type="file"
            accept="image/*,video/*"
            multiple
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
                <input
                  name={`caption_${i}`}
                  placeholder="Légende de cette photo"
                  className={FIELD}
                />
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

        <div className="mt-auto flex justify-end pt-[3vh]">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-accent px-6 py-3 text-base font-medium text-accent-foreground disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Enregistrer le souvenir"}
          </button>
        </div>
      </div>

      <aside className="w-[22vw] min-w-[240px] overflow-y-auto border-l border-line-soft px-6 pb-[3vh] pt-[2vh]">
        <p className="label-caps">Choisir un auteur</p>

        <div className="mt-4 space-y-3">
          {authors?.map((author) => (
            <button
              key={author.id}
              type="button"
              aria-pressed={authorId === author.id}
              onClick={() => setAuthorId(author.id === authorId ? "" : author.id)}
              className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors"
              style={{
                borderColor: authorId === author.id ? "var(--accent)" : "var(--line)",
                background:
                  authorId === author.id
                    ? "oklch(0.32 0.05 55 / 0.55)"
                    : "rgba(255,255,255,.03)",
              }}
            >
              {author.profile_picture_url ? (
                <img
                  src={author.profile_picture_url}
                  alt=""
                  className="h-11 w-11 flex-none rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-white/10"
                >
                  {author.name.charAt(0)}
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate font-medium">{author.name}</span>
                {author.relationship && (
                  <span className="block truncate text-sm text-fg-muted">
                    {author.relationship}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </aside>
    </form>
  );
}
