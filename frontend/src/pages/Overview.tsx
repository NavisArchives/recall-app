import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import type { Channel } from "@/types";

/**
 * The shelf.
 *
 * Choosing a memory should feel like taking a record off a shelf, so the
 * channels run horizontally at a size worth looking at, one of them focused.
 * The wheel moves along the shelf and the focused cover fills the backdrop,
 * which makes browsing feel like handling something rather than reading a list.
 */
export function Overview() {
  const { setBackdrop, setStatus } = useDisplay();
  const [focused, setFocused] = useState(0);
  const wheelCooldown = useRef(false);
  const shelf = useRef<HTMLDivElement>(null);

  const { data: channels, isLoading, isError } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const items = channels ?? [];
  const current = items[focused];

  useEffect(() => {
    if (current?.cover_url) setBackdrop(current.cover_url);
    return () => setBackdrop(null);
  }, [current, setBackdrop]);

  useEffect(() => {
    if (!items.length) return;
    setStatus({ hint: "Tournez la molette pour parcourir" });
    return () => setStatus(null);
  }, [items.length, setStatus]);

  function go(target: number) {
    if (!items.length) return;
    const next = Math.min(Math.max(target, 0), items.length - 1);
    setFocused(next);
    shelf.current?.children[next]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function handleWheel(event: React.WheelEvent) {
    if (wheelCooldown.current || items.length < 2) return;
    const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(delta) < 15) return;

    go(focused + (delta > 0 ? 1 : -1));
    wheelCooldown.current = true;
    setTimeout(() => {
      wheelCooldown.current = false;
    }, 300);
  }

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (isError) {
    return (
      <p role="alert" className="flex h-full items-center justify-center text-destructive">
        Impossible de charger les canaux.
      </p>
    );
  }

  if (!items.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
        <p className="t-title">Aucun canal pour le moment.</p>
        <p className="t-body text-fg-muted">Vos proches en ajouteront bientôt.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[4vh]" onWheel={handleWheel}>
      <div className="flex-none">
        <h1 className="t-title uppercase">Tous les canaux</h1>
        <p className="t-body mt-2 text-fg-muted">
          Tapez un numéro, ou tournez la molette.
        </p>
      </div>

      <div
        ref={shelf}
        className="thumb-strip mt-[4vh] flex min-h-0 flex-1 items-center gap-[2vw] overflow-x-auto"
      >
        {items.map((channel, i) => (
          <Link
            key={channel.id}
            to={`/channel/${String(channel.number).padStart(2, "0")}`}
            state={{ entry: "overview" }}
            onMouseEnter={() => setFocused(i)}
            className="flex w-[20vh] max-w-[200px] flex-none flex-col gap-3 transition-opacity"
            style={{ opacity: i === focused ? 1 : 0.55 }}
          >
            <span
              className="aspect-[5/7] overflow-hidden rounded-xl border transition-all"
              style={{
                borderColor: i === focused ? "var(--accent)" : "var(--line)",
                boxShadow: i === focused ? "0 18px 50px rgba(0,0,0,.55)" : "none",
              }}
            >
              {channel.cover_url ? (
                <img src={channel.cover_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-white/[0.04]" />
              )}
            </span>

            <span className="t-channel-small italic">
              {String(channel.number).padStart(2, "0")}
            </span>
            <span className="-mt-1 block leading-tight">{channel.title}</span>
            <span className="-mt-1 block text-sm italic text-fg-faint">
              {channel.content_type === "album" ? "album" : "vidéo"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
