import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useChannels, useMissions, useNfcCards, type NfcCard } from "@/hooks/useAdminData";
import { MissionBanner } from "@/components/admin/MissionBanner";
import { Select } from "@/components/admin/Select";
import { useDisplay } from "@/lib/DisplayContext";

const LABEL = "font-mono text-[11px] tracking-[0.16em] text-fg-muted";

function StatusPill({ linked }: { linked: boolean }) {
  return (
    <span
      className="rounded-full px-3 py-1 text-xs"
      style={
        linked
          ? { background: "oklch(0.72 0.16 150 / .25)", color: "oklch(0.85 0.12 150)" }
          : { background: "rgba(255,255,255,.08)", color: "var(--fg-faint)" }
      }
    >
      {linked ? "active" : "unlinked"}
    </span>
  );
}

/**
 * The physical half of Recall: the objects around the house that open a
 * memory when she touches them to the reader. A card's tag simply carries
 * the channel's number, so this page is a registry of which object means
 * what — and the one place to correct a card that opens the wrong memory.
 */
export function CardsPage() {
  /*
   * Whose archive this is. "Christine" was written into these sentences when
   * there was only ever one family; every other family read somebody else's
   * mother's name on their own screens. Falls back to a neutral word rather
   * than a wrong one.
   */
  const { subjectName } = useDisplay();
  const who = subjectName ?? "she";

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: cards, isLoading } = useNfcCards();
  const { data: channels } = useChannels();

  // ── Mission mode: "link a card to channel NN" ────────────────────────
  const missionId = (location.state as { missionId?: string } | null)?.missionId ?? null;
  const { data: allMissions } = useMissions();
  const mission = missionId
    ? (allMissions ?? []).find((m) => m.id === missionId && m.status !== "completed")
    : undefined;
  const missionMode = !!mission && mission.task_kind === "link_nfc";

  useEffect(() => {
    if (!missionMode) return;
    document.body.classList.add("mission-mode");
    const exit = () => navigate(location.pathname, { replace: true, state: {} });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") exit();
    };
    // A press outside the mission's own work ends the mission — the phone's
    // Escape. `click`, so a scroll-drag never counts as leaving.
    const press = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-mission-anchor], .mission-lift, .mission-next, .mission-target, [role='status']")) return;
      exit();
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", press);
    return () => {
      document.body.classList.remove("mission-mode");
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", press);
    };
  }, [missionMode, navigate, location.pathname]);

  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("");
  const [object, setObject] = useState("");
  const [linking, setLinking] = useState<string | null>(null);
  // Which card is asking "are you sure?" before it lets go (M96).
  const [confirmUnlink, setConfirmUnlink] = useState<string | null>(null);

  /*
    Escape retreats, wherever the focus went.

    The confirm replaces the button that was clicked, so focus is left on a
    node that no longer exists and a local `onKeyDown` would never fire. A
    window listener is what makes "press Escape to back out" true rather than
    merely intended.
  */
  useEffect(() => {
    if (!confirmUnlink && !linking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setConfirmUnlink(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmUnlink, linking]);

  const [error, setError] = useState<string | null>(null);

  /*
    Escape retreats, wherever the focus went.

    The confirm replaces the button that was clicked, so focus is left on a
    node that no longer exists and a local `onKeyDown` would never fire. A
    window listener is what makes "press Escape to back out" true rather than
    merely intended.
  */
  useEffect(() => {
    if (!linking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setLinking(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [linking]);


  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["nfc-cards"] });
    void queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    void queryClient.invalidateQueries({ queryKey: ["activity"] });
  };

  const create = useMutation({
    mutationFn: () =>
      api.post("/nfc-cards", { label: label.trim(), linked_object: object.trim() || null }),
    onSuccess: () => {
      setLabel("");
      setObject("");
      setAdding(false);
      setError(null);
      refresh();
    },
    onError: (err: Error) => setError(err.message),
  });

  const link = useMutation({
    mutationFn: ({ id, channel_id }: { id: string; channel_id: string | null }) =>
      api.patch(`/nfc-cards/${id}`, { channel_id }),
    onSuccess: async (_data, variables) => {
      setLinking(null);
      refresh();
      // The card the mission asked for: the mission is done the moment the
      // channel has one.
      if (missionMode && mission && variables.channel_id === mission.channel_id) {
        try {
          await api.patch(`/missions/${mission.id}`, { status: "completed" });
          await queryClient.invalidateQueries({ queryKey: ["missions"] });
        } catch {
          /* the link exists either way */
        }
        navigate("/admin/missions", { state: { focusId: mission.id } });
      }
    },
    onError: (err: Error) => setError(err.message),
  });

  const rows = cards ?? [];
  const linked = rows.filter((c) => c.channel_id).length;

  return (
    <div className="flex min-h-0 flex-col md:h-full">
      {missionMode && mission && (
        <MissionBanner
          title={mission.title}
          instruction={`Press Link on a free card and choose "${mission.channel?.title ?? "the channel"}" — linking it finishes the mission.`}
          onExit={() => navigate(location.pathname, { replace: true, state: {} })}
        />
      )}
      {missionMode && <div className="mission-veil" aria-hidden="true" />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className={LABEL}>
          {linked} LINKED · {rows.length - linked} UNASSIGNED
        </p>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="pressable rounded-full px-[22px] py-[11px] text-sm font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          {adding ? "Cancel" : "+ Register a card"}
        </button>
      </div>

      {/* One line of feedback, always reserved so the table never jumps. */}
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
            if (label.trim()) create.mutate();
          }}
          className="mb-6 flex flex-wrap items-end gap-3 rounded-xl p-4"
          style={{ border: "1px solid rgba(255,255,255,.14)" }}
        >
          <label className="flex-1">
            <span className={LABEL}>CARD NAME</span>
            <input
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Seashell from De Haan"
              className="mt-1.5 w-full rounded-md bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent"
              style={{ border: "1px solid var(--input)" }}
            />
          </label>
          <label className="flex-1">
            <span className={LABEL}>WHAT IS THE OBJECT?</span>
            <input
              value={object}
              onChange={(e) => setObject(e.target.value)}
              placeholder="The frame on her bedside table"
              className="mt-1.5 w-full rounded-md bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent"
              style={{ border: "1px solid var(--input)" }}
            />
          </label>
          <button
            type="submit"
            disabled={!label.trim() || create.isPending}
            className="rounded-md px-6 py-2.5 font-medium disabled:opacity-40"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            {create.isPending ? "Saving…" : "Save"}
          </button>
        </form>
      )}

      {isLoading && <p className="text-fg-muted">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <p className="mt-10 text-center text-fg-muted">No NFC cards registered yet.</p>
      )}

      <div className="scroll-thin ring-room flex min-h-0 flex-1 flex-col gap-3 md:overflow-y-auto pb-8 pr-1">
        {rows.map((card: NfcCard) => (
          <div
            key={card.id}
            className={`relative flex flex-wrap items-center gap-5 rounded-xl px-6 py-4 ${
              missionMode ? (card.channel_id ? "mission-rest" : "mission-target mission-lift") : ""
            }`}
            style={
              missionMode
                ? undefined
                : {
                    border: card.channel_id
                      ? "1px solid rgba(255,255,255,.14)"
                      : "1px dashed rgba(255,255,255,.25)",
                  }
            }
          >
            <span
              className="flex h-[34px] w-[52px] flex-none items-center justify-center rounded-md font-mono text-[9px] text-fg-faint"
              style={{
                border: card.channel_id
                  ? "1.5px solid rgba(255,255,255,.4)"
                  : "1.5px dashed rgba(255,255,255,.35)",
              }}
            >
              NFC
            </span>

            <div className="min-w-[220px] flex-1">
              <p className="text-base font-medium">
                {card.label}
                {card.tag_code && (
                  <span className="ml-2 font-mono text-xs text-fg-faint">#{card.tag_code}</span>
                )}
              </p>
              <p className="mt-0.5 text-[13px] text-fg-muted">
                {card.channel
                  ? `→ Channel ${String(card.channel.number).padStart(2, "0")} · ${card.channel.title}`
                  : "Not linked to a channel yet"}
                {card.linked_object ? ` · ${card.linked_object}` : ""}
              </p>
            </div>

            <StatusPill linked={!!card.channel_id} />

            {linking === card.id ? (
              /* Opening the select was not a decision, so backing out of it
                 must be possible — Escape, or the cancel beside it (M96). */
              <div
                className="-mt-2 flex w-64 flex-col gap-2"
              >
                <Select
                  value=""
                  placeholder="Choose a channel…"
                  options={(channels ?? []).map(
                    (c) => `${String(c.number).padStart(2, "0")} · ${c.title}`
                  )}
                  onChange={(label) => {
                    const chosen = (channels ?? []).find(
                      (c) => `${String(c.number).padStart(2, "0")} · ${c.title}` === label
                    );
                    if (chosen) link.mutate({ id: card.id, channel_id: chosen.id });
                  }}
                />
                <button
                  type="button"
                  onClick={() => setLinking(null)}
                  className="self-start font-mono text-xs text-fg-faint hover:text-fg"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => setLinking(card.id)}
                  className="text-fg-muted hover:text-fg"
                >
                  {card.channel_id ? "Relink" : "Link"}
                </button>
                {card.channel_id &&
                  /*
                    Unlink asks first (M96). The card is a physical object in
                    the room: unlinking it means the next time somebody puts it
                    on the reader, nothing opens. That is a change to what her
                    screen does, made from a different building.
                  */
                  (confirmUnlink === card.id ? (
                    <span
                      className="flex items-center gap-3"
                    >
                      <span className="text-fg-muted">Unlink this card?</span>
                      <button
                        type="button"
                        onClick={() => setConfirmUnlink(null)}
                        className="font-mono text-xs text-fg-faint hover:text-fg"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          link.mutate({ id: card.id, channel_id: null });
                          setConfirmUnlink(null);
                        }}
                        style={{ color: "var(--destructive)" }}
                      >
                        Unlink
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmUnlink(card.id)}
                      className="text-fg-faint hover:text-fg"
                    >
                      Unlink
                    </button>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {rows.length > 0 && (
        <p className="mt-6 text-[13px] leading-relaxed text-fg-muted">
          A card's tag carries the channel's number, so linking here is what decides which memory
          an object opens on {who}'s screen.
        </p>
      )}
    </div>
  );
}
