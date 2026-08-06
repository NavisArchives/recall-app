import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useNfcCards, useScreenState } from "@/hooks/useAdminData";
import { MobileShelf } from "@/mobile/MobileShelf";
import { useIsMobile } from "@/mobile/useIsMobile";
import { ShelfCard, NewChannelCard, type ScreenBadge } from "@/components/admin/ShelfCard";
import { useNavigate } from "react-router-dom";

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

  const { profile, isAdmin } = useAuth();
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

  const badgeFor = (number: number): ScreenBadge => {
    if (screen?.current_channel_number === number) return "live";
    if (!screen?.current_channel_number && screen?.last_channel_number === number) return "last";
    return null;
  };

  return (
    <div className="flex h-full min-h-0 flex-col pt-5">
      <div className="flex flex-wrap items-center gap-4">
        <div
          className="flex h-[42px] min-w-[240px] flex-1 items-center gap-2.5 rounded-[10px] px-4"
          style={{ border: "1px solid rgba(255,255,255,.18)" }}
        >
          <Search className="h-4 w-4 flex-none text-fg-faint" aria-hidden />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search memories…"
            aria-label="Search memories"
            className="w-full bg-transparent text-sm outline-none placeholder:text-fg-faint"
          />
        </div>

        <div className="flex gap-2">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className="rounded-full px-4 py-2 text-[13px] transition-colors"
              style={
                filter === option.key
                  ? { background: "rgba(255,255,255,.1)", color: "var(--fg)" }
                  : { border: "1px solid rgba(255,255,255,.16)", color: "var(--fg-muted)" }
              }
            >
              {option.label}
            </button>
          ))}
        </div>

        {isAdmin && (
          <Link
            to="/admin/channels/deleted"
            className="font-mono text-xs text-fg-faint hover:text-accent"
          >
            Deleted channels →
          </Link>
        )}

        <Link
          to="/admin/create-channel"
          className="pressable rounded-full px-[22px] py-[11px] text-sm font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          + Create channel
        </Link>
      </div>

      {isLoading && <p className="mt-8 text-fg-muted">Loading…</p>}

      {!isLoading && (
        <div className="scroll-thin ring-room mt-6 grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(186px,1fr))] gap-6 overflow-y-auto pb-8 pr-1" style={{ alignContent: "start" }}>
          {rows.map((channel) => (
            <ShelfCard
              key={channel.id}
              channel={channel}
              badge={badgeFor(channel.number)}
              canEdit={isAdmin || channel.created_by === profile?.id}
              // Every card opens the channel. Whether it opens as an editor
              // or as a viewer is the channel screen's business, not the
              // shelf's — and a locked one is still worth looking at.
              onOpen={() => navigate(`/admin/edit-channel/${channel.id}`)
              }
            />
          ))}
          {filter === "all" && !search && <NewChannelCard />}
        </div>
      )}

      {!isLoading && rows.length === 0 && (search || filter !== "all") && (
        <p className="mt-8 text-fg-muted">Nothing matches that.</p>
      )}

    </div>
  );
}
