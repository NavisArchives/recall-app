import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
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
  const now = useClock();
  const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="admin-contrast flex h-screen flex-col overflow-hidden" style={{ background: "#0a0a0a" }}>
      <header
        className="grid h-16 flex-none grid-cols-3 items-center px-14"
        style={{ borderBottom: "1px solid rgba(255,255,255,.12)" }}
      >
        <div className="flex items-baseline gap-3.5">
          <Link to="/admin" className="text-[17px] font-medium">
            Recall
          </Link>
          <span className="text-[13px] font-light italic text-fg-faint">A living archive</span>
          <Link
            to="/"
            className="ml-4 font-mono text-[11px] tracking-[0.08em] text-fg-faint hover:text-accent"
          >
            ▶ Open her screen
          </Link>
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

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden px-14">
          <TabNav />
          {/* The workspace scrolls; the shell around it does not. */}
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto pb-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
