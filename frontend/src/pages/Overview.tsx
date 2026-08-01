import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Channel } from "@/types";

export function Overview() {
  const { data: channels, isLoading } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  return (
    <div className="px-6 pb-8">
      <h1 className="mb-6 text-3xl font-bold">Aperçu des canaux</h1>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {channels?.map((channel) => (
          <Link
            key={channel.id}
            to={`/channel/${String(channel.number).padStart(2, "0")}`}
            className="group flex flex-col overflow-hidden rounded-lg border transition-colors hover:border-primary"
          >
            <div className="aspect-square w-full overflow-hidden bg-muted">
              {channel.thumbnail_url ? (
                <img
                  src={channel.thumbnail_url}
                  alt=""
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-muted-foreground">
                  {String(channel.number).padStart(2, "0")}
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-semibold">{channel.title}</p>
              <p className="text-xs text-muted-foreground">
                Canal {String(channel.number).padStart(2, "0")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
