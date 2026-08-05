import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { X, GripVertical } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import type { Author, ChannelWithMedia, MediaFile } from "@/types";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.03] px-3 py-2.5 text-base text-fg placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const TITLE_MAX = 80;
const DESCRIPTION_MAX = 500;
const IMAGE_MAX_BYTES = 20 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const PRIVACY = [
  { value: 1, icon: "🔒", label: "Privé", hint: "Christine et les administrateurs" },
  { value: 2, icon: "👥", label: "Choisis", hint: "Plus les co-auteurs sélectionnés" },
  { value: 3, icon: "🌐", label: "Tous", hint: "Tous les profils" },
] as const;

function selectionStyle(selected: boolean) {
  return {
    borderColor: selected ? "var(--accent)" : "var(--line)",
    background: selected ? "oklch(0.32 0.05 55 / 0.55)" : "rgba(255,255,255,.03)",
  };
}

interface PendingFile {
  file: File;
  preview: string;
  error: string | null;
}

/** Client-side gate matching the server's rules, so mistakes fail instantly. */
function validateNewFile(file: File, isVideoChannel: boolean): string | null {
  if (isVideoChannel) {
    if (!file.type.startsWith("video/")) {
      return `${file.name} n'est pas une vidéo.`;
    }
    return null;
  }
  if (!IMAGE_TYPES.includes(file.type)) {
    return `${file.name} n'est pas un format accepté (JPG, PNG ou WEBP).`;
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return `${file.name} est trop lourde (${(file.size / 1024 / 1024).toFixed(0)} Mo — maximum 20 Mo).`;
  }
  return null;
}

export function EditChannel() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  // Editable fields
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<1 | 2 | 3>(3);
  const [grantedIds, setGrantedIds] = useState<string[]>([]);

  // Media state
  const [mediaOrder, setMediaOrder] = useState<MediaFile[]>([]);
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [removing, setRemoving] = useState<MediaFile | null>(null);
  const dragIndex = useRef<number | null>(null);

  // Flow state
  const [confirmAll, setConfirmAll] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ title?: string; date?: string }>({});

  const baseline = useRef<string>("");
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    setStatus({ hint: "MODIFIER" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channel, isLoading, error: loadError } = useQuery({
    queryKey: ["channel-detail", id],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/detail/${id}`),
    enabled: !!id,
    retry: false,
  });

  const { data: people } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
    enabled: isAdmin,
  });

  const { data: initialGrants } = useQuery({
    queryKey: ["channel-access", id],
    queryFn: () => api.get<string[]>(`/channels/${id}/access`),
    enabled: isAdmin && !!id,
  });

  // The server said this channel belongs to someone else: say so and leave.
  const forbidden = loadError instanceof Error && /appartient/.test(loadError.message);
  useEffect(() => {
    if (!forbidden) return;
    const t = setTimeout(() => navigate("/admin", { replace: true }), 2500);
    return () => clearTimeout(t);
  }, [forbidden, navigate]);

  // Seed the form once, and remember what "unchanged" looks like.
  useEffect(() => {
    if (!channel) return;
    setTitle(channel.title);
    setDate(channel.date ?? "");
    setDescription(channel.description ?? "");
    setPrivacy((channel.privacy_level ?? 3) as 1 | 2 | 3);
    setMediaOrder(channel.media);
    baseline.current = JSON.stringify({
      title: channel.title,
      date: channel.date ?? "",
      description: channel.description ?? "",
      privacy: channel.privacy_level ?? 3,
      order: channel.media.map((m) => m.id),
      grants: [] as string[],
    });
  }, [channel]);

  useEffect(() => {
    if (initialGrants) {
      setGrantedIds(initialGrants);
      const parsed = JSON.parse(baseline.current || "{}");
      parsed.grants = [...initialGrants].sort();
      baseline.current = JSON.stringify(parsed);
    }
  }, [initialGrants]);

  const dirty = useMemo(() => {
    if (!channel || !baseline.current) return false;
    if (pending.length > 0) return true;
    return (
      baseline.current !==
      JSON.stringify({
        title,
        date,
        description,
        privacy,
        order: mediaOrder.map((m) => m.id),
        grants: [...grantedIds].sort(),
      })
    );
  }, [channel, title, date, description, privacy, mediaOrder, grantedIds, pending]);

  // Leaving with unsaved work should never be silent — unless it was saved.
  useEffect(() => {
    if (!dirty || success) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, success]);

  const isVideoChannel = channel?.content_type === "video";

  function addFiles(list: FileList | null) {
    const incoming = Array.from(list ?? []).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      error: validateNewFile(file, !!isVideoChannel),
    }));
    setPending((prev) => [...prev, ...incoming]);
  }

  async function removeExisting(item: MediaFile) {
    setError(null);
    try {
      await api.delete(`/media-files/${item.id}`);
      setMediaOrder((prev) => {
        const next = prev.filter((m) => m.id !== item.id);
        // The order baseline must forget the removed photo too, or the page
        // would count the removal as an unsaved reorder.
        const parsed = JSON.parse(baseline.current || "{}");
        parsed.order = (parsed.order as string[]).filter((x) => x !== item.id);
        baseline.current = JSON.stringify(parsed);
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ["channels"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cette photo n'a pas pu être retirée.");
    } finally {
      setRemoving(null);
    }
  }

  function handleDragStart(index: number) {
    dragIndex.current = index;
  }

  function handleDragOver(event: React.DragEvent, index: number) {
    event.preventDefault();
    const from = dragIndex.current;
    if (from === null || from === index) return;
    setMediaOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(index, 0, moved);
      return next;
    });
    dragIndex.current = index;
  }

  function validate(): boolean {
    const errors: { title?: string; date?: string } = {};
    if (!title.trim()) errors.title = "Le titre est obligatoire.";
    if (!date) errors.date = "La date est obligatoire.";
    else if (date > today) errors.date = "La date ne peut pas être dans le futur.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSave() {
    if (!channel) return;
    if (!validate()) {
      setError("Corrigez les erreurs ci-dessus avant d'enregistrer.");
      return;
    }
    if (pending.some((p) => p.error)) {
      setError("Retirez les fichiers refusés avant d'enregistrer.");
      return;
    }

    setSaving(true);
    setError(null);

    // Metadata first; media afterwards — so a failed upload never loses the
    // text changes, and the error can say exactly which half went wrong.
    try {
      await api.patch(`/channels/${id}`, {
        title,
        date,
        description: description || null,
        ...(isAdmin ? { privacy_level: privacy } : {}),
      });

      if (mediaOrder.length > 1) {
        await api.patch(`/media-files/reorder`, {
          channel_id: channel.id,
          ordered_ids: mediaOrder.map((m) => m.id),
        });
      }

      if (isAdmin && privacy === 2) {
        await api.put(`/channels/${id}/access`, { person_ids: grantedIds });
      }
    } catch (err) {
      setSaving(false);
      setError(
        err instanceof Error ? err.message : "Les modifications n'ont pas pu être enregistrées."
      );
      return;
    }

    if (pending.length > 0) {
      try {
        const form = new FormData();
        form.set("channel_id", channel.id);
        pending.forEach((p) => {
          form.append("files", p.file);
          form.append("captions", "");
          form.append("taken_on", "");
        });
        await api.post("/media-files", form);
        pending.forEach((p) => URL.revokeObjectURL(p.preview));
        setPending([]);
      } catch (err) {
        setSaving(false);
        setError(
          `Vos modifications sont enregistrées, mais les nouvelles photos n'ont pas pu être ajoutées${
            err instanceof Error ? ` : ${err.message}` : "."
          }`
        );
        return;
      }
    }

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["channels"] }),
      queryClient.invalidateQueries({ queryKey: ["channel-detail", id] }),
      queryClient.invalidateQueries({ queryKey: ["channel-access", id] }),
    ]);

    setSaving(false);
    setSuccess("Canal mis à jour");
  }

  async function handleArchive() {
    setArchiving(true);
    setError(null);
    try {
      await api.delete(`/channels/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["channels"] });
      setSuccess("Canal archivé");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setArchiving(false);
    }
  }

  const requestPrivacy = useCallback(
    (value: 1 | 2 | 3) => {
      // Widening to everyone deserves a pause; narrowing does not.
      if (value === 3 && privacy !== 3) setConfirmAll(true);
      else setPrivacy(value);
    },
    [privacy]
  );

  if (success) {
    return <SuccessScreen title={success} />;
  }

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (forbidden) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-[4vw] text-center">
        <p className="t-title">Ce canal n'est pas à vous</p>
        <p className="t-body text-fg-muted">
          Vous ne pouvez modifier que les canaux que vous avez créés. Retour au tableau de bord…
        </p>
      </div>
    );
  }

  if (loadError || !channel) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <p className="t-title">Canal introuvable</p>
        <button onClick={() => navigate("/admin")} className="rounded-md border border-line px-5 py-3">
          Retour
        </button>
      </div>
    );
  }

  const coAuthors = (people ?? []).filter((p) => p.role !== "user");

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pt-[2vh]">
      {/* ---------- locked identity + archive, one line ---------- */}
      <div className="flex flex-none flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-baseline gap-2">
            <span className="label-caps">Canal</span>
            <span className="t-channel-small italic opacity-60">
              {String(channel.number).padStart(2, "0")}
            </span>
          </span>

          <span className="rounded-full border border-line px-3 py-1 text-sm opacity-60">
            {isVideoChannel ? "vidéo" : "album"}
          </span>

          {channel.author && (
            <span className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 opacity-60">
              {channel.author.profile_picture_url ? (
                <img
                  src={channel.author.profile_picture_url}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs">
                  {channel.author.name.charAt(0)}
                </span>
              )}
              <span className="text-sm">{channel.author.name}</span>
            </span>
          )}

          <span className="text-sm text-fg-faint">
            Numéro, type et auteur ne peuvent pas être modifiés.
          </span>
        </div>

        {isAdmin &&
          (confirmArchive ? (
            <span className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleArchive}
                disabled={archiving}
                className="rounded-md border border-destructive px-4 py-2 text-destructive disabled:opacity-50"
              >
                {archiving ? "Archivage…" : "Confirmer l'archivage"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmArchive(false)}
                className="rounded-md px-3 py-2 text-fg-muted"
              >
                Annuler
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmArchive(true)}
              className="rounded-md border border-line px-4 py-2 text-fg-muted hover:border-destructive hover:text-destructive"
            >
              Archiver
            </button>
          ))}
      </div>

      {/* ---------- two columns: fields left, media right ---------- */}
      <div className="mt-[3vh] grid min-h-0 flex-1 gap-[3vw] lg:grid-cols-2">
        <div className="min-h-0 space-y-5 overflow-y-auto pb-4 pr-1">
          <div>
            <div className="flex items-baseline justify-between">
              <label className="label-caps" htmlFor="title">
                Titre *
              </label>
              <span className="text-xs text-fg-faint">
                {title.length}/{TITLE_MAX}
              </span>
            </div>
            <input
              id="title"
              value={title}
              maxLength={TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
              className={`${FIELD} mt-2`}
              style={fieldErrors.title ? { borderColor: "var(--destructive)" } : undefined}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-sm text-destructive">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <label className="label-caps" htmlFor="date">
              Date *
            </label>
            <input
              id="date"
              type="date"
              value={date}
              max={today}
              onChange={(e) => setDate(e.target.value)}
              className={`${FIELD} mt-2`}
              style={fieldErrors.date ? { borderColor: "var(--destructive)" } : undefined}
            />
            {fieldErrors.date && (
              <p className="mt-1 text-sm text-destructive">{fieldErrors.date}</p>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label className="label-caps" htmlFor="description">
                Description
              </label>
              <span className="text-xs text-fg-faint">
                {description.length}/{DESCRIPTION_MAX}
              </span>
            </div>
            <textarea
              id="description"
              rows={4}
              value={description}
              maxLength={DESCRIPTION_MAX}
              onChange={(e) => setDescription(e.target.value)}
              className={`${FIELD} mt-2`}
            />
          </div>

          {isAdmin && (
            <div>
              <span className="label-caps">Qui peut voir ce souvenir</span>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {PRIVACY.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={privacy === option.value}
                    onClick={() => requestPrivacy(option.value)}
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

              {privacy === 2 && (
                <div className="mt-3 space-y-2 rounded-md border border-line p-4">
                  <p className="label-caps">Co-auteurs autorisés</p>
                  {coAuthors.map((person) => {
                    const checked = grantedIds.includes(person.id);
                    return (
                      <label key={person.id} className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setGrantedIds((prev) =>
                              checked ? prev.filter((x) => x !== person.id) : [...prev, person.id]
                            );
                          }}
                        />
                        <span>{person.name}</span>
                        {person.relationship && (
                          <span className="text-sm text-fg-faint">{person.relationship}</span>
                        )}
                      </label>
                    );
                  })}
                  {coAuthors.length > 0 && grantedIds.length === 0 && (
                    <p className="text-sm text-fg-faint">
                      Personne n'est sélectionné : seuls Christine et les administrateurs verront
                      ce canal.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ---------- media column ---------- */}
        <div className="min-h-0 overflow-y-auto pb-4 pr-1">
          <p className="label-caps">
            {isVideoChannel ? "Vidéos" : "Photos"} — {mediaOrder.length}
          </p>
          <p className="mt-1 text-sm text-fg-faint">
            Glissez pour changer l'ordre. Un média retiré part dans « Récemment supprimés ».
          </p>

          {mediaOrder.length === 0 && (
            <p className="mt-3 text-sm text-destructive">
              Ce canal n'a plus aucun contenu. Ajoutez au moins une photo pour qu'il reste utile.
            </p>
          )}

          <div className="mt-4 grid grid-cols-3 gap-3 xl:grid-cols-4">
            {mediaOrder.map((item, i) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => handleDragStart(i)}
                onDragOver={(e) => handleDragOver(e, i)}
                onDragEnd={() => {
                  dragIndex.current = null;
                }}
                className="group relative aspect-square overflow-hidden rounded-lg border border-line-soft"
              >
                {item.file_type === "video" ? (
                  <video src={item.url ?? undefined} className="h-full w-full object-cover" muted />
                ) : (
                  <img src={item.url ?? undefined} alt="" className="h-full w-full object-cover" />
                )}

                <span className="absolute left-1 top-1 rounded bg-black/60 p-0.5 text-white/70">
                  <GripVertical className="h-4 w-4" aria-hidden />
                </span>

                <button
                  type="button"
                  aria-label="Retirer ce média"
                  onClick={() => setRemoving(item)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white/80 hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <label
            htmlFor="more-files"
            className="mt-4 flex cursor-pointer items-center justify-center rounded-md border border-dashed border-line px-4 py-6 text-center text-fg-muted hover:border-accent"
          >
            {isVideoChannel ? "Ajouter une autre vidéo" : "Ajouter des photos à ce canal"}
          </label>
          <input
            id="more-files"
            type="file"
            accept={isVideoChannel ? "video/*" : "image/jpeg,image/png,image/webp"}
            multiple={!isVideoChannel}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
            className="sr-only"
          />

          {pending.length > 0 && (
            <div className="mt-3 space-y-2">
              {pending.map((p, i) => (
                <div
                  key={`${p.file.name}-${i}`}
                  className="flex items-center gap-3 rounded-md border p-2"
                  style={{ borderColor: p.error ? "var(--destructive)" : "var(--line-soft)" }}
                >
                  {!isVideoChannel && (
                    <img src={p.preview} alt="" className="h-12 w-12 rounded object-cover" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{p.file.name}</span>
                    {p.error ? (
                      <span className="block text-sm text-destructive">{p.error}</span>
                    ) : (
                      <span className="block text-xs text-fg-faint">
                        Sera ajoutée à l'enregistrement
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={`Retirer ${p.file.name}`}
                    onClick={() => {
                      URL.revokeObjectURL(p.preview);
                      setPending((prev) => prev.filter((_, j) => j !== i));
                    }}
                    className="flex-none text-fg-faint hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ---------- bottom bar ---------- */}
      <div className="flex flex-none flex-wrap items-center justify-between gap-3 border-t border-line-soft py-4">
        <p role="alert" className="min-w-0 text-sm text-destructive">
          {error}
        </p>

        <span className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => (dirty ? setConfirmDiscard(true) : navigate("/admin"))}
            className="rounded-md px-4 py-3 text-fg-muted hover:text-fg"
          >
            {dirty ? "Abandonner les modifications" : "Retour"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !dirty}
            className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground disabled:opacity-40"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </span>
      </div>

      {/* ---------- dialogs ---------- */}
      {removing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6">
          <div className="w-full max-w-md rounded-xl border border-line bg-[#131110] p-6">
            <p className="text-lg">
              Retirer {removing.file_type === "video" ? "cette vidéo" : "cette photo"} du canal ?
            </p>
            <p className="mt-2 text-sm text-fg-muted">
              Elle sera placée dans « Récemment supprimés » et pourra être restaurée.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRemoving(null)}
                className="rounded-md border border-line px-4 py-2.5"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => void removeExisting(removing)}
                className="rounded-md border border-destructive px-4 py-2.5 text-destructive"
              >
                Retirer
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmAll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6">
          <div className="w-full max-w-md rounded-xl border border-line bg-[#131110] p-6">
            <p className="text-lg">Rendre ce canal visible par tous les co-auteurs ?</p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmAll(false)}
                className="rounded-md border border-line px-4 py-2.5"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrivacy(3);
                  setConfirmAll(false);
                }}
                className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-foreground"
              >
                Continuer
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDiscard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6">
          <div className="w-full max-w-md rounded-xl border border-line bg-[#131110] p-6">
            <p className="text-lg">Abandonner toutes les modifications non enregistrées ?</p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="rounded-md border border-line px-4 py-2.5"
              >
                Continuer à modifier
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="rounded-md border border-destructive px-4 py-2.5 text-destructive"
              >
                Abandonner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
