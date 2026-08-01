import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import type { Author, Channel, ChannelContentType } from "@/types";

export function AdminUpload() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Names of the chosen files, so a caption/date pair can be shown per photo.
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFiles(Array.from(event.target.files ?? []).map((f) => f.name));
  }

  const { data: authors } = useQuery({
    queryKey: ["authors"],
    queryFn: () => api.get<Author[]>("/authors"),
  });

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
        content_type: formData.get("content_type") as ChannelContentType,
        date: formData.get("date") || null,
        author_id: formData.get("author_id") || null,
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
    <div className="mx-auto h-full max-w-xl overflow-y-auto px-6 pb-10">
      <h1 className="mb-6 text-3xl font-bold">Créer un canal</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="space-y-2">
          <Label htmlFor="number">Numéro (1-99) *</Label>
          <Input id="number" name="number" type="number" min={1} max={99} required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Titre *</Label>
          <Input id="title" name="title" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="content_type">Type *</Label>
          <select
            id="content_type"
            name="content_type"
            required
            defaultValue="album"
            className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="album">Album (photos)</option>
            <option value="video">Vidéo</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" name="date" type="date" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="author_id">Auteur</Label>
          <select
            id="author_id"
            name="author_id"
            className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Aucun</option>
            {authors?.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            name="description"
            rows={3}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="files">Photos / vidéos</Label>
          <Input
            id="files"
            name="files"
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFilesChange}
          />
        </div>

        {selectedFiles.length > 0 && (
          <fieldset className="space-y-3 rounded-md border border-input p-4">
            <legend className="px-1 text-sm text-muted-foreground">
              Détail par photo (facultatif)
            </legend>
            {selectedFiles.map((name, i) => (
              <div key={`${name}-${i}`} className="space-y-2">
                <p className="truncate text-sm font-medium">{name}</p>
                <Input name={`caption_${i}`} placeholder="Légende de cette photo" />
                <Input name={`taken_on_${i}`} type="date" aria-label={`Date de ${name}`} />
              </div>
            ))}
          </fieldset>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button type="submit" disabled={submitting}>
          {submitting ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </form>
    </div>
  );
}
