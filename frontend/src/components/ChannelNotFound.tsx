import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Channel } from "@/types";

const RETURN_AFTER_SECONDS = 20;

/**
 * Landing here must not feel like a failure.
 *
 * Christine reaches this by mistyping a number or picking up an object whose
 * tag has not been set up. Rather than telling her she is wrong, the screen
 * shows what she *can* open, and takes her home on its own if she does
 * nothing — she should never be stranded on a dead end.
 */
export function ChannelNotFound({ number }: { number?: string }) {
  const navigate = useNavigate();
  const [remaining, setRemaining] = useState(RETURN_AFTER_SECONDS);

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  useEffect(() => {
    const tick = setInterval(() => setRemaining((r) => r - 1), 1000);
    const go = setTimeout(() => navigate("/", { replace: true }), RETURN_AFTER_SECONDS * 1000);
    return () => {
      clearInterval(tick);
      clearTimeout(go);
    };
  }, [navigate]);

  const available = (channels ?? []).slice(0, 6);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] px-[4vw] text-center">
      <h1 className="t-title">
        {number
          ? `Il n'y a encore rien sur le canal ${number.padStart(2, "0")}.`
          : "Il n'y a encore rien ici."}
      </h1>

      {available.length > 0 && (
        <>
          <p className="t-body">Voici vos canaux :</p>

          <div className="flex flex-wrap items-start justify-center gap-5">
            {available.map((channel) => (
              <Link
                key={channel.id}
                to={`/channel/${String(channel.number).padStart(2, "0")}`}
                className="group flex w-[16vh] max-w-[150px] flex-col gap-2"
              >
                <span className="aspect-[3/4] overflow-hidden rounded-xl border border-line transition-colors group-hover:border-accent">
                  {channel.cover_url ? (
                    <img src={channel.cover_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-white/[0.04]" />
                  )}
                </span>
                <span className="t-channel-small italic">
                  {String(channel.number).padStart(2, "0")}
                </span>
                <span className="text-sm text-fg-muted">{channel.title}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <p className="hint-mono" aria-live="polite">
        Retour à l'accueil dans {Math.max(remaining, 0)} secondes
      </p>
    </div>
  );
}
