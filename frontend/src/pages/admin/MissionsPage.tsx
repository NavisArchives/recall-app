import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useMissions, usePeople, type Mission } from "@/hooks/useAdminData";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { Select } from "@/components/admin/Select";

const LABEL = "font-mono text-[11px] tracking-[0.16em]";
const CHIP = "rounded-full px-3 py-1.5 font-mono text-[11px] leading-none";
const CHIP_STYLE = { background: "rgba(255,255,255,.08)", color: "rgba(255,255,255,.75)" };

const TASK_LABEL: Record<string, (m: Mission) => string> = {
  describe_photos: (m) =>
    `TASK · ${m.task_count ?? "?"} description${m.task_count === 1 ? "" : "s"}`,
  link_nfc: () => "TASK · Link a card",
  add_photos: (m) => `TASK · ${m.task_count ? `${m.task_count} photos` : "Add photos"}`,
  record: () => "TASK · 1 recording",
  custom: () => "TASK",
};

/**
 * Missions, frame 13a: every card points at a channel and a person, and
 * carries a countable task so "done" is objective. Starting one launches
 * mission mode — the page it happens on lights the exact spot.
 */
export function MissionsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAdmin } = useAuth();
  const { data: missions, isLoading } = useMissions();
  const { data: people } = usePeople(isAdmin);
  const { data: channels } = useChannels();

  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const [focusId, setFocusId] = useState<string | null>(
    (location.state as { focusId?: string } | null)?.focusId ?? null
  );
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [assignee, setAssignee] = useState("");
  const [targetChannel, setTargetChannel] = useState("");
  const [error, setError] = useState<string | null>(null);

  // The mission somebody pressed elsewhere announces itself, then settles.
  useEffect(() => {
    if (!focusId || !missions) return;
    const el = cardRefs.current.get(focusId);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    const t = setTimeout(() => setFocusId(null), 2500);
    return () => clearTimeout(t);
  }, [focusId, missions]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["missions"] });
    void queryClient.invalidateQueries({ queryKey: ["activity"] });
  };

  const create = useMutation({
    mutationFn: () => {
      const channel = (channels ?? []).find(
        (c) => `${String(c.number).padStart(2, "0")} · ${c.title}` === targetChannel
      );
      return api.post("/missions", {
        title: title.trim(),
        detail: detail.trim() || null,
        status: assignee ? "in_progress" : "suggested",
        assigned_to: (people ?? []).find((p) => p.name === assignee)?.id ?? null,
        channel_id: channel?.id ?? null,
        task_kind: channel ? "custom" : null,
      });
    },
    onSuccess: () => {
      setTitle("");
      setDetail("");
      setAssignee("");
      setTargetChannel("");
      setAdding(false);
      setError(null);
      refresh();
    },
    onError: (err: Error) => setError(err.message),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      api.patch(`/missions/${id}`, body),
    onSuccess: refresh,
    onError: (err: Error) => setError(err.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/missions/${id}`),
    onSuccess: refresh,
    onError: (err: Error) => setError(err.message),
  });

  /** Starting takes you to the exact place the mission happens. */
  function launch(mission: Mission) {
    if (mission.status === "suggested") {
      update.mutate({ id: mission.id, body: { status: "in_progress" } });
    }
    if (mission.task_kind === "link_nfc") {
      navigate("/admin/cards", { state: { missionId: mission.id } });
    } else if (mission.channel_id) {
      navigate(`/admin/edit-channel/${mission.channel_id}`, {
        state: { missionId: mission.id },
      });
    }
    // A mission with no target yet simply starts; the board shows it moving.
  }

  const rows = missions ?? [];
  const columns: { key: Mission["status"]; title: string; tint: string }[] = [
    { key: "in_progress", title: "IN PROGRESS", tint: "var(--accent)" },
    { key: "suggested", title: "SUGGESTED", tint: "var(--fg-muted)" },
    { key: "completed", title: "DONE", tint: "var(--fg-faint)" },
  ];

  const contributors = (people ?? []).filter((p) => p.role !== "user");

  return (
    <div className="flex h-full min-h-0 flex-col pt-5">
      <div className="flex flex-none items-center justify-between gap-4">
        <h1 className="text-[26px] font-bold tracking-[-0.01em]">Missions</h1>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="pressable rounded-full px-[22px] py-[11px] text-sm font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          {adding ? "Cancel" : "+ New mission"}
        </button>
      </div>

      <p
        role="alert"
        className="h-5 flex-none text-sm text-destructive"
        style={{ visibility: error ? "visible" : "hidden" }}
      >
        {error || " "}
      </p>

      {adding && (
        <div
          className="mb-4 grid flex-none gap-3 rounded-xl p-4 md:grid-cols-[2fr_2fr_1fr_1fr_auto]"
          style={{ border: "1px solid rgba(255,255,255,.14)" }}
        >
          <label>
            <span className={`${LABEL} text-fg-muted`}>WHAT NEEDS DOING</span>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Record a message from Marc"
              className="mt-2 h-[50px] w-full rounded-[10px] border bg-transparent px-4 text-[15px] outline-none focus:border-accent"
              style={{ borderColor: "rgba(255,255,255,.22)" }}
            />
          </label>
          <label>
            <span className={`${LABEL} text-fg-muted`}>WHY IT MATTERS</span>
            <input
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Christine returns to voices most often."
              className="mt-2 h-[50px] w-full rounded-[10px] border bg-transparent px-4 text-[15px] outline-none focus:border-accent"
              style={{ borderColor: "rgba(255,255,255,.22)" }}
            />
          </label>
          <div>
            <span className={`${LABEL} text-fg-muted`}>CHANNEL</span>
            <Select
              value={targetChannel}
              options={(channels ?? []).map(
                (c) => `${String(c.number).padStart(2, "0")} · ${c.title}`
              )}
              onChange={setTargetChannel}
              placeholder="None"
            />
          </div>
          <div>
            <span className={`${LABEL} text-fg-muted`}>ASSIGN TO</span>
            <Select
              value={assignee}
              options={contributors.map((p) => p.name)}
              onChange={setAssignee}
              placeholder="Nobody yet"
            />
          </div>
          <button
            type="button"
            disabled={!title.trim() || create.isPending}
            onClick={() => create.mutate()}
            className="pressable self-end rounded-[10px] px-6 py-3 font-medium text-white disabled:opacity-40"
            style={{ background: "var(--accent)" }}
          >
            {create.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      )}

      {isLoading && <p className="text-fg-muted">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <p className="mt-10 text-center text-fg-muted">
          No missions yet. Create one to guide the family.
        </p>
      )}

      {rows.length > 0 && (
        <div className="grid min-h-0 flex-1 items-start gap-6 md:grid-cols-3">
          {columns.map((column) => {
            const items = rows.filter((m) => m.status === column.key);
            return (
              <div key={column.key} className="flex h-full min-h-0 flex-col gap-3.5">
                <p className={`${LABEL} flex-none`} style={{ color: column.tint }}>
                  {column.title} · {items.length}
                </p>
                <div className="scroll-thin ring-room flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto pb-4 pr-1">
                  {items.map((mission) => {
                    const done = mission.status === "completed";
                    const active = mission.status === "in_progress";
                    const channelChip = mission.channel
                      ? `CHANNEL ${String(mission.channel.number).padStart(2, "0")} · ${mission.channel.title}`
                      : mission.task_kind === "record"
                        ? "NEW CHANNEL · voice"
                        : null;
                    const liveCount =
                      mission.task_kind === "describe_photos" && mission.channel_id
                        ? (channels ?? []).find((c) => c.id === mission.channel_id)
                            ?.undescribed_count
                        : null;

                    return (
                      <div
                        key={mission.id}
                        ref={(el) => {
                          if (el) cardRefs.current.set(mission.id, el);
                          else cardRefs.current.delete(mission.id);
                        }}
                        className="pressable flex flex-col gap-3.5 rounded-[14px] p-5"
                        style={{
                          border: "1px solid rgba(255,255,255,.16)",
                          opacity: done ? 0.55 : 1,
                          boxShadow:
                            focusId === mission.id ? "0 0 0 2px var(--accent)" : undefined,
                        }}
                      >
                        <p className="text-[17px] font-medium leading-[1.35]">
                          {done && "✓ "}
                          {mission.title}
                        </p>
                        {mission.detail && !done && (
                          <p className="text-[13px] leading-[1.55] text-fg-muted">
                            {liveCount != null && liveCount > 0
                              ? `${liveCount} photo${liveCount === 1 ? "" : "s"} have no description yet.`
                              : mission.detail}
                          </p>
                        )}

                        {(channelChip || mission.task_kind) && !done && (
                          <div className="flex flex-wrap items-center gap-2">
                            {channelChip && (
                              <span className={CHIP} style={CHIP_STYLE}>
                                {channelChip}
                              </span>
                            )}
                            {mission.task_kind && (
                              <span className={CHIP} style={CHIP_STYLE}>
                                {TASK_LABEL[mission.task_kind]?.(mission) ?? "TASK"}
                              </span>
                            )}
                          </div>
                        )}

                        {!done && (
                          <div className="flex items-center gap-2.5">
                            <InitialsAvatar name={mission.assignee?.name ?? "?"} size={28} />
                            <span className="text-[13px]">
                              {mission.assignee?.name ?? "Unassigned"}{" "}
                              <span className="text-fg-faint">
                                {mission.assignee ? (active ? "· assigned" : "· suggested") : ""}
                              </span>
                            </span>
                            {isAdmin &&
                              (changing === mission.id ? (
                                <div className="ml-auto w-44">
                                  <Select
                                    value={mission.assignee?.name ?? ""}
                                    options={contributors.map((p) => p.name)}
                                    onChange={(name) => {
                                      const person = contributors.find((p) => p.name === name);
                                      if (person) {
                                        update.mutate({
                                          id: mission.id,
                                          body: { assigned_to: person.id },
                                        });
                                      }
                                      setChanging(null);
                                    }}
                                  />
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setChanging(mission.id)}
                                  className="pressable ml-auto rounded-md px-2 py-1 text-xs text-fg-faint"
                                >
                                  Change
                                </button>
                              ))}
                          </div>
                        )}

                        <div
                          className="flex items-center gap-4 pt-3.5"
                          style={{
                            borderTop: done ? undefined : "1px solid rgba(255,255,255,.1)",
                          }}
                        >
                          {mission.status === "suggested" && (
                            <>
                              <button
                                type="button"
                                onClick={() => launch(mission)}
                                className="pressable flex h-[42px] flex-1 items-center justify-center rounded-[10px] text-[13px] font-medium"
                                style={{
                                  border: "1px solid var(--accent)",
                                  color: "var(--accent)",
                                }}
                              >
                                Start mission
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => remove.mutate(mission.id)}
                                  className="text-[13px] text-fg-faint"
                                >
                                  Delete
                                </button>
                              )}
                            </>
                          )}
                          {active && (
                            <>
                              <button
                                type="button"
                                onClick={() => launch(mission)}
                                className="pressable flex h-[42px] flex-1 items-center justify-center rounded-[10px] text-[13px] font-medium text-white"
                                style={{ background: "var(--accent)" }}
                              >
                                Continue mission
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  update.mutate({ id: mission.id, body: { status: "completed" } })
                                }
                                className="text-[13px] text-fg-faint"
                              >
                                Mark done
                              </button>
                            </>
                          )}
                          {done && (
                            <>
                              <p className="font-mono text-[11px] text-fg-faint">
                                {mission.completed_at
                                  ? `COMPLETED ${new Date(mission.completed_at)
                                      .toLocaleDateString("en-GB", {
                                        day: "numeric",
                                        month: "long",
                                      })
                                      .toUpperCase()}`
                                  : "COMPLETED"}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  update.mutate({ id: mission.id, body: { status: "in_progress" } })
                                }
                                className="ml-auto text-[13px] text-fg-faint"
                              >
                                Reopen
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {items.length === 0 && <p className="text-sm text-fg-faint">Nothing here.</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
