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
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (error || !channel) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
        <p className="t-title">Canal introuvable</p>
        <p className="t-body">Ce numéro ne correspond à aucun souvenir.</p>
        <Link to="/overview" className="t-hint underline">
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
    <div className="flex h-full min-h-0 items-center gap-[4vw] px-[4vw] pb-[3vh]">
      <div className="w-[32.5%] flex-none">
        <p className="t-eyebrow">
          {kind}
          {channel.author ? ` · ajouté par ${channel.author.name}` : ""}
        </p>

        <h1 className="t-title mt-[2vh] uppercase">{channel.title}</h1>

        {formattedDate && <p className="t-subtitle mt-[2.2vh] capitalize">{formattedDate}</p>}

        {channel.description && <p className="t-body mt-[3.5vh]">{channel.description}</p>}

        {channel.author && (
          <div className="mt-[4.2vh] flex items-center gap-[1.2vw]">
            {channel.author.profile_picture_url ? (
              <img
                src={channel.author.profile_picture_url}
                alt={`Photo de ${channel.author.name}`}
                className="h-[8vh] max-h-[72px] w-[8vh] max-w-[72px] flex-none rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden
                className="flex h-[8vh] max-h-[72px] w-[8vh] max-w-[72px] flex-none items-center justify-center rounded-full bg-white/10"
              >
                {channel.author.name.charAt(0)}
              </div>
            )}
            <div>
              <p className="t-person-name">{channel.author.name}</p>
              {channel.author.relationship && (
                <p className="t-person-role mt-1">{channel.author.relationship}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="h-full min-h-0 min-w-0 flex-1 py-[3vh]">
        <ImageGallery media={channel.media} />
      </div>
    </div>
  );
}
