import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import { useRemoteKeys } from "@/hooks/useGlobalKeyboardControls";
import type { Author } from "@/types";

/**
 * The people in her life.
 *
 * Faces are the point, so each person is a large round photograph with a name
 * and who they are to her — nothing else. The public list never contains
 * contact details, so there is nothing here to leak.
 */
export function Social() {
  const { setBackdrop, setStatus } = useDisplay();
  const [focused, setFocused] = useState(0);
  const row = useRef<HTMLDivElement>(null);

  const { data: people, isPending: isLoading, isError } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
  });

  /*
    Skip the subject herself — this screen is about the people around her —
    and honour the visibility axis (043).

    Until now the only way to take a face off this screen was to deactivate
    the person, which also took away their sign-in: one control doing two
    unrelated jobs. `show_on_display` is the second axis, and this is the
    line that makes it real rather than a switch that sets a column nobody
    reads.

    `!== false` rather than `=== true`: the column defaults to true and an
    older payload may not carry it at all, and the failure a family would
    never forgive is a face vanishing from her screen because a field was
    undefined. Absent means visible.
  */
  const others = (people ?? []).filter(
    (p) => p.role !== "user" && p.show_on_display !== false
  );
  const current = others[focused];

  // The focused face warms the backdrop, so browsing the row feels like
  // turning towards each person in the room.
  useEffect(() => {
    const face = current?.profile_picture_url ?? others.find((p) => p.profile_picture_url)?.profile_picture_url;
    if (face) setBackdrop(face);
    return () => setBackdrop(null);
  }, [current, others, setBackdrop]);

  useEffect(() => {
    if (others.length < 2) return;
    setStatus({ hint: "Use the arrows to see everyone" });
    return () => setStatus(null);
  }, [others.length, setStatus]);

  // The remote: arrows move along the row, and the row follows — nobody is
  // ever out of reach beyond the edge of the screen.
  function go(target: number) {
    if (!others.length) return;
    const next = Math.min(Math.max(target, 0), others.length - 1);
    setFocused(next);
    row.current?.children[next]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  useRemoteKeys({
    onPrev: others.length > 1 ? () => go(focused - 1) : undefined,
    onNext: others.length > 1 ? () => go(focused + 1) : undefined,
  });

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
        Your family could not be loaded.
      </p>
    );
  }

  if (others.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
        <p className="t-title">Nobody here just yet.</p>
        <p className="t-body text-fg-muted">Your family will appear here.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-[6vh] px-[4vw] pb-[3vh]">
      <h1 className="t-title uppercase">The people in your life</h1>

      <div ref={row} className="thumb-strip flex max-w-full items-start gap-[4vw] overflow-x-auto px-4 py-2">
        {others.map((person, i) => (
          <div key={person.id} className="flex w-[24vh] flex-none flex-col items-center gap-[2vh] text-center">
            {person.profile_picture_url ? (
              <img
                src={person.profile_picture_url}
                alt={`Photo of ${person.name}`}
                className="h-[24vh] w-[24vh] rounded-full border border-line-soft object-cover"
                style={{
                  boxShadow:
                    i === focused && others.length > 1
                      ? "0 18px 50px rgba(0,0,0,.45), 0 0 0 3px var(--accent)"
                      : "0 18px 50px rgba(0,0,0,.45)",
                }}
              />
            ) : (
              <span
                aria-hidden
                className="flex h-[24vh] w-[24vh] items-center justify-center rounded-full border border-dashed border-line bg-white/[0.04] text-4xl font-medium"
                style={
                  i === focused && others.length > 1
                    ? { boxShadow: "0 0 0 3px var(--accent)" }
                    : undefined
                }
              >
                {person.name.charAt(0)}
              </span>
            )}

            <div>
              <p className="t-person-name text-2xl">{person.name}</p>
              {person.relationship && (
                <p className="t-subtitle mt-[0.8vh]">{person.relationship}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
