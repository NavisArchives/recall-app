import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import type { Author } from "@/types";

const ACTIVE_PILL: React.CSSProperties = {
  background: "rgba(var(--accent-channels), 0.22)",
  border: "1px solid rgba(var(--accent-channels), 0.45)",
  color: "var(--cream)",
};

/**
 * Single-line frosted filter & action rail for Memory Shelf:
 * Left: Type dropdown, Decade dropdown, Added-by avatars (all in one row).
 * Right: Search field + Primary action passed via `trailing`.
 */
export function FilterRail<T extends string>({
  filter,
  onFilter,
  filters,
  addedBy,
  onAddedBy,
  decade,
  onDecade,
  people,
  decades,
  peopleUnread = false,
  onReset,
  trailing,
}: {
  filter: T;
  onFilter: (next: T) => void;
  filters: { key: T; label: string }[];
  addedBy: string;
  onAddedBy: (next: string) => void;
  decade: string;
  onDecade: (next: string) => void;
  people: Author[];
  decades: number[];
  showing?: number;
  totalCount?: number;
  countsUnknown?: boolean;
  peopleUnread?: boolean;
  onReset: () => void;
  trailing?: React.ReactNode;
}) {
  const [openMenu, setOpenMenu] = useState<"type" | "decade" | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointer = (e: PointerEvent) => {
      if (railRef.current && !railRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const narrowed = filter !== "all" || addedBy !== "anyone" || decade !== "any";

  const currentTypeLabel =
    filter === "all"
      ? "All types"
      : (filters.find((f) => f.key === filter)?.label ?? "All types");

  const decadeOptions = [
    { value: "any", label: "Any decade" },
    ...decades.map((d) => ({ value: String(d), label: `${d}s` })),
  ];
  const currentDecadeLabel =
    decadeOptions.find((o) => o.value === decade)?.label ?? "Any decade";

  return (
    <div
      ref={railRef}
      className="flex flex-none flex-wrap items-center justify-between gap-3"
    >
      {/* Left: Type dropdown, Decade dropdown, Added by */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* TYPE dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === "type" ? null : "type"))}
            aria-haspopup="listbox"
            aria-expanded={openMenu === "type"}
            aria-label="Filter by type"
            className="ws-chip inline-flex h-[40px] items-center gap-2.5 rounded-full pl-4 pr-3.5 text-[13px] font-medium leading-none transition-colors"
            style={
              filter !== "all" || openMenu === "type"
                ? {
                    border: "1px solid rgba(var(--accent-channels), 0.55)",
                    color: "var(--cream)",
                  }
                : { color: "rgba(var(--ink-cream),.88)" }
            }
          >
            <span>{currentTypeLabel}</span>
            <ChevronDown
              size={13}
              aria-hidden
              className="transition-transform duration-150"
              style={{
                color: openMenu === "type" ? "var(--accent-soft)" : "var(--fg-soft)",
                transform: openMenu === "type" ? "rotate(180deg)" : undefined,
              }}
            />
          </button>

          {openMenu === "type" && (
            <div
              role="listbox"
              aria-label="Filter by type"
              className="ws-glass-bar absolute left-0 top-[calc(100%+8px)] z-40 min-w-[176px] rounded-[16px] p-1.5"
            >
              {filters.map((option) => {
                const selected = option.key === filter;
                const label = option.key === "all" ? "All types" : option.label;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onFilter(option.key);
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] transition-colors hover:bg-white/10"
                    style={{
                      color: selected ? "var(--cream)" : "rgba(var(--ink-cream),.8)",
                      background: selected ? "rgba(var(--accent-channels), 0.2)" : undefined,
                    }}
                  >
                    <span>{label}</span>
                    {selected && (
                      <Check size={13} style={{ color: "var(--accent-soft)" }} aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* DECADE dropdown */}
        {decades.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "decade" ? null : "decade"))}
              aria-haspopup="listbox"
              aria-expanded={openMenu === "decade"}
              aria-label="Filter by decade"
              className="ws-chip inline-flex h-[40px] items-center gap-2.5 rounded-full pl-4 pr-3.5 text-[13px] font-medium leading-none transition-colors"
              style={
                decade !== "any" || openMenu === "decade"
                  ? {
                      border: "1px solid rgba(var(--accent-channels), 0.55)",
                      color: "var(--cream)",
                    }
                  : { color: "rgba(var(--ink-cream),.88)" }
              }
            >
              <span>{currentDecadeLabel}</span>
              <ChevronDown
                size={13}
                aria-hidden
                className="transition-transform duration-150"
                style={{
                  color: openMenu === "decade" ? "var(--accent-soft)" : "var(--fg-soft)",
                  transform: openMenu === "decade" ? "rotate(180deg)" : undefined,
                }}
              />
            </button>

            {openMenu === "decade" && (
              <div
                role="listbox"
                aria-label="Filter by decade"
                className="ws-glass-bar absolute left-0 top-[calc(100%+8px)] z-40 min-w-[172px] rounded-[16px] p-1.5"
              >
                {decadeOptions.map((opt) => {
                  const selected = opt.value === decade;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onDecade(opt.value);
                        setOpenMenu(null);
                      }}
                      className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] transition-colors hover:bg-white/10"
                      style={{
                        color: selected ? "var(--cream)" : "rgba(var(--ink-cream),.8)",
                        background: selected ? "rgba(var(--accent-channels), 0.2)" : undefined,
                      }}
                    >
                      <span>{opt.label}</span>
                      {selected && (
                        <Check size={13} style={{ color: "var(--accent-soft)" }} aria-hidden />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ADDED BY avatars */}
        {!peopleUnread && people.length > 0 && (
          <div className="flex items-center gap-1.5 pl-1">
            <button
              type="button"
              onClick={() => onAddedBy("anyone")}
              className="ws-chip h-[40px] rounded-full px-4 text-[13px] font-medium leading-none transition-colors"
              style={
                addedBy === "anyone"
                  ? ACTIVE_PILL
                  : { color: "rgba(var(--ink-cream),.75)" }
              }
            >
              Anyone
            </button>
            {people.map((person) => (
              <AvatarChip
                key={person.id}
                person={person}
                active={addedBy === person.id}
                onClick={() => onAddedBy(addedBy === person.id ? "anyone" : person.id)}
              />
            ))}
          </div>
        )}

        {narrowed && (
          <button
            type="button"
            onClick={onReset}
            className="ml-1 text-[12px] font-medium transition-opacity hover:opacity-80"
            style={{ color: "var(--accent-soft)" }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Right: Search + New channel on the same single line */}
      {trailing && <div className="flex items-center gap-2.5">{trailing}</div>}
    </div>
  );
}

function AvatarChip({
  person,
  active,
  onClick,
}: {
  person: Author;
  active: boolean;
  onClick: () => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Added by ${person.name}`}
      aria-pressed={active}
      title={person.name}
      className="flex h-[36px] w-[36px] items-center justify-center rounded-full transition-transform hover:scale-105"
      style={{
        boxShadow: active ? "0 0 0 2px var(--accent)" : "0 0 0 1px rgba(var(--ink),.18)",
        opacity: active ? 1 : 0.82,
      }}
    >
      {person.profile_picture_url && !failed ? (
        <img
          src={person.profile_picture_url}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <InitialsAvatar name={person.name} size={34} />
      )}
    </button>
  );
}
