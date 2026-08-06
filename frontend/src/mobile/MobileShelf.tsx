import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useChannels, usePeople, useScreenState } from "@/hooks/useAdminData";
import { useMobileUI } from "./MobileShell";
import { Sheet, SheetCancel } from "./Sheet";
import { ShelfCardFull, NewChannelCard } from "./ShelfCardFull";
import type { Channel } from "@/types";

/*
 * The Memory Shelf on a phone (wireframes-mobile.md, Part 2; frame 16b).
 *
 * A 2-across grid, scrolling vertically, "New channel" first. Tapping a card
 * does not navigate — it asks. The sheet's first row is the 90% case: add
 * memories, straight to the photos, skipping the edit page entirely. There is
 * no "view" row anywhere; the phone is not a viewer — her screen is.
 */

const LABEL = "font-mono text-[10px] tracking-[0.16em] text-fg-faint";

export function MobileShelf() {
  const navigate = useNavigate();
  const { isAdmin, profile } = useAuth();
  const { openAdd } = useMobileUI();
  const { data: channels } = useChannels();
  const { data: people } = usePeople();
  const { data: screen } = useScreenState();
  const [sheet, setSheet] = useState<Channel | null>(null);

  const liveNumber = screen?.current_channel_number ?? null;
  const rows = channels ?? [];

  const creatorOf = useMemo(() => {
    const byId = new Map((people ?? []).map((p) => [p.id, p.name]));
    return (channel: Channel) =>
      (channel.created_by && byId.get(channel.created_by)) || "someone else";
  }, [people]);

  const canEdit = (channel: Channel) =>
    isAdmin || channel.created_by === profile?.id;

  return (
    /*
     * Clear of the tab bar and the raised + that overlaps it — the same
     * clearance M60 gave the Missions list. `pb-8` left the last card's
     * title sitting under the button.
     */
    <div
      className="px-[22px] pt-2.5"
      style={{ paddingBottom: "calc(96px + env(safe-area-inset-bottom))" }}
    >
      <p className={`${LABEL} mb-3.5`}>
        MEMORY SHELF — {rows.length} CHANNEL{rows.length === 1 ? "" : "S"}
      </p>

      <div className="grid grid-cols-2 gap-3">
        {/*
          New channel first, in the same footprint as a real card so the grid
          stays even (M65).
        */}
        <NewChannelCard
          onPress={() => openAdd({ kind: "new" })}
          className="aspect-[3/4] w-full"
        />

        {rows.map((channel) => (
          /*
            The same card the overview uses, laid out for this container: the
            strip sizes it 150×200, the grid gives it half a row and keeps the
            shape with `aspect-[3/4]` (M65).

            Pressing still asks rather than navigates — the Shelf tab's rule
            (M49): the sheet's first row is the 90% case, straight to adding
            memories. Only the card's look changed here.
          */
          <ShelfCardFull
            key={channel.id}
            channel={channel}
            live={channel.number === liveNumber}
            locked={!canEdit(channel)}
            onPress={() => setSheet(channel)}
            className="aspect-[3/4] w-full"
          />
        ))}
      </div>

      {sheet && (
        <Sheet open onClose={() => setSheet(null)}>
          <div className="mb-[18px] flex items-baseline gap-2.5">
            <span className="min-w-0 flex-1 truncate text-[17px] font-medium">
              {sheet.title}
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-fg-faint">
              CHANNEL {String(sheet.number).padStart(2, "0")}
            </span>
          </div>

          {canEdit(sheet) ? (
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const channel = sheet;
                  setSheet(null);
                  openAdd(channel);
                }}
                className="flex h-[54px] items-center gap-3.5 rounded-[16px] bg-accent px-[18px] text-[15px] font-medium text-accent-foreground"
              >
                <Plus className="h-[18px] w-[18px]" /> Add memories
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = sheet.id;
                  setSheet(null);
                  navigate(`/admin/edit-channel/${id}`);
                }}
                className="flex h-[54px] items-center gap-3.5 rounded-[16px] border px-[18px] text-[15px]"
                style={{ borderColor: "rgba(255,255,255,.22)" }}
              >
                <Pencil className="h-4 w-4" /> Edit details
              </button>
            </div>
          ) : (
            // Cards they cannot touch still show; the sheet simply says why
            // there is nothing to press.
            <p className="py-2 text-[13px] leading-[1.55] text-fg-muted">
              Created by {creatorOf(sheet)} — only they can add to it.
            </p>
          )}

          <div className="mt-1.5">
            <SheetCancel onClose={() => setSheet(null)} />
          </div>
        </Sheet>
      )}
    </div>
  );
}
