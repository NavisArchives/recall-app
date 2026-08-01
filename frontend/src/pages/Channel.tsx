import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ImageGallery } from "@/components/ImageGallery";
import { api } from "@/lib/api";
import type { ChannelWithMedia } from "@/types";

export function Channel() {
  const { number } = useParams<{ number: string }>();

  const {
    data: channel,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["channel", number],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/${number}`),
    enabled: !!number,
  });

  if (isLoading) {
    return <p className="p-12 text-center text-xl text-fg-muted">Chargement…</p>;
  }

  if (error || !channel) {
    return (
      <div className="flex min-h-content flex-col items-center justify-center gap-5 text-center">
        <p className="text-4xl font-bold">Canal introuvable</p>
        <p className="text-xl text-fg-muted">Ce numéro ne correspond à aucun souvenir.</p>
        <Link to="/overview" className="hint-mono underline">
          00 → voir tous les canaux
        </Link>
      </div>
    );
  }

  const formattedDate = channel.date
    ? new Date(channel.date).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
    : null;

  const kind = channel.content_type === "album" ? "album" : "vidéo";

  return (
    <div className="flex min-h-content flex-col gap-10 px-10 py-8 md:flex-row">
      <div className="flex flex-col md:w-[40%]">
        <p className="text-lg italic text-fg-muted">
          {kind}
          {channel.author ? ` · ajouté par ${channel.author.name}` : ""}
        </p>

        <h1 className="mt-3 text-5xl font-bold uppercase leading-[1.05] tracking-tight">
          {channel.title}
        </h1>

        {formattedDate && (
          <p className="mt-3 text-xl italic capitalize text-fg-muted">{formattedDate}</p>
        )}

        {channel.description && (
          <p className="mt-6 max-w-prose text-xl leading-relaxed text-fg-muted">
            {channel.description}
          </p>
        )}

        {channel.author && (
          <div className="mt-auto flex items-center gap-4 pt-10">
            {channel.author.profile_picture_url ? (
              <img
                src={channel.author.profile_picture_url}
                alt={`Photo de ${channel.author.name}`}
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden
                className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-lg font-medium"
              >
                {channel.author.name.charAt(0)}
              </div>
            )}
            <div>
              <p className="text-lg font-medium">{channel.author.name}</p>
              {channel.author.relationship && (
                <p className="text-fg-muted">{channel.author.relationship}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="min-h-[55vh] flex-1 md:w-[60%]">
        <ImageGallery media={channel.media} />
      </div>
    </div>
  );
}
