import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useMissions, usePeople, type Mission } from "@/hooks/useAdminData";
import { MissionCard } from "@/components/admin/MissionCard";

const LABEL = "font-mono text-[11px] tracking-[0.16em]";

/**
 * Work the family has taken on. Every mission here was written by a person
 * — what the archive itself is missing is worked out automatically and
 * lives in the sidebar, where it resolves on its own without anyone
 * having to tick it off.
 */
export function MissionsPage() {
  const queryClient = useQueryClient();
  const location = useLocation();
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const [focusId, setFocusId] = useState<string | null>(
    (location.state as { focusId?: string } | null)?.focusId ?? null
  );
  const { profile, isAdmin } = useAuth();
  const { data: missions, isLoading } = useMissions();
  const { data: people } = usePeople(isAdmin);

  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["missions"] });
    void queryClient.invalidateQueries({ queryKey: ["activity"] });
  };

  const create = useMutation({
    mutationFn: () =>
      api.post("/missions", {
        title: title.trim(),
        detail: detail.trim() || null,
        // Choosing someone means the work has started; leaving it open
        // means it is on offer to whoever picks it up.
        status: assignee ? "in_progress" : "suggested",
        assigned_to: assignee || null,
      }),
    onSuccess: () => {
      setTitle("");
      setDetail("");
      setAssignee("");
      setAdding(false);
      setError(null);
      refresh();
    },
    onError: (err: Error) => setError(err.message),
  });

  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Mission["status"] }) =>
      api.patch(`/missions/${id}`, { status }),
    onSuccess: refresh,
    onError: (err: Error) => setError(err.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/missions/${id}`),
    onSuccess: refresh,
    onError: (err: Error) => setError(err.message),
  });

  // The mission somebody pressed on the overview announces itself, then
  // settles back into the board.
  useEffect(() => {
    if (!focusId || !missions) return;
    const el = cardRefs.current.get(focusId);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    const t = setTimeout(() => setFocusId(null), 2500);
    return () => clearTimeout(t);
  }, [focusId, missions]);

  const rows = missions ?? [];
  const columns: { key: Mission["status"]; title: string; tint: string }[] = [
    { key: "in_progress", title: "IN PROGRESS", tint: "var(--accent)" },
    { key: "suggested", title: "SUGGESTED", tint: "var(--fg-muted)" },
    { key: "completed", title: "DONE", tint: "var(--fg-faint)" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col pt-5">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Missions</h1>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="rounded-full px-5 py-2.5 text-sm font-medium"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          {adding ? "Cancel" : "+ New mission"}
        </button>
      </div>

      <p
        role="alert"
        className="mt-3 h-5 text-sm text-destructive"
        style={{ visibility: error ? "visible" : "hidden" }}
      >
        {error || " "}
      </p>

      {adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) create.mutate();
          }}
          className="mb-6 grid gap-3 rounded-xl p-4 md:grid-cols-[2fr_2fr_1fr_auto]"
          style={{ border: "1px solid rgba(255,255,255,.14)" }}
        >
          <label>
            <span className={`${LABEL} text-fg-muted`}>WHAT NEEDS DOING</span>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Record a message from Marc"
              className="mt-1.5 w-full rounded-md bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent"
              style={{ border: "1px solid var(--input)" }}
            />
          </label>
          <label>
            <span className={`${LABEL} text-fg-muted`}>WHY IT MATTERS</span>
            <input
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Christine returns to voices most often."
              className="mt-1.5 w-full rounded-md bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent"
              style={{ border: "1px solid var(--input)" }}
            />
          </label>
          <label>
            <span className={`${LABEL} text-fg-muted`}>ASSIGN TO</span>
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="mt-1.5 w-full rounded-md bg-[#161311] px-3 py-2.5 outline-none"
              style={{ border: "1px solid var(--input)" }}
            >
              <option value="">Nobody yet</option>
              {(people ?? [])
                .filter((p) => p.role !== "user")
                .map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={!title.trim() || create.isPending}
            className="self-end rounded-md px-6 py-2.5 font-medium disabled:opacity-40"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            {create.isPending ? "Saving…" : "Save"}
          </button>
        </form>
      )}

      {isLoading && <p className="text-fg-muted">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <p className="mt-10 text-center text-fg-muted">
          No missions yet. Create one to guide the family.
        </p>
      )}

      {rows.length > 0 && (
        <div className="grid min-h-0 flex-1 gap-7 pb-6 md:grid-cols-3">
          {columns.map((column) => {
            const items = rows.filter((m) => m.status === column.key);
            return (
              <div key={column.key} className="flex min-h-0 flex-col gap-3">
                <p className={`${LABEL} flex-none`} style={{ color: column.tint }}>
                  {column.title} · {items.length}
                </p>
                <div className="scroll-thin flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-4 pr-1">

                {items.map((mission) => (
                  <div
                    key={mission.id}
                    ref={(el) => {
                      if (el) cardRefs.current.set(mission.id, el);
                      else cardRefs.current.delete(mission.id);
                    }}
                    className="rounded-xl transition-shadow"
                    style={
                      focusId === mission.id
                        ? { boxShadow: "0 0 0 2px var(--accent)" }
                        : undefined
                    }
                  >
                  <MissionCard mission={mission}>
                    <div className="mt-3 flex items-center gap-4 text-[13px]">
                      {mission.status === "suggested" && (
                        <button
                          type="button"
                          onClick={() => update.mutate({ id: mission.id, status: "in_progress" })}
                          style={{ color: "var(--accent)" }}
                          className="hover:underline"
                        >
                          Start
                        </button>
                      )}
                      {mission.status === "in_progress" && (
                        <button
                          type="button"
                          onClick={() => update.mutate({ id: mission.id, status: "completed" })}
                          style={{ color: "var(--accent)" }}
                          className="hover:underline"
                        >
                          Mark done
                        </button>
                      )}
                      {mission.status === "completed" && (
                        <button
                          type="button"
                          onClick={() => update.mutate({ id: mission.id, status: "in_progress" })}
                          className="text-fg-faint hover:text-fg"
                        >
                          Reopen
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => remove.mutate(mission.id)}
                          className="ml-auto hover:underline"
                          style={{ color: "var(--destructive)" }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </MissionCard>
                  </div>
                ))}

                {items.length === 0 && (
                  <p className="text-[13px] text-fg-faint">Nothing here.</p>
                )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!isAdmin && profile && rows.length > 0 && (
        <p className="mt-6 text-[13px] text-fg-faint">
          You can start a mission and mark it done. Only an administrator removes one.
        </p>
      )}
    </div>
  );
}
