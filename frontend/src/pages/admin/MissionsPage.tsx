import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useMissions, usePeople, type Mission } from "@/hooks/useAdminData";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { Select } from "@/components/admin/Select";
import { missionDestination } from "@/components/admin/MissionBanner";
import { MobileMissions } from "@/mobile/MobileMissions";
import { useIsMobile } from "@/mobile/useIsMobile";

const LABEL = "font-mono text-[11px] tracking-[0.16em]";
const CHIP = "rounded-full px-3 py-1.5 font-mono text-[11px] leading-none";
const CHIP_STYLE = { background: "rgba(255,255,255,.08)", color: "rgba(255,255,255,.75)" };

const TASK_LABEL: Record<string, (m: Mission) => string> = {
  describe_photos: (m) =>
    `TASK · ${m.task_count ?? "?"} description${m.task_count === 1 ? "" : "s"}`,
  link_nfc: () => "TASK · Link a card",
  add_photos: (m) => `TASK · ${m.task_count ? `${m.task_count} photos` : "Add photos"}`,
  record: () => "TASK · 1 recording",
  create_channel: () => "TASK · New channel",
  custom: () => "TASK",
};

/**
 * What a new mission can ask for. Each choice is a real task Recall can
 * detect the completion of — a mission is never a note, it is work that
 * finishes itself the moment the asked-for save happens.
 */
const TASK_CHOICES: { label: string; kind: Mission["task_kind"]; needsChannel: boolean }[] = [
  { label: "Describe photos", kind: "describe_photos", needsChannel: true },
  { label: "Add photos", kind: "add_photos", needsChannel: false },
  { label: "Record a message", kind: "record", needsChannel: false },
  { label: "Create a channel", kind: "create_channel", needsChannel: false },
  { label: "Link a card", kind: "link_nfc", needsChannel: true },
  { label: "Custom task", kind: "custom", needsChannel: false },
];

/**
 * What a typed title is probably asking for.
 *
 * Somebody writing "Record a message from Marc" under Custom task has
 * described a task Recall can detect the completion of — they just did not
 * reach for the dropdown. Recognising the verb and preselecting the kind
 * turns a mission that could only end by being dismissed into one that ends
 * by being done. A dumb keyword pass, at typing time, always overridable.
 */
const TITLE_HINTS: [RegExp, string][] = [
  [/\b(record|voice|message|audio|say|tell)\b/i, "Record a message"],
  [/\b(describe|caption|description|words)\b/i, "Describe photos"],
  [/\b(card|nfc|tag|link)\b/i, "Link a card"],
  [/\b(new channel|create a channel|make a channel)\b/i, "Create a channel"],
  [/\b(add|upload|photos|pictures|images|scan)\b/i, "Add photos"],
];

function guessTaskFromTitle(title: string): string | null {
  for (const [pattern, label] of TITLE_HINTS) {
    if (pattern.test(title)) return label;
  }
  return null;
}

/**
 * Missions: one list of things the family is doing, and a quieter column of
 * things it has done. No "mark done" anywhere — a mission concludes when the
 * save it asked for actually happens (a description saved, a channel
 * created, a card linked), or when somebody dismisses it.
 */
export function MissionsPage() {
  /*
   * The branch, and nothing above it (M60).
   *
   * `useIsMobile` is the only hook this component may call. Everything the
   * desktop board needs lives in `MissionsDesktop`, so crossing the
   * breakpoint swaps one child for another instead of changing how many
   * hooks this function ran — which is what blanks a page with a hooks-order
   * error. The siblings hit this once already.
   */
  const isMobile = useIsMobile();
  return isMobile ? <MobileMissions /> : <MissionsDesktop />;
}

function MissionsDesktop() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAdmin, profile } = useAuth();
  const { data: missions, isLoading } = useMissions();
  const { data: people } = usePeople();
  const { data: channels } = useChannels();

  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const [focusId, setFocusId] = useState<string | null>(
    (location.state as { focusId?: string } | null)?.focusId ?? null
  );
  /*
   * Which list you land on (M54).
   *
   * "First my missions, then all missions." Your own work is what you came
   * for, so it opens there — unless you have none, in which case greeting
   * you with an empty page would be a worse answer than showing the family's.
   * A filter, not a route: switching is instant and the Done column below
   * never moves.
   */
  const [scope, setScope] = useState<"mine" | "all" | null>(null);
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<string | null>(null);
  // Which mission is asking "are you sure?" — the editor's idiom (M96).
  const [confirmDismiss, setConfirmDismiss] = useState<string | null>(null);

  /*
    Escape retreats, wherever the focus went.

    The confirm replaces the button that was clicked, so focus is left on a
    node that no longer exists and a local `onKeyDown` would never fire. A
    window listener is what makes "press Escape to back out" true rather than
    merely intended.
  */
  useEffect(() => {
    if (!confirmDismiss) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setConfirmDismiss(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmDismiss]);

  const [title, setTitle] = useState("");
  const [taskChoice, setTaskChoice] = useState("Custom task");
  const [taskChosenByHand, setTaskChosenByHand] = useState(false);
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

  const chosen = TASK_CHOICES.find((c) => c.label === taskChoice) ?? TASK_CHOICES[4];
  const chosenChannel = (channels ?? []).find(
    (c) => `${String(c.number).padStart(2, "0")} · ${c.title}` === targetChannel
  );
  const channelMissing = chosen.needsChannel && !chosenChannel;

  const create = useMutation({
    mutationFn: () => {
      return api.post("/missions", {
        title: title.trim(),
        detail: null,
        status: assignee ? "in_progress" : "suggested",
        assigned_to: (people ?? []).find((p) => p.name === assignee)?.id ?? null,
        // A create-a-channel mission is about a channel that does not exist
        // yet — it never points at one.
        channel_id: chosen.kind === "create_channel" ? null : (chosenChannel?.id ?? null),
        task_kind: chosen.kind === "custom" && !chosenChannel ? null : chosen.kind,
        task_count:
          chosen.kind === "describe_photos" ? (chosenChannel?.undescribed_count ?? null) : null,
      });
    },
    onSuccess: () => {
      setTitle("");
      setTaskChoice("Custom task");
      setTaskChosenByHand(false);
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
    const destination = missionDestination(mission);
    if (destination) navigate(destination.path, { state: destination.state });
    // A mission with no destination simply starts; the board shows it moving.
  }

  const rows = missions ?? [];
  // What people are doing first, then what people planned, then what Recall
  // noticed on its own.
  const rank = (m: Mission) =>
    m.status === "in_progress" ? 0 : m.origin === "human" ? 1 : 2;
  const open = rows.filter((m) => m.status !== "completed").sort((a, b) => rank(a) - rank(b));
  const doneRows = rows.filter((m) => m.status === "completed");

  const contributors = (people ?? []).filter((p) => p.role !== "user");

  const mine = open.filter((m) => m.assigned_to === profile?.id);
  // Decided once, when the missions first arrive: landing on an empty list is
  // worse than landing on a full one.
  const view = scope ?? (mine.length > 0 ? "mine" : "all");
  const shown = view === "mine" ? mine : open;

  /** No task kind and no channel: nothing Recall can watch for. */
  const freeForm = (m: Mission) =>
    m.origin === "human" && !m.channel_id && (!m.task_kind || m.task_kind === "custom");

  return (
    <div className="flex h-full min-h-0 flex-col">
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
          className="mb-4 grid flex-none gap-3 rounded-xl p-4 md:grid-cols-[2fr_1fr_1fr_1fr_auto]"
          style={{ border: "1px solid rgba(255,255,255,.14)" }}
        >
          <label>
            <span className={`${LABEL} text-fg-muted`}>WHAT NEEDS DOING</span>
            <input
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                // Steer toward something concludable — until they overrule it.
                if (!taskChosenByHand) {
                  const guess = guessTaskFromTitle(e.target.value);
                  if (guess) setTaskChoice(guess);
                }
              }}
              placeholder="Record a message from Marc"
              className="mt-2 h-[50px] w-full rounded-[10px] border bg-transparent px-4 text-[15px] outline-none focus:border-accent"
              style={{ borderColor: "rgba(255,255,255,.22)" }}
            />
          </label>
          <div>
            <span className={`${LABEL} text-fg-muted`}>TASK</span>
            <Select
              value={taskChoice}
              options={TASK_CHOICES.map((c) => c.label)}
              onChange={(v) => {
                setTaskChoice(v);
                setTaskChosenByHand(true);
              }}
            />
          </div>
          <div>
            <span className={`${LABEL} text-fg-muted`}>
              CHANNEL{chosen.needsChannel ? " *" : ""}
            </span>
            <Select
              value={targetChannel}
              options={(channels ?? []).map(
                (c) => `${String(c.number).padStart(2, "0")} · ${c.title}`
              )}
              onChange={setTargetChannel}
              placeholder={chosen.needsChannel ? "Choose one" : "None"}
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
            disabled={!title.trim() || channelMissing || create.isPending}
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
        <div className="grid min-h-0 flex-1 gap-6 md:grid-cols-[1.7fr_1fr]">
          {/* ── Everything the family is doing, whoever it belongs to ── */}
          <div className="flex h-full min-h-0 flex-col gap-3.5">
            <div className="flex flex-none items-center gap-2">
              {(
                [
                  ["mine", "My missions", mine.length],
                  ["all", "All open", open.length],
                ] as const
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScope(key)}
                  className="pressable rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em]"
                  style={
                    view === key
                      ? { background: "rgba(200,121,65,.16)", color: "var(--accent)" }
                      : { border: "1px solid rgba(255,255,255,.16)", color: "var(--fg-muted)" }
                  }
                >
                  {label.toUpperCase()} · {count}
                </button>
              ))}
            </div>
            <div className="scroll-thin ring-room flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto pb-4 pr-1">
              {shown.map((mission) => {
                const active = mission.status === "in_progress";
                const channelChip = mission.channel
                  ? `CHANNEL ${String(mission.channel.number).padStart(2, "0")} · ${mission.channel.title}`
                  : mission.task_kind === "record"
                    ? "NEW CHANNEL · voice"
                    : mission.task_kind === "add_photos"
                      ? "NEW CHANNEL · photos"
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
                      boxShadow: focusId === mission.id ? "0 0 0 2px var(--accent)" : undefined,
                    }}
                  >
                    <p className="text-[17px] font-medium leading-[1.35]">{mission.title}</p>
                    {(mission.detail || (liveCount != null && liveCount > 0)) && (
                      <p className="text-[13px] leading-[1.55] text-fg-muted">
                        {liveCount != null && liveCount > 0
                          ? `${liveCount} photo${liveCount === 1 ? "" : "s"} have no description yet.`
                          : mission.detail}
                      </p>
                    )}

                    {(channelChip || mission.task_kind) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {mission.origin === "recall" && (
                          <span
                            className={CHIP}
                            style={{ background: "rgba(200,121,65,.14)", color: "var(--accent)" }}
                          >
                            SUGGESTED BY RECALL
                          </span>
                        )}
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

                    <div className="flex items-center gap-2.5">
                      <InitialsAvatar name={mission.assignee?.name ?? "?"} size={28} />
                      <span className="text-[13px]">
                        {mission.assignee?.name ?? "Unassigned"}{" "}
                        <span className="text-fg-faint">
                          {mission.assignee ? (active ? "· in progress" : "· suggested") : ""}
                          {mission.assigner &&
                          mission.assignee &&
                          mission.assigner.id !== mission.assignee.id
                            ? ` · assigned by ${mission.assigner.name}`
                            : ""}
                        </span>
                      </span>
                      {isAdmin &&
                        (changing === mission.id ? (
                          <div className="ml-auto w-44">
                            <Select
                              value={mission.assignee?.name ?? ""}
                              options={["Nobody", ...contributors.map((p) => p.name)]}
                              onChange={(name) => {
                                // "Nobody" hands the mission back to the board.
                                if (name === "Nobody") {
                                  update.mutate({
                                    id: mission.id,
                                    body: { assigned_to: null },
                                  });
                                  setChanging(null);
                                  return;
                                }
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

                    <div
                      className="flex items-center gap-4 pt-3.5"
                      style={{ borderTop: "1px solid rgba(255,255,255,.1)" }}
                    >
                      <button
                        type="button"
                        onClick={() => launch(mission)}
                        className={`pressable flex h-[42px] flex-1 items-center justify-center rounded-[10px] text-[13px] font-medium ${
                          active ? "text-white" : ""
                        }`}
                        style={
                          active
                            ? { background: "var(--accent)" }
                            : { border: "1px solid var(--accent)", color: "var(--accent)" }
                        }
                      >
                        {active ? "Continue mission" : "Start mission"}
                      </button>
                      {/*
                        The one place a "Done" button is honest.

                        Every other mission concludes on the save it asked
                        for — a description written, a channel created, a card
                        linked. A free-form task has no such save to speak for
                        it, so somebody has to say when it happened: whoever
                        it was given to, whoever wrote it, or an admin.
                      */}
                      {freeForm(mission) && (
                        <button
                          type="button"
                          onClick={() =>
                            update.mutate({ id: mission.id, body: { status: "completed" } })
                          }
                          className="pressable rounded-md px-2.5 py-1 text-[13px]"
                          style={{ color: "var(--accent)" }}
                        >
                          Mark done
                        </button>
                      )}
                      {isAdmin &&
                        /*
                          Dismiss asks first (M96).
                          
                          A Recall-generated mission grows back, but a human one
                          is somebody's request and there is no way to restore
                          it — so a mis-tap here loses a thing a person asked
                          for. Same inline shape the editor uses for Archive:
                          the button becomes a question, and only the second
                          tap acts.
                        */
                        (confirmDismiss === mission.id ? (
                          <span className="flex items-center gap-3 text-[13px]">
                            <span className="text-fg-muted">Dismiss this mission?</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDismiss(null)}
                              className="font-mono text-xs text-fg-faint hover:text-fg"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                remove.mutate(mission.id);
                                setConfirmDismiss(null);
                              }}
                              style={{ color: "var(--destructive)" }}
                            >
                              Dismiss
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDismiss(mission.id)}
                            className="pressable rounded-md px-2 py-1 text-[13px] text-fg-faint"
                          >
                            Dismiss
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
              {shown.length === 0 && (
                <p className="text-sm text-fg-faint">
                  {view === "mine"
                    ? "Nothing assigned to you just now."
                    : "Nothing to do — the archive rests."}
                </p>
              )}
            </div>
          </div>

          {/* ── Done: smaller cards, information only ── */}
          <div className="flex h-full min-h-0 flex-col gap-3.5">
            <p className={`${LABEL} flex-none text-fg-faint`}>DONE · {doneRows.length}</p>
            <div className="scroll-thin ring-room flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-4 pr-1">
              {doneRows.map((mission) => (
                <div
                  key={mission.id}
                  ref={(el) => {
                    if (el) cardRefs.current.set(mission.id, el);
                    else cardRefs.current.delete(mission.id);
                  }}
                  className="rounded-[14px] p-4"
                  style={{
                    border: "1px solid rgba(255,255,255,.12)",
                    opacity: focusId === mission.id ? 1 : 0.6,
                    boxShadow: focusId === mission.id ? "0 0 0 2px var(--accent)" : undefined,
                  }}
                >
                  <p className="text-[15px] font-medium leading-[1.35]">✓ {mission.title}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-fg-faint">
                    DONE
                    {mission.assignee ? ` BY ${mission.assignee.name.toUpperCase()}` : ""}
                    {mission.completed_at
                      ? ` · ${new Date(mission.completed_at)
                          .toLocaleDateString("en-GB", { day: "numeric", month: "long" })
                          .toUpperCase()}`
                      : ""}
                  </p>
                </div>
              ))}
              {doneRows.length === 0 && (
                <p className="text-sm text-fg-faint">Nothing finished yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
