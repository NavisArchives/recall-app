import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { Channel } from "@/types";

export function Admin() {
  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  return (
    <div className="h-full overflow-y-auto px-[4vw] pb-10">
      <h1 className="mb-6 text-3xl font-bold">Administration</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link to="/admin/create-author">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle>Ajouter un auteur</CardTitle>
              <CardDescription>Créer un nouveau membre de la famille ou ami.</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link to="/admin/create-entry">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle>Créer un canal</CardTitle>
              <CardDescription>Ajouter un nouvel album ou une nouvelle vidéo.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>

      <h2 className="mb-3 mt-10 text-xl font-semibold">Canaux existants</h2>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-4 py-2">Numéro</th>
              <th className="px-4 py-2">Titre</th>
              <th className="px-4 py-2">Type</th>
            </tr>
          </thead>
          <tbody>
            {channels?.map((channel) => (
              <tr key={channel.id} className="border-t">
                <td className="px-4 py-2 tabular-nums">
                  {String(channel.number).padStart(2, "0")}
                </td>
                <td className="px-4 py-2">{channel.title}</td>
                <td className="px-4 py-2">{channel.content_type === "album" ? "Album" : "Vidéo"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
