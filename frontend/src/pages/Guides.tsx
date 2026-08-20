import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import { useRemoteKeys } from "@/hooks/useGlobalKeyboardControls";
import type { Channel } from "@/types";

const path = (channel: Channel) => `/channel/${String(channel.number).padStart(2, "0")}`;

/**
 * What channel 11 opens.
 *
 * `11` has always been the guide number, but it pointed at a parallel `steps`
 * table with one hardcoded routine in it and no way for a family to change it
 * (M92). It now opens the family's own instruction channels — the ones they
 * write, in the archive they own.
 *
 * With one guide there is nothing to choose, so it opens straight into it:
 * asking someone with dementia to pick from a list of one is a question with
 * no purpose. With several it borrows the Overview shelf — arrows along, OK
 * to open — because that is already the language for choosing on this screen.
 */
export function Guides() {
  const navigate = useNavigate();
  const { setBackdrop, setStatus } = useDisplay();
  const [focused, setFocused] = useState(0);
  const wheelCooldown = useRef(false);
  const shelf = useRef<HTMLDivElement>(null);

  const { data: channels, isPending: isLoading, isError } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const guides = (channels ?? []).filter((c) => c.content_type === "instruction");
  const current = guides[focused];

  useEffect(() => {
    if (current?.cover_url) setBackdrop(current.cover_url);
    return () => setBackdrop(null);
  }, [current, setBackdrop]);

  useEffect(() => {
    if (guides.length < 2) return;
    setStatus({ hint: "Arrows to browse · OK to open" });
    return () => setStatus(null);
  }, [guides.length, setStatus]);

  useRemoteKeys({
    onPrev: guides.length > 1 ? () => go(focused - 1) : undefined,
    onNext: guides.length > 1 ? () => go(focused + 1) : undefined,
    onSelect: current ? () => navigate(path(current), { state: { entry: "overview" } }) : undefined,
  });

  function go(target: number) {
    if (!guides.length) return;
    const next = Math.min(Math.max(target, 0), guides.length - 1);
    setFocused(next);
    shelf.current?.children[next]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function handleWheel(event: React.WheelEvent) {
    if (wheelCooldown.current || guides.length < 2) return;
    const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(delta) < 15) return;

    go(focused + (delta > 0 ? 1 : -1));
    wheelCooldown.current = true;
    setTimeout(() => {
      wheelCooldown.current = false;
    }, 300);
  }

  /*
    `isPending`, not `isLoading` (M202, following M191).

    This is one of Christine's own screens. React Query reports
    `isLoading: false` for a query that is pending but not currently
    fetching — parked between retries — and this guard then falls through
    to the empty branch below, which tells her in large type that her
    family has not added anything. Her whole archive, declared absent,
    because a request had not come back yet.

    `isPending` stays true until the query actually resolves, so the empty
    sentence is only ever reached with evidence of success behind it.
  */
  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Loading…</p>;
  }

  if (isError) {
    return (
      <p role="alert" className="flex h-full items-center justify-center text-destructive-soft">
        Your guides could not be loaded.
      </p>
    );
  }

  if (!guides.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
        <p className="t-title">No guides yet.</p>
        <p className="t-body text-fg-muted">Your family will add some soon.</p>
      </div>
    );
  }

  // One guide is not a choice. `replace` so the arrow back out of the guide
  // does not land here and bounce straight in again.
  if (guides.length === 1) {
    return <Navigate to={path(guides[0])} replace state={{ entry: "overview" }} />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[4vh]" onWheel={handleWheel}>
      <div className="flex-none">
        <h1 className="t-title uppercase">Guides</h1>
        <p className="t-body mt-2 text-fg-muted">Type a number, or use the arrows.</p>
      </div>

      <div
        ref={shelf}
        className="thumb-strip mt-[4vh] flex min-h-0 flex-1 items-center gap-[2vw] overflow-x-auto"
      >
        {guides.map((channel, i) => (
          <Link
            key={channel.id}
            to={path(channel)}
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
          </Link>
        ))}
      </div>
    </div>
  );
}
