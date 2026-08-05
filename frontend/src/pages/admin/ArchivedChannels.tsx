import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import type { Channel } from "@/types";

type ArchivedChannel = Channel & { archived_at: string };

/**
 * Recently deleted.
 *
 * Nothing here was destroyed — archiving hides a channel from the display and
 * keeps every row and file, so anything on this page can be put back exactly
 * as it was. That matters for photographs nobody can replace, of someone who
 * cannot tell you what has gone missing.
 */
export function ArchivedChannels() {
  const queryClient = useQueryClient();
  const { setStatus } = useDisplay();

  const [restoring, setRestoring] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatus({ hint: "RÉCEMMENT SUPPRIMÉS" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: channels, isLoading, isError } = useQuery({
    queryKey: ["channels-archived"],
    queryFn: () => api.get<ArchivedChannel[]>("/channels/archived/list"),
  });

  async function restore(channel: ArchivedChannel) {
    setRestoring(channel.id);
    setError(null);
    try {
      await api.post(`/channels/${channel.id}/restore`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["channels-archived"] }),
        queryClient.invalidateQueries({ queryKey: ["channels"] }),
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setRestoring(null);
    }
  }

  return (
    <div className="h-full overflow-y-auto px-[4vw] pb-[4vh] pt-[2vh]">
      <h1 className="t-title uppercase">Récemment supprimés</h1>
      <p className="mt-3 max-w-prose text-fg-muted">
        Ces canaux n'apparaissent plus sur l'écran de Christine, mais rien n'a été effacé.
        Vous pouvez les remettre à tout moment.
      </p>

      {isLoading && <p className="mt-8 text-fg-muted">Chargement…</p>}

      {isError && (
        <p role="alert" className="mt-8 text-destructive">
          Impossible de charger les archives.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      )}

      {channels && channels.length === 0 && (
        <div className="mt-10 rounded-xl border border-line-soft p-8 text-center">
          <p className="text-lg">Rien n'a été supprimé.</p>
          <Link to="/admin" className="mt-3 inline-block text-accent hover:underline">
            Retour au tableau de bord
          </Link>
        </div>
      )}

      {channels && channels.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-xl border border-line-soft">
          <table className="w-full text-left">
            <thead>
              <tr className="label-caps border-b border-line-soft">
                <th className="px-4 py-3 font-normal">N°</th>
                <th className="px-4 py-3 font-normal">Titre</th>
                <th className="px-4 py-3 font-normal">Type</th>
                <th className="px-4 py-3 font-normal">Supprimé le</th>
                <th className="px-4 py-3 text-right font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((channel) => (
                <tr key={channel.id} className="border-b border-line-soft last:border-0">
                  <td className="px-4 py-3 tabular-nums">
                    {String(channel.number).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3">{channel.title}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-line px-3 py-1 text-sm">
                      {channel.content_type === "album" ? "album" : "vidéo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    {new Date(channel.archived_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => restore(channel)}
                      disabled={restoring === channel.id}
                      className="text-accent hover:underline disabled:opacity-50"
                    >
                      {restoring === channel.id ? "Restauration…" : "Restaurer"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 text-sm text-fg-faint">
        Un numéro libéré par un archivage peut être réutilisé. Si ce numéro a été repris, la
        restauration vous le dira.
      </p>
    </div>
  );
}
