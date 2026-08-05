import { useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { StepIndicator } from "@/components/admin/StepIndicator";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import type { Author, Channel, ChannelContentType } from "@/types";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.03] px-3 py-2.5 text-base text-fg placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Reserved by the display for its own pages. */
const RESERVED = new Set([0, 10, 11, 98, 99]);

const STEPS = ["Le canal", "Les souvenirs", "Le partage"];

const PRIVACY = [
  { value: 1, icon: "🔒", label: "Privé", hint: "Christine et les administrateurs" },
  { value: 2, icon: "👥", label: "Choisis", hint: "Plus les co-auteurs sélectionnés" },
  { value: 3, icon: "🌐", label: "Tous", hint: "Tous les profils" },
] as const;

interface FileEntry {
  file: File;
  caption: string;
  takenOn: string;
}

/** Amber when chosen, quiet otherwise — used by every toggle on this page. */
function selectionStyle(selected: boolean) {
  return {
    borderColor: selected ? "var(--accent)" : "var(--line)",
    background: selected ? "oklch(0.32 0.05 55 / 0.55)" : "rgba(255,255,255,.03)",
  };
}

export function AdminUpload() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [number, setNumber] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [contentType, setContentType] = useState<ChannelContentType>("album");
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<1 | 2 | 3>(3);
  const [authorId, setAuthorId] = useState("");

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

  // Only free numbers: taken ones and the display's own are excluded, so a
  // collision cannot be chosen in the first place.
  const availableNumbers = useMemo(() => {
    const taken = new Set((channels ?? []).map((c) => c.number));
    return Array.from({ length: 99 }, (_, i) => i + 1).filter(
      (n) => !RESERVED.has(n) && !taken.has(n)
    );
  }, [channels]);

  const coAuthors = (people ?? []).filter((p) => p.role !== "user");

  function addFiles(files: FileList | null) {
    const incoming = Array.from(files ?? []).map((file) => ({
      file,
      caption: "",
      takenOn: "",
    }));
    // A video channel holds one file; an album accumulates.
    setEntries((prev) => (contentType === "video" ? incoming.slice(0, 1) : [...prev, ...incoming]));
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  function updateEntry(index: number, patch: Partial<FileEntry>) {
    setEntries((prev) => prev.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  }

  const stepValid = [
    number !== "" && title.trim() !== "",
    entries.length > 0,
    true,
  ];

  function goNext() {
    if (!stepValid[step]) return;
    const next = Math.min(step + 1, STEPS.length - 1);
    setStep(next);
    setFurthest((f) => Math.max(f, next));
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);

    try {
      const channel = await api.post<Channel>("/channels", {
        number: Number(number),
        title,
        description: description || null,
        content_type: contentType,
        date: date || null,
        // A co_author always writes under their own name.
        author_id: isAdmin ? authorId || null : (profile?.id ?? null),
        privacy_level: privacy,
      });

      if (entries.length > 0) {
        const form = new FormData();
        form.set("channel_id", channel.id);
        // captions/taken_on are appended per file, index-aligned with files.
        entries.forEach((entry) => {
          form.append("files", entry.file);
          form.append("captions", entry.caption);
          form.append("taken_on", entry.takenOn);
        });

        try {
          await api.post("/media-files", form);
        } catch (uploadErr) {
          // Roll the channel back so a failed upload doesn't strand an empty
          // channel occupying its number.
          await api.delete(`/channels/${channel.id}`).catch(() => {});
          throw uploadErr;
        }
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      // Send them back to the step most likely at fault.
      setStep(0);
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return <SuccessScreen title={isAdmin ? "Canal créé" : "Souvenir enregistré"} />;
  }

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col px-6 pt-[2vh]">
      <h1 className="t-title uppercase">
        {isAdmin ? "Créer un canal" : "Ajouter un souvenir"}
      </h1>

      <div className="mt-[2.5vh]">
        <StepIndicator steps={STEPS} current={step} furthest={furthest} onSelect={setStep} />
      </div>

      <div className="mt-[3vh] min-h-0 flex-1 overflow-y-auto pb-4">
        {/* ------------------------------------------------ 1. the channel */}
        {step === 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-caps" htmlFor="number">
                Canal *
              </label>
              <select
                id="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className={`${FIELD} mt-2`}
              >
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
                Titre *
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
                    onClick={() => {
                      setContentType(type);
                      setEntries([]);
                    }}
                    className="rounded-md border px-3 py-2.5 transition-colors"
                    style={selectionStyle(contentType === type)}
                  >
                    {type === "album" ? "Album" : "Vidéo"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------ 2. the media */}
        {step === 1 && (
          <div className="space-y-5">
            <label
              htmlFor="files"
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed px-4 py-12 text-center text-fg-muted transition-colors"
              style={{
                borderColor: dragging ? "var(--accent)" : "var(--line)",
                background: dragging ? "oklch(0.32 0.05 55 / 0.35)" : "transparent",
              }}
            >
              {contentType === "album"
                ? "Déposez vos photos ici, ou cliquez pour les choisir"
                : "Déposez la vidéo ici, ou cliquez pour la choisir"}
            </label>
            <input
              id="files"
              type="file"
              accept={contentType === "album" ? "image/*" : "video/*"}
              multiple={contentType === "album"}
              onChange={(e: ChangeEvent<HTMLInputElement>) => addFiles(e.target.files)}
              className="sr-only"
            />

            {entries.length === 0 ? (
              <p className="text-sm text-fg-faint">
                Ajoutez au moins un fichier pour continuer.
              </p>
            ) : (
              <div className="space-y-3">
                <p className="label-caps">
                  {entries.length} fichier(s) · légende et date facultatives
                </p>

                {entries.map((entry, i) => (
                  <div
                    key={`${entry.file.name}-${i}`}
                    className="rounded-lg border border-line-soft p-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="min-w-0 flex-1 truncate text-sm">{entry.file.name}</span>
                      <button
                        type="button"
                        aria-label={`Retirer ${entry.file.name}`}
                        onClick={() => setEntries((prev) => prev.filter((_, j) => j !== i))}
                        className="flex-none text-fg-faint hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 grid gap-2 sm:grid-cols-[2fr_1fr]">
                      <input
                        value={entry.caption}
                        onChange={(e) => updateEntry(i, { caption: e.target.value })}
                        placeholder="Légende de cette photo"
                        className={FIELD}
                      />
                      <input
                        type="date"
                        value={entry.takenOn}
                        aria-label={`Date de ${entry.file.name}`}
                        onChange={(e) => updateEntry(i, { takenOn: e.target.value })}
                        className={FIELD}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ 3. sharing */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="label-caps" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Que doit retenir Christine de ce souvenir ?"
                className={`${FIELD} mt-2`}
              />
            </div>

            <div>
              <span className="label-caps">Qui peut voir ce souvenir</span>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {PRIVACY.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={privacy === option.value}
                    onClick={() => setPrivacy(option.value)}
                    className="rounded-md border px-3 py-3 text-left transition-colors"
                    style={selectionStyle(privacy === option.value)}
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
              <div>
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

            <dl className="rounded-xl border border-line-soft p-4 text-sm">
              {[
                ["Canal", number ? String(number).padStart(2, "0") : "—"],
                ["Titre", title || "—"],
                ["Type", contentType === "album" ? "Album" : "Vidéo"],
                ["Fichiers", String(entries.length)],
                ["Auteur", isAdmin ? (coAuthors.find((p) => p.id === authorId)?.name ?? "Aucun") : (profile?.name ?? "—")],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between border-b border-line-soft py-1.5 last:border-0">
                  <dt className="text-fg-faint">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 text-destructive">
            {error}
          </p>
        )}
      </div>

      {/* ------------------------------------------------ navigation */}
      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-line-soft py-4">
        <button
          type="button"
          onClick={() => (step === 0 ? navigate("/admin") : setStep(step - 1))}
          className="rounded-md border border-line px-5 py-3"
        >
          {step === 0 ? "Annuler" : "← Précédent"}
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            disabled={!stepValid[step]}
            className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground disabled:opacity-40"
          >
            Suivant →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Enregistrer le souvenir"}
          </button>
        )}
      </div>
    </div>
  );
}
