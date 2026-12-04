import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { MonitorSmartphone, Settings } from "lucide-react";
import { MobileShell } from "@/mobile/MobileShell";
import { useIsMobile } from "@/mobile/useIsMobile";
import { TopNav } from "@/components/admin/TopNav";
import { ProfileSwitcher } from "@/components/admin/ProfileSwitcher";
import { HeaderBell } from "@/components/admin/HeaderBell";
import { PaymentNotice } from "@/components/admin/PaymentNotice";
import { useAuth } from "@/context/AuthContext";
import { useChannels, useScreenState } from "@/hooks/useAdminData";
import { useWorkspaceBackdrop, useWorkspaceTheme } from "@/lib/useWorkspaceTheme";
import { preloadRoute, preloadWorkspaceChunks } from "@/lib/preload";
import { api } from "@/lib/api";
import { thumb } from "@/lib/thumb";
import { Wordmark } from "@/components/Wordmark";

/**
 * The frame every management screen sits in: a thin bar naming the app, a
 * fixed column of identity on the left, and the tabbed workspace.
 *
 * Unlike Christine's display — which is a fixed pane the size of the wall
 * it hangs on — this is a web application read up close, so the workspace
 * scrolls. The kiosk's no-scroll rule stays where it belongs.
 */
export function AdminLayout() {
  // Below 1024px the desktop frame — fixed sidebar, tab row, never-scrolling
  // workspace — hands over to the phone shell (wireframes-mobile.md, Part 1).
  // The branch calls no hooks after it, and neither branch's body runs the
  // other's hooks: crossing the breakpoint must not change the hook count.
  const isMobile = useIsMobile();
  return isMobile ? <MobileShell /> : <AdminLayoutDesktop />;
}

function AdminLayoutDesktop() {
  const { isAdmin } = useAuth();
  const { frosted, attrs: themeAttrs } = useWorkspaceTheme();
  const chosenBackdrop = useWorkspaceBackdrop();
  const location = useLocation();
  const asking = location.pathname.startsWith("/admin/ask");
  const queryClient = useQueryClient();
  const { data: channels } = useChannels();
  const { data: screen } = useScreenState();

  // Warm lazy workspace chunks and all core queries immediately so switching tabs is instant.
  useEffect(() => {
    const cancelChunks = preloadWorkspaceChunks();
    const opts = { staleTime: 120_000 };
    void queryClient.prefetchQuery({ queryKey: ["channels"], queryFn: () => api.get("/channels"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["people"], queryFn: () => api.get("/people"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["missions"], queryFn: () => api.get("/missions"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["nfc-cards"], queryFn: () => api.get("/nfc-cards"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["settings"], queryFn: () => api.get("/settings"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["streams", "content"], queryFn: () => api.get("/streams/content"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["streams", "engagement"], queryFn: () => api.get("/streams/engagement"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["streams", "device"], queryFn: () => api.get("/streams/device"), ...opts });
    void queryClient.prefetchQuery({ queryKey: ["streams", "people"], queryFn: () => api.get("/streams/people"), ...opts });
    return () => {
      cancelChunks();
    };
  }, [queryClient]);

  // Always use a lightweight 320px thumbnail for the atmospheric blurred photo
  // backdrop so it loads in <30 KB and never competes with API calls or GPU fps.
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
    <div
      {...themeAttrs}
      className="admin-contrast relative flex h-dvh flex-col overflow-hidden"
      style={{
        background: "var(--ground)",
        // As MobileShell: the backdrop bleeds past the edges, and only `clip`
        // stops focus from scrolling a hidden-overflow box sideways.
        overflow: "clip",
      }}
    >
      {/* Living blurred photograph backdrop + dark legibility scrim (Frosted mode) */}
      {frosted && backdropUrl && (
        <div
          aria-hidden
          className="ws-backdrop"
          style={{ backgroundImage: `url("${backdropUrl}")` }}
        />
      )}
      {frosted && <div aria-hidden className="ws-scrim" />}

      {/* Floating frosted-glass navigation capsule — tight top offset so macOS window stays balanced */}
      <div className="relative z-20 flex-none px-7 pt-2">
        {/*
          Only the page links sit in the glass capsule. The wordmark (left) and
          the account controls (right) stand straight on the backdrop, so the
          header reads as one floating card rather than a full-width bar.
        */}
        <header
          className={`grid h-[52px] grid-cols-[1fr_auto_1fr] items-center gap-4 pl-1 ${
            asking ? "opacity-[.35]" : ""
          }`}
        >
          <Link to="/admin" className="flex w-fit items-baseline gap-2.5">
            <Wordmark size={16} style={{ color: "var(--cream)" }} />
            <span
              className="hidden text-[11px] font-light italic leading-none xl:inline"
              style={{ color: "var(--fg-soft)" }}
            >
              A living archive
            </span>
          </Link>

          <div className="ws-glass-bar flex h-[46px] items-center rounded-full px-1.5">
            <TopNav />
          </div>

          <div className="flex items-center justify-end gap-1.5">
            {isAdmin && (
              <NavLink
                to="/admin/devices"
                onMouseEnter={() => preloadRoute("/admin/devices")}
                onFocus={() => preloadRoute("/admin/devices")}
                className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-medium leading-none transition-colors hover:bg-white/10 lg:flex"
                style={({ isActive }) => ({
                  background: isActive ? "rgba(var(--ink),.12)" : "transparent",
                  color: isActive ? "var(--cream)" : "rgba(var(--ink-cream),.76)",
                })}
              >
                <MonitorSmartphone size={13} strokeWidth={1.7} aria-hidden />
                Devices
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to="/admin/settings"
                onMouseEnter={() => preloadRoute("/admin/settings")}
                onFocus={() => preloadRoute("/admin/settings")}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-medium leading-none transition-colors hover:bg-white/10"
                style={({ isActive }) => ({
                  background: isActive ? "rgba(var(--ink),.12)" : "transparent",
                  color: isActive ? "var(--cream)" : "rgba(var(--ink-cream),.76)",
                })}
              >
                <Settings size={13} strokeWidth={1.7} aria-hidden />
                Settings
              </NavLink>
            )}
            <HeaderBell />
            <ProfileSwitcher compact />
          </div>
        </header>
      </div>

      {/* What is owed, when something is (055). Silent for a paying family. */}
      <div className="relative z-10 flex-none">
        <PaymentNotice />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1">
        {/* A region inside the document's one `main` (App.tsx), not a second one (M70). */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-[34px]">
          <div className="ring-room min-h-0 flex-1 overflow-hidden pt-3">
            <div key={location.pathname} className="recall-page-enter h-full min-h-0">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
