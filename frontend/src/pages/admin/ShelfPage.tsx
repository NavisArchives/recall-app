import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { useChannels, useNfcCards, useScreenState } from "@/hooks/useAdminData";
import { MobileShelf } from "@/mobile/MobileShelf";
import { useIsMobile } from "@/mobile/useIsMobile";
import { ChannelTile } from "@/components/admin/ChannelTile";
import { PageHeader, PrimaryPill, SearchField } from "@/components/admin/kit";

type Filter = "all" | "albums" | "videos" | "no-nfc";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "albums", label: "Albums" },
  { key: "videos", label: "Videos" },
  { key: "no-nfc", label: "No NFC" },
];

/** Every memory in the archive, and the one place a new one is started. */
export function ShelfPage() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileShelf /> : <ShelfDesktop />;
}

function ShelfDesktop() {

  const { isAdmin } = useAuth();
  const { subjectName } = useDisplay();
  const subject = subjectName?.trim() || null;
  const { data: channels, isLoading } = useChannels();
  const { data: cards } = useNfcCards();
  const { data: screen } = useScreenState();

  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const carded = useMemo(
    () => new Set((cards ?? []).map((c) => c.channel_id).filter(Boolean) as string[]),
    [cards]
  );

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (channels ?? []).filter((channel) => {
      if (filter === "albums" && channel.content_type !== "album") return false;
      if (filter === "videos" && channel.content_type !== "video") return false;
      if (filter === "no-nfc" && carded.has(channel.id)) return false;
      if (!term) return true;
      return (
        channel.title.toLowerCase().includes(term) ||
        String(channel.number).padStart(2, "0").includes(term)
      );
    });
  }, [channels, search, filter, carded]);

  const all = channels ?? [];
  const photographs = all.reduce((n, c) => n + (c.photo_count ?? c.media_count ?? 0), 0);

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden pb-[30px] pt-2">
      <PageHeader
        title="Memory Shelf"
        subtitle={
          <>
            {subject ? `${subject}'s archive` : "This archive"} · {all.length}{" "}
            {all.length === 1 ? "channel" : "channels"} · {photographs}{" "}
            {photographs === 1 ? "photograph" : "photographs"} · {carded.size} card-linked
          </>
        }
        actions={
          <>
            <SearchField placeholder="Find a channel…" value={search} onChange={setSearch} />
            <PrimaryPill onClick={() => navigate("/admin/create-channel")}>
              + New channel
            </PrimaryPill>
          </>
        }
      />

      {/* The filters stay: 20a draws the shelf, not the ways of narrowing it,
          and dropping them would cost a family with forty channels the only
          way to find one. */}
      <div className="flex flex-none flex-wrap items-center gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setFilter(option.key)}
            className="rounded-full px-4 py-2 text-[12px]"
            style={
              filter === option.key
                ? { background: "var(--cream)", color: "var(--on-cream)", fontWeight: 500 }
                : { border: "1px solid rgba(255,255,255,.14)", color: "rgba(242,241,238,.7)" }
            }
          >
            {option.label}
          </button>
        ))}
        {isAdmin && (
          <Link
            to="/admin/channels/deleted"
            className="ml-auto font-mono text-[11px]"
            style={{ color: "rgba(242,241,238,.5)" }}
          >
            Recently deleted →
          </Link>
        )}
      </div>

      {isLoading && <p style={{ color: "rgba(242,241,238,.6)" }}>Loading…</p>}

      {!isLoading && (
        <div
          className="scroll-thin ring-room grid min-h-0 flex-1 grid-cols-3 gap-4 overflow-y-auto pb-2 pr-1"
          style={{ gridAutoRows: "minmax(210px, 1fr)" }}
        >
          {rows.map((channel) => (
            <ChannelTile
              key={channel.id}
              channel={channel}
              to={`/admin/channels/${channel.id}/edit`}
              live={screen?.current_channel_number === channel.number}
              linked={carded.has(channel.id)}
            />
          ))}

          {rows.length === 0 && (
            <p className="col-span-3 py-10 text-center" style={{ color: "rgba(242,241,238,.6)" }}>
              No channel matches that.
            </p>
          )}
        </div>
      )}
    </div>
  );

}
