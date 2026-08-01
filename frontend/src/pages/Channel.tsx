import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ImageGallery } from "@/components/ImageGallery";
import { api } from "@/lib/api";
import type { ChannelWithMedia } from "@/types";

export function Channel() {
  const { number } = useParams<{ number: string }>();

  const { data: channel, isLoading, error } = useQuery({
    queryKey: ["channel", number],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/${number}`),
    enabled: !!number,
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Chargement…</div>;
  }

  if (error || !channel) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-2xl font-semibold">Canal introuvable</p>
        <Link to="/overview" className="text-primary underline">
          Retour à l'aperçu
        </Link>
      </div>
    );
  }

  const formattedDate = channel.date
    ? new Date(channel.date).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="flex min-h-[calc(100vh-5rem)] flex-col gap-6 px-6 pb-8 md:flex-row">
      <div className="flex flex-col gap-4 md:w-[40%]">
        <h1 className="text-4xl font-bold">{channel.title}</h1>
        {formattedDate && <p className="text-lg text-muted-foreground">{formattedDate}</p>}
        {channel.description && <p className="text-lg leading-relaxed">{channel.description}</p>}

        {channel.author && (
          <div className="mt-4 flex items-center gap-3 rounded-lg border p-4">
            {channel.author.profile_picture_url && (
              <img
                src={channel.author.profile_picture_url}
                alt={`Photo de ${channel.author.name}`}
                className="h-14 w-14 rounded-full object-cover"
              />
            )}
            <div>
              <p className="font-semibold">{channel.author.name}</p>
              {channel.author.relationship && (
                <p className="text-sm text-muted-foreground">{channel.author.relationship}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="min-h-[50vh] flex-1 md:w-[60%]">
        <ImageGallery media={channel.media} />
      </div>
    </div>
  );
}
