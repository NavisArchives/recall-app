import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreVertical } from "lucide-react";
import { api } from "@/lib/api";
import { listState } from "@/lib/listState";
import { useChannels, useMissions, useNfcCards, type NfcCard, type CardState } from "@/hooks/useAdminData";
import { MissionBanner } from "@/components/admin/MissionBanner";
import { Select } from "@/components/admin/Select";
import { useDisplay } from "@/lib/DisplayContext";
import { PageFrame, PageHeader, PrimaryPill, CAPS } from "@/components/admin/kit";

const LABEL = "font-mono text-[11px] tracking-[0.16em] text-fg-muted";

/** The frame's contactless mark: a dot and two arcs. */
function WaveIcon({ color }: { color: string }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      <circle cx="5" cy="12" r="1.3" fill={color} stroke="none" />
      <path d="M9 8.5a5.5 5.5 0 0 1 0 7" />
      <path d="M12.5 6a9.5 9.5 0 0 1 0 12" />
    </svg>
  );
}

/**
 * The physical half of Recall: the objects around the house that open a
 * memory when she touches them to the reader. A card's tag simply carries
 * the channel's number, so this page is a registry of which object means
 * what — and the one place to correct a card that opens the wrong memory.
 *
 * Frame 1e draws each card as a tile on the table: cream when it is linked
 * and working, orange-bordered while a channel is being chosen for it, and
 * dashed while it is still spare.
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
  const { data: cards, isPending, isError } = useNfcCards();
  /*
    The channel picker for linking a card (M219). Empty on a failed read, it
    says the archive has no memories to link — to somebody holding the card.
  */
  const { data: channels, isPending: channelsPending, isError: channelsFailed } = useChannels();
  const channelSource = channelsPending ? "loading" : channelsFailed ? "failed" : "ready";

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

  /*
    Registering a tap card is the second choice inside the create flow now
    (18a has one button), so the flow sends you back here with this flag
    rather than the form living behind a competing button on the overview.
  */
  const openRegister = (location.state as { register?: boolean } | null)?.register === true;
  const [adding, setAdding] = useState(openRegister);
  const [label, setLabel] = useState("");
  const [object, setObject] = useState("");
  const [linking, setLinking] = useState<string | null>(null);
  // Which tile has its kebab menu open.
  const [menuFor, setMenuFor] = useState<string | null>(null);
  /*
    Which card is asking "are you sure?", and about what (M96).

    The question takes over the menu the press happened in, rather than
    appearing somewhere else on the tile. F36 caught the earlier shape: the
    confirm materialised at the tile's foot while the finger was at a
    top-right menu — two presses, no request, and a control that read as
    dead because its third press was standing in a place nobody looked.
    A confirm belongs where the press was.
  */
  const [confirm, setConfirm] = useState<{ id: string; act: "unlink" | "remove" } | null>(null);

  const closeMenus = () => {
    setMenuFor(null);
    setConfirm(null);
  };

  /*
    Escape retreats, wherever the focus went.

    The confirm replaces the button that was clicked, so focus is left on a
    node that no longer exists and a local `onKeyDown` would never fire. A
    window listener is what makes "press Escape to back out" true rather than
    merely intended.
  */
  useEffect(() => {
    if (!confirm && !linking && !menuFor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLinking(null);
        closeMenus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm, linking, menuFor]);

  // The menu — and the question inside it — closes when the press lands
  // anywhere else. Leaving is cancelling (M96): nothing changes.
  useEffect(() => {
    if (!menuFor) return;
    const onPress = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-card-menu]")) return;
      closeMenus();
    };
    document.addEventListener("click", onPress);
    return () => document.removeEventListener("click", onPress);
  }, [menuFor]);

  const [error, setError] = useState<string | null>(null);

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

  /*
    Removal, the missing half of F36. The backend could always do this
    (DELETE /nfc-cards/:id); no control ever asked it to. A removed card is
    gone from the registry — the physical object stays on the shelf and
    simply opens nothing, which is why the question asks first.
  */
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/nfc-cards/${id}`),
    onSuccess: () => {
      setError(null);
      refresh();
    },
    onError: (err: Error) => setError(err.message),
  });

  /*
    18a's filter bar. Two independent axes, exactly as the frame draws them:
    a KIND on the left (All / Postcards / NFC cards) and a STATE beside it
    (Draft / Ready to send / Sent / Delivered), with a search over the words
    a family would actually remember — the card's own name and the channel it
    opens.

    Both are click-to-toggle rather than exclusive-select: a state chip stays
    usable while a kind is chosen, because "the postcards still waiting to go"
    is one question, not two.
  */
  const [kindFilter, setKindFilter] = useState<"all" | "postcard" | "nfc">("all");
  const [stateFilter, setStateFilter] = useState<CardState | null>(null);
  const [search, setSearch] = useState("");

  const allRows = cards ?? [];
  const rows = allRows.filter((c) => {
    if (kindFilter !== "all" && (c.kind ?? "nfc") !== kindFilter) return false;
    if (stateFilter && c.state !== stateFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.label ?? "").toLowerCase().includes(q) ||
      (c.channel?.title ?? "").toLowerCase().includes(q)
    );
  });
  const cardsState = listState({ isPending, isError, count: allRows.length });

  /** The channel picker both Link and Relink open inside a tile (M96: cancel + Escape). */
  const picker = (card: NfcCard) => (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-2.5">
      <Select
        value=""
        placeholder="Choose a channel…"
        source={channelSource}
        what="The memories"
        options={(channels ?? []).map((c) => `${String(c.number).padStart(2, "0")} · ${c.title}`)}
        onChange={(choice) => {
          const chosen = (channels ?? []).find(
            (c) => `${String(c.number).padStart(2, "0")} · ${c.title}` === choice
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
  );

  /**
   * The card's actions, and the question they lead to, in one anchored spot.
   *
   * The confirm swaps into the open menu instead of appearing elsewhere on
   * the tile (F36): the second press lands exactly where the first one did.
   * Cancel, Escape, and clicking away all retreat with nothing changed (M96).
   */
  const cardMenu = (card: NfcCard, ink: boolean) => (
    <span className="relative" data-card-menu>
      <button
        type="button"
        aria-label={`Card actions for ${card.label}`}
        aria-expanded={menuFor === card.id}
        onClick={() => {
          if (menuFor === card.id) {
            closeMenus();
          } else {
            setConfirm(null);
            setMenuFor(card.id);
          }
        }}
        className="pressable -m-1 p-1"
        style={{ color: ink ? "rgba(26,25,23,.45)" : "rgba(var(--ink-cream),.5)" }}
      >
        <MoreVertical size={15} strokeWidth={2} />
      </button>
      {menuFor === card.id && (
        <span
          className="absolute right-0 top-7 z-10 flex w-56 flex-col rounded-[12px] p-1.5"
          style={{ background: "#141311", border: "1px solid rgba(var(--ink),.14)" }}
        >
          {confirm?.id === card.id ? (
            <span className="flex flex-col gap-1 p-2">
              <span className="text-[13px] leading-[1.45]" style={{ color: "var(--cream)" }}>
                {confirm.act === "unlink"
                  ? "Unlink this card? Touching it will open nothing."
                  : "Remove this card from the registry?"}
              </span>
              <span className="mt-1.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeMenus}
                  className="font-mono text-xs text-fg-faint hover:text-fg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={link.isPending || remove.isPending}
                  onClick={() => {
                    if (confirm.act === "unlink") link.mutate({ id: card.id, channel_id: null });
                    else remove.mutate(card.id);
                    closeMenus();
                  }}
                  className="text-[13px] font-medium disabled:opacity-40"
                  style={{ color: "var(--destructive-soft)" }}
                >
                  {confirm.act === "unlink" ? "Unlink" : "Remove"}
                </button>
              </span>
            </span>
          ) : (
            <>
              {card.channel_id && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    setLinking(card.id);
                  }}
                  className="rounded-[8px] px-3 py-2 text-left text-[13px]"
                  style={{ color: "rgba(var(--ink-cream),.85)" }}
                >
                  Relink
                </button>
              )}
              {card.channel_id && (
                <button
                  type="button"
                  onClick={() => setConfirm({ id: card.id, act: "unlink" })}
                  className="rounded-[8px] px-3 py-2 text-left text-[13px]"
                  style={{ color: "rgba(var(--ink-cream),.85)" }}
                >
                  Unlink
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirm({ id: card.id, act: "remove" })}
                className="rounded-[8px] px-3 py-2 text-left text-[13px]"
                style={{ color: "var(--destructive-soft)" }}
              >
                Remove
              </button>
            </>
          )}
        </span>
      )}
    </span>
  );

  return (
    /* A roster, like Contributors — no control row over two cards. The
       register/order buttons stay where the owner wants them, at the
       title's right, and the grid deliberately gains no dashed add tile. */
    <PageFrame
      type="roster"
      header={
        <>
          {missionMode && mission && (
            <MissionBanner
              title={mission.title}
              instruction={`Press Link on a free card and choose "${mission.channel?.title ?? "the channel"}" — linking it finishes the mission.`}
              onExit={() => navigate(location.pathname, { replace: true, state: {} })}
            />
          )}
          {missionMode && <div className="mission-veil" aria-hidden="true" />}

          <PageHeader
            title="Cards"
            subtitle={
              <>
                Physical cards that give {who === "she" ? "her" : who} simple access to her
                channels.
                <br />
                Each one opens a channel — nothing on it is typed twice.
              </>
            }
            actions={
              /*
                One action, as 18a draws it. The old pair — "Order more cards"
                (a placeholder with nothing behind it) and "+ Register a card"
                — became one door: registering a tag is now the second choice
                INSIDE the flow rather than a competing button out here, so
                the overview asks one question instead of three.

                The linked count that used to sit in the subtitle is gone with
                them. M202 put it there to stop a fabricated figure appearing
                on a failed read; the frame does not have it at all, and a
                number that is not shown cannot be wrong.
              */
              <PrimaryPill onClick={() => navigate("/admin/cards/new")}>+ Create card</PrimaryPill>
            }
          />

          {/* ── 18a's filter bar ─────────────────────────────────────── */}
          <div className="flex flex-none flex-wrap items-center gap-2">
            {([
              ["all", "All"],
              ["postcard", "Postcards"],
              ["nfc", "NFC cards"],
            ] as const).map(([value, label]) => {
              const on = kindFilter === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setKindFilter(value)}
                  className="rounded-full px-[15px] py-2 text-[12.5px] leading-none"
                  style={
                    on
                      ? { background: "var(--cream)", color: "var(--on-cream)", fontWeight: 500 }
                      : { border: "1px solid rgba(var(--ink),.12)", color: "rgba(var(--ink),.7)" }
                  }
                  aria-pressed={on}
                >
                  {label}
                </button>
              );
            })}

            <span className="mx-1 h-4 w-px" style={{ background: "rgba(var(--ink),.14)" }} aria-hidden />

            {([
              ["draft", "Draft"],
              ["ready", "Ready to send"],
              ["sent", "Sent"],
              ["delivered", "Delivered"],
            ] as const).map(([value, label]) => {
              const on = stateFilter === value;
              return (
                <button
                  key={value}
                  type="button"
                  /* Click the chip you are on to clear it — the family's way
                     back to "everything" without hunting for All. */
                  onClick={() => setStateFilter(on ? null : value)}
                  className="rounded-full px-3 py-[7px] font-mono text-[11.5px] leading-none"
                  style={{
                    letterSpacing: ".06em",
                    color: on ? "var(--fg)" : "rgba(var(--ink),.55)",
                    border: `1px solid ${on ? "rgba(var(--ink),.28)" : "transparent"}`,
                  }}
                  aria-pressed={on}
                >
                  {label}
                </button>
              );
            })}

            <label className="ml-auto">
              <span className="sr-only">Search cards</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cards"
                className="w-[220px] rounded-full bg-transparent px-4 py-2 text-[12.5px] outline-none focus:border-accent"
                style={{ border: "1px solid rgba(var(--ink),.12)", color: "var(--fg)" }}
              />
            </label>
          </div>

          {/* One line of feedback, always reserved so the grid never jumps. */}
          <p
            role="alert"
            className="-my-3 h-5 flex-none text-sm text-destructive-soft"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>
        </>
      }
    >
      {adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (label.trim()) create.mutate();
          }}
          className="box-border flex flex-none flex-wrap items-end gap-3 rounded-[22px] p-5"
          style={{ background: "rgba(var(--ink),.045)", border: "1px solid rgba(var(--ink),.09)" }}
        >
          <label className="flex-1">
            <span className={LABEL}>CARD NAME</span>
            <input
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Seashell from De Haan"
              className="mt-1.5 w-full rounded-[10px] bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent"
              style={{ border: "1px solid var(--input)" }}
            />
          </label>
          <label className="flex-1">
            <span className={LABEL}>WHAT IS THE OBJECT?</span>
            <input
              value={object}
              onChange={(e) => setObject(e.target.value)}
              placeholder="The frame on her bedside table"
              className="mt-1.5 w-full rounded-[10px] bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent"
              style={{ border: "1px solid var(--input)" }}
            />
          </label>
          <PrimaryPill type="submit" disabled={!label.trim() || create.isPending}>
            {create.isPending ? "Saving…" : "Save"}
          </PrimaryPill>
        </form>
      )}

      {/*
        The same false-empty as the undo door, and the same fix (M180, F70).
        "No NFC cards registered yet." on a failed load tells an admin that
        the cards do not exist — so an admin who has just removed one could
        read it as having lost them all, or register a card that is already
        registered. `listState` cannot reach "empty" from a failure.
      */}
      {cardsState === "loading" && (
        <p style={{ color: "rgba(var(--ink-cream),.6)" }}>Loading…</p>
      )}

      {cardsState === "error" && (
        <div className="mt-10 flex flex-col items-center gap-4">
          <p className="text-center" style={{ color: "rgba(var(--ink-cream),.6)" }}>
            The cards could not be loaded, so we cannot say which are registered.
          </p>
          <button
            type="button"
            onClick={() => void queryClient.invalidateQueries({ queryKey: ["nfc-cards"] })}
            className="rounded-full px-5 py-2.5 text-[13px]"
            style={{ border: "1px solid rgba(var(--ink),.16)", color: "rgba(var(--ink-cream),.85)" }}
          >
            Try again
          </button>
        </div>
      )}

      {cardsState === "empty" && (
        <p className="mt-10 text-center" style={{ color: "rgba(var(--ink-cream),.6)" }}>
          No NFC cards registered yet.
        </p>
      )}

      <div
        className="scroll-thin ring-room grid min-h-0 flex-1 content-start grid-cols-1 gap-3.5 overflow-y-auto pb-2 pr-1 md:grid-cols-2 xl:grid-cols-3"
        style={{ gridAutoRows: "262px" }}
      >
        {rows.map((card: NfcCard, i) => {
          const ordinal = `CARD ${String(i + 1).padStart(2, "0")}`;
          const isLinking = linking === card.id;

          /*
            The bottom-right slot. The frame writes "Used Tuesday" there, but
            nothing records a card being touched to the reader — so it carries
            what the registry really knows: the object the card lives on, or
            who linked it.
          */
          const aside = card.linked_object ?? (card.linker ? `Linked by ${card.linker.name}` : null);

          // ── Orange-bordered: a channel is being chosen right now ──
          if (isLinking) {
            return (
              <div
                key={card.id}
                data-mission-anchor
                className="box-border flex flex-col rounded-[22px] px-[22px] py-5"
                style={{ background: "rgba(var(--ink),.045)", border: "1.5px solid rgba(200,121,65,.65)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-[9px]">
                    <WaveIcon color="var(--accent-soft)" />
                    <span className={`${CAPS} tracking-[0.14em]`} style={{ color: "rgba(var(--ink-cream),.55)" }}>
                      {ordinal}
                    </span>
                  </span>
                  <span
                    className="inline-flex items-center gap-[7px] rounded-full px-[11px] py-1.5 font-mono text-[9px] font-medium tracking-[0.1em]"
                    style={{ background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }}
                  >
                    <span className="h-[5px] w-[5px] rounded-full" style={{ background: "var(--accent-soft)" }} />
                    LINKING
                  </span>
                </div>
                <div className="mt-3 truncate text-[22px] font-light italic leading-[1.25]" style={{ color: "var(--cream)" }}>
                  "{card.label}"
                </div>
                {picker(card)}
              </div>
            );
          }

          // ── Cream: linked and working ──
          if (card.channel_id) {
            return (
              <div
                key={card.id}
                className={`box-border flex flex-col rounded-[22px] px-[22px] py-5 ${missionMode ? "mission-rest" : ""}`}
                style={{ background: "#efeae2", color: "var(--on-cream)", boxShadow: "0 14px 30px rgba(0,0,0,.3)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-[9px]">
                    <WaveIcon color="#1A1917" />
                    <span className={`${CAPS} tracking-[0.14em]`} style={{ color: "rgba(26,25,23,.55)" }}>
                      {ordinal}
                      {card.tag_code ? ` · #${card.tag_code}` : ""}
                    </span>
                  </span>
                  {cardMenu(card, true)}
                </div>

                <div className="flex min-h-0 flex-1 items-center">
                  <span className="line-clamp-2 text-[26px] font-light italic leading-[1.25]" style={{ color: "#1A1917" }}>
                    "{card.label}"
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span
                    className="truncate rounded-full px-[13px] py-2 font-mono text-[11px] font-medium leading-none"
                    style={{ background: "rgba(0,0,0,.08)", color: "#1A1917" }}
                  >
                    → CH {String(card.channel?.number ?? 0).padStart(2, "0")} · {card.channel?.title}
                  </span>
                  {aside && (
                    <span className="truncate text-[11px]" style={{ color: "rgba(26,25,23,.5)" }}>
                      {aside}
                    </span>
                  )}
                </div>
              </div>
            );
          }

          // ── Dashed: registered but spare ──
          return (
            <div
              key={card.id}
              className={`relative box-border flex flex-col items-center justify-center gap-3 rounded-[22px] px-[22px] py-5 text-center ${
                missionMode ? "mission-target mission-lift" : ""
              }`}
              style={missionMode ? undefined : { border: "1px dashed rgba(var(--ink),.22)" }}
            >
              {/* A spare card can still be removed — the registry's row is
                  the only thing holding it (F36's missing half). */}
              <span className="absolute right-[18px] top-4">{cardMenu(card, false)}</span>
              <span className={`${CAPS} tracking-[0.14em]`} style={{ color: "rgba(var(--ink-cream),.45)" }}>
                {ordinal} — SPARE
                {card.tag_code ? ` · #${card.tag_code}` : ""}
              </span>
              <span className="max-w-[260px] text-[15px] font-light italic leading-[1.4]" style={{ color: "var(--cream)" }}>
                "{card.label}"
              </span>
              <span className="max-w-[260px] text-[13px] leading-[1.5]" style={{ color: "rgba(var(--ink-cream),.6)" }}>
                Not linked yet. Pick a channel and {who} can open it by touch.
              </span>
              <button
                type="button"
                onClick={() => setLinking(card.id)}
                className="pressable rounded-full px-[18px] py-[11px] text-[12px] font-medium leading-none"
                style={{ border: "1px solid rgba(var(--ink),.16)", color: "rgba(var(--ink-cream),.85)" }}
              >
                Link to a channel
              </button>
            </div>
          );
        })}
      </div>
    </PageFrame>
  );
}
