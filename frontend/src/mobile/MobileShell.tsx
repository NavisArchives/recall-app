import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Home, LayoutGrid, Plus, Target, MoreHorizontal } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useScreenState } from "@/hooks/useAdminData";
import { useWorkspaceBackdrop, useWorkspaceTheme } from "@/lib/useWorkspaceTheme";
import { thumb } from "@/lib/thumb";
import { MobileProfileChip } from "./MobileProfileChip";
import { PaymentNotice } from "@/components/admin/PaymentNotice";
import { TABS } from "@/components/admin/TabNav";
import { Sheet, SheetCancel } from "./Sheet";
import { AddFlow, type AddTarget } from "./AddFlow";
import type { Channel } from "@/types";
import { Wordmark } from "@/components/Wordmark";

/*
 * The phone shell (wireframes-mobile.md, Part 1; frames 16a and 16g).
 *
 * A slim header, a screen that scrolls like any phone page, and a five-item
 * bottom nav whose centre is the reason the app is on this phone at all: Add,
 * raised and amber. The desktop's clock is gone — the phone's status bar has
 * one — and the sidebar's content lives in Overview now.
 *
 * The desktop's "frame never scrolls" law does not apply here. That law
 * belongs to Christine's display alone.
 */

interface MobileUI {
  /** Open the Add flow — optionally already scoped to a channel. */
  openAdd: (target?: AddTarget | Channel) => void;
}

const MobileUIContext = createContext<MobileUI>({ openAdd: () => {} });
export const useMobileUI = () => useContext(MobileUIContext);

/** The four main destinations; everything else lives behind More. */
const MAIN = ["/admin", "/admin/shelf", "/admin/missions"];

/** Destinations that exist as pages but were never desktop tabs. */
const EXTRA: { to: string; label: string; adminOnly?: boolean }[] = [
  { to: "/admin/activity", label: "Activity" },
  { to: "/admin/channels/deleted", label: "Recently deleted", adminOnly: true },
];

export interface MoreDestination {
  to: string;
  label: string;
}

/**
 * Everything behind More, in one place.
 *
 * The sheet and the Overview's tile grid both read this, so the two can
 * never disagree about what the phone can reach. It obeys the desktop's
 * rule exactly: a destination someone's role cannot open is absent, not
 * dimmed — a co-author's list is simply shorter.
 */
export function moreDestinations(isAdmin: boolean): MoreDestination[] {
  return [...TABS.filter((t) => !MAIN.includes(t.to)), ...EXTRA]
    .filter((t) => isAdmin || !t.adminOnly)
    .map(({ to, label }) => ({ to, label }));
}

/**
 * How much room every mobile page leaves for the nav.
 *
 * The bar itself, plus the raised button's overhang, plus whatever the phone
 * reserves at the bottom. Defined once and applied on the shell's scroller —
 * per-page copies drift, and the overview proved it by being forgotten.
 */
export const NAV_CLEARANCE = "calc(104px + env(safe-area-inset-bottom))";

export function MobileShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [add, setAdd] = useState<{ open: boolean; target?: AddTarget }>({ open: false });
  const [compact, setCompact] = useState(false);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLElement | null>(null);
  const lensRef = useRef<HTMLSpanElement | null>(null);
  const lensReadyRef = useRef(false);
  const lastScrollYRef = useRef(0);

  const openAdd = (target?: AddTarget | Channel) =>
    setAdd({
      open: true,
      target:
        target && "id" in target
          ? { kind: "channel", channel: target as Channel }
          : (target as AddTarget | undefined),
    });

  const more = moreDestinations(isAdmin);
  const onMoreRoute = more.some(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  );
  const moreActive = moreOpen || onMoreRoute;

  const positionLens = useCallback((animate: boolean) => {
    const nav = pillRef.current;
    const lens = lensRef.current;
    if (!nav || !lens) return;
    const hit = nav.querySelector<HTMLElement>('[data-active="true"]');
    const activeEl = hit?.closest<HTMLElement>(".recall-floating-tab") ?? hit;
    if (!activeEl || activeEl.offsetWidth === 0) {
      lens.hidden = true;
      return;
    }
    lens.hidden = false;
    lens.classList.toggle("is-still", !animate);
    lens.style.setProperty("--lens-w", `${activeEl.offsetWidth}px`);
    lens.style.setProperty("--lens-x", `${activeEl.offsetLeft}px`);
    lensReadyRef.current = true;
  }, []);

  useLayoutEffect(() => {
    const animate = lensReadyRef.current;
    const raf = requestAnimationFrame(() => positionLens(animate));
    return () => cancelAnimationFrame(raf);
  }, [location.pathname, moreActive, positionLens]);

  useEffect(() => {
    const nav = pillRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => positionLens(false));
    ro.observe(nav);
    return () => ro.disconnect();
  }, [positionLens]);

  useEffect(() => {
    setCompact(false);
    lastScrollYRef.current = 0;
    scrollerRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setCompact(false);
      return;
    }
    const y = el.scrollTop;
    const delta = y - lastScrollYRef.current;
    lastScrollYRef.current = y;
    if (y < 24) setCompact(false);
    else if (delta > 8) setCompact(true);
    else if (delta < -8) setCompact(false);
  }, []);

  const { frosted, attrs: themeAttrs } = useWorkspaceTheme();
  const chosenBackdrop = useWorkspaceBackdrop();
  const { data: channels } = useChannels();
  const { data: screen } = useScreenState();
  const activeNumber = screen?.current_channel_number ?? screen?.last_channel_number ?? null;
  const pickedCover =
    chosenBackdrop !== "auto"
      ? channels?.find((c) => c.id === chosenBackdrop && c.cover_url)?.cover_url ?? null
      : null;
  const rawBackdrop =
    pickedCover ??
    channels?.find((c) => c.number === activeNumber && c.cover_url)?.cover_url ??
    channels?.find((c) => c.number === 3 && c.cover_url)?.cover_url ??
    channels?.find((c) => c.cover_url)?.cover_url ??
    null;
  const backdropUrl = frosted ? (thumb(rawBackdrop, 320) ?? rawBackdrop) : null;

  return (
    <MobileUIContext.Provider value={{ openAdd }}>
      <div
        {...themeAttrs}
        /* `mobile-shell` scopes the phone's corner radii and date-field
           rules in index.css to this tree alone. */
        className="mobile-shell admin-contrast relative flex h-dvh flex-col overflow-hidden"
        /* clip, not just hidden: the blurred backdrop bleeds 48px past the
           edges, and a hidden-overflow box can still be scrolled by focus —
           tapping a button slid the whole shell sideways. Browsers without
           `clip` keep the class's `hidden`. */
        style={{ background: "var(--ground)", overflow: "clip" }}
      >
        {frosted && backdropUrl && (
          <div
            aria-hidden
            className="ws-backdrop"
            style={{ backgroundImage: `url("${backdropUrl}")` }}
          />
        )}
        {frosted && <div aria-hidden className="ws-scrim" />}

        {/* Centred vertically, quiet, and no taller than it needs to be —
            a product's masthead, not a prototype's banner. */}
        <header
          className="relative z-10 flex flex-none items-center justify-between px-[22px] pb-2.5"
          style={{
            paddingTop: "calc(10px + env(safe-area-inset-top))",
            minHeight: 52,
          }}
        >
          <div className="flex items-baseline gap-2">
            <Wordmark size={16} />
            <span className="hidden text-[11px] font-light italic text-fg-faint min-[360px]:inline">
              A living archive
            </span>
          </div>
          <MobileProfileChip />
        </header>

        <div className="relative z-10 flex-none">
          <PaymentNotice />
        </div>

        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="scroll-thin relative z-10 min-h-0 flex-1 overflow-y-auto px-[22px] pt-2.5"
          style={{ paddingBottom: NAV_CLEARANCE }}
        >
          <Outlet />
        </div>

        {/* Floating Apple Liquid Glass navigation capsule + detached warm-orange Add orb */}
        <div className={`recall-floating-dock${compact ? " is-compact" : ""}`}>
          <nav ref={pillRef} aria-label="Workspace navigation" className="recall-floating-pill">
            <span ref={lensRef} aria-hidden className="recall-floating-lens is-still" hidden />

            <NavLink to="/admin" end className="recall-floating-tab">
              {({ isActive }) => (
                <Tab
                  icon={<Home className="h-[20px] w-[20px]" strokeWidth={isActive && !moreOpen ? 2.2 : 1.85} />}
                  label="Overview"
                  active={isActive && !moreOpen}
                />
              )}
            </NavLink>

            <NavLink to="/admin/shelf" className="recall-floating-tab">
              {({ isActive }) => (
                <Tab
                  icon={<LayoutGrid className="h-[20px] w-[20px]" strokeWidth={isActive && !moreOpen ? 2.2 : 1.85} />}
                  label="Shelf"
                  active={isActive && !moreOpen}
                />
              )}
            </NavLink>

            <NavLink to="/admin/missions" className="recall-floating-tab">
              {({ isActive }) => (
                <Tab
                  icon={<Target className="h-[20px] w-[20px]" strokeWidth={isActive && !moreOpen ? 2.2 : 1.85} />}
                  label="Missions"
                  active={isActive && !moreOpen}
                />
              )}
            </NavLink>

            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="recall-floating-tab"
              data-active={moreActive ? "true" : undefined}
              aria-expanded={moreOpen}
            >
              <Tab
                icon={<MoreHorizontal className="h-[20px] w-[20px]" strokeWidth={moreActive ? 2.2 : 1.85} />}
                label="More"
                active={moreActive}
              />
            </button>
          </nav>

          <button
            type="button"
            onClick={() => openAdd()}
            aria-label="Add memories"
            className="recall-floating-add"
          >
            <Plus className="h-6 w-6" strokeWidth={2.4} />
          </button>
        </div>

        {/*
          THE SHEETS LIVE INSIDE THE THEMED ROOT (owner, 21 Sep 2026: "it's
          not themed"). They used to be siblings of the div above, outside
          the element that carries `data-ws-theme` — so a family that had
          chosen paper got a paper workspace with a near-black More sheet
          and a near-black Add sheet rising out of it, amber and all. A
          fixed-position element does not care where it sits in the tree
          for layout; it cares very much for the cascade.
        */}
        <Sheet open={moreOpen} onClose={() => setMoreOpen(false)}>
        <div className="flex flex-col">
          {more.map((item, i) => (
            <button
              key={item.to}
              type="button"
              onClick={() => {
                setMoreOpen(false);
                navigate(item.to);
              }}
              className="flex h-[54px] items-center text-left text-[15px]"
              style={{
                borderBottom:
                  i < more.length - 1 ? "1px solid rgba(var(--ink),.08)" : undefined,
              }}
            >
              {item.label}
            </button>
          ))}
          <div className="mt-1.5">
            <SheetCancel onClose={() => setMoreOpen(false)} />
          </div>
        </div>
      </Sheet>

        {add.open && (
          <AddFlow target={add.target} onClose={() => setAdd({ open: false })} />
        )}
      </div>
    </MobileUIContext.Provider>
  );
}

function Tab({
  icon,
  label,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <span
      data-active={active ? "true" : undefined}
      className="flex h-full w-full flex-col items-center justify-center gap-0.5"
      style={{ color: active ? "#ffffff" : "rgba(255, 255, 255, 0.62)" }}
    >
      <span className="recall-floating-icon">{icon}</span>
      <span className="recall-floating-label">{label}</span>
    </span>
  );
}
