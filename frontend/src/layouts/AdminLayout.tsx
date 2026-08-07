import { Link, NavLink, Outlet } from "react-router-dom";
import { MobileShell } from "@/mobile/MobileShell";
import { useIsMobile } from "@/mobile/useIsMobile";
import { Sidebar } from "@/components/admin/Sidebar";
import { TopNav } from "@/components/admin/TopNav";
import { ProfileSwitcher } from "@/components/admin/ProfileSwitcher";
import { useAuth } from "@/context/AuthContext";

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

  return (
    <div className="admin-contrast flex h-screen flex-col overflow-hidden" style={{ background: "#0a0a0a" }}>
      {/* Tall enough that the switcher panel, which opens flush with the chip,
          has room above it and is never clipped by the top of the window. */}
      {/*
        20a: the navigation lives in the header as one pill (M106).

        It used to be a bordered tab row under the sidebar, and the header
        carried a clock in the middle. The clock moves to the Overview's own
        archive line ("synced HH:MM"), where it belongs to the thing it
        describes; the middle of the header is now the pill.

        `grid-cols-[1fr_auto_1fr]` rather than three equal columns: the pill
        is sized by its own content and stays truly centred while the
        wordmark and the right-hand cluster take what is left.
      */}
      <header
        className="grid h-[72px] flex-none grid-cols-[1fr_auto_1fr] items-center gap-6 px-8"
        style={{ borderBottom: "1px solid rgba(255,255,255,.12)" }}
      >
        <div className="flex items-baseline gap-3.5">
          <Link to="/admin" className="text-[17px] font-medium">
            Recall
          </Link>
          <span className="hidden text-[13px] font-light italic text-fg-faint xl:inline">
            A living archive
          </span>
        </div>

        <TopNav />

        {/*
          My Info and Settings are not destinations in the pill: one is about
          the person and the other about the archive, and both belong beside
          the profile chip rather than among the places you go to work. They
          stay in `TABS`, so the phone's More sheet still reaches them.
        */}
        <div className="flex items-center justify-end gap-5">
          <NavLink
            to="/admin/my-info"
            className="text-[13px]"
            style={({ isActive }) => ({ color: isActive ? "var(--fg)" : "var(--fg-muted)" })}
          >
            My Info
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin/settings"
              className="text-[13px]"
              style={({ isActive }) => ({ color: isActive ? "var(--fg)" : "var(--fg-muted)" })}
            >
              Settings
            </NavLink>
          )}
          <ProfileSwitcher />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        {/* A region inside the document's one `main` (App.tsx), not a second one (M70). */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-14">
          {/*
            The frame never scrolls — a page that has more to show than fits
            scrolls one of its own regions, never itself.

            The top rhythm lives here rather than on the column above,
            because the tabs sit above it and must stay where they are. Every
            desktop page gets it from the shell now (M75); pages carry no
            `pt-` of their own.
          */}
          <div className="ring-room min-h-0 flex-1 overflow-hidden pt-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
