import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { MobileShell } from "@/mobile/MobileShell";
import { useIsMobile } from "@/mobile/useIsMobile";
import { Sidebar } from "@/components/admin/Sidebar";
import { TabNav } from "@/components/admin/TabNav";
import { ProfileSwitcher } from "@/components/admin/ProfileSwitcher";

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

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
  const now = useClock();
  const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="admin-contrast flex h-screen flex-col overflow-hidden" style={{ background: "#0a0a0a" }}>
      {/* Tall enough that the switcher panel, which opens flush with the chip,
          has room above it and is never clipped by the top of the window. */}
      <header
        className="grid h-[72px] flex-none grid-cols-3 items-center px-8"
        style={{ borderBottom: "1px solid rgba(255,255,255,.12)" }}
      >
        <div className="flex items-baseline gap-3.5">
          <Link to="/admin" className="text-[17px] font-medium">
            Recall
          </Link>
          <span className="text-[13px] font-light italic text-fg-faint">A living archive</span>
        </div>

        <div className="text-center">
          <p className="font-mono text-[15px] leading-none">{time}</p>
          <p className="mt-1 text-[11px] text-fg-faint">{date}</p>
        </div>

        <div className="flex items-center justify-end">
          <ProfileSwitcher />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        {/* A region inside the document's one `main` (App.tsx), not a second one (M70). */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-14">
          <TabNav />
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
