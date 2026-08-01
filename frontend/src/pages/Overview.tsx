import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Channel } from "@/types";

export function Overview() {
  const {
    data: channels,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  return (
    <div className="h-full overflow-y-auto px-[4vw] pb-10">
      <h1 className="mb-6 text-3xl font-bold">Aperçu des canaux</h1>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}
      {isError && (
        <p role="alert" className="text-destructive">
          Impossible de charger les canaux pour le moment.
        </p>
      )}
      {channels?.length === 0 && (
        <p className="text-muted-foreground">Aucun canal n'a encore été créé.</p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {channels?.map((channel) => (
          <Link
            key={channel.id}
            to={`/channel/${String(channel.number).padStart(2, "0")}`}
            className="flex flex-col overflow-hidden rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex aspect-square w-full items-center justify-center bg-muted text-5xl font-bold text-muted-foreground">
              {String(channel.number).padStart(2, "0")}
            </div>
            <div className="p-3">
              <p className="font-semibold">{channel.title}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
