import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

/**
 * The workspace's tabs. A tab someone cannot open is not dimmed, it is
 * absent — a co-author has no business knowing the contributors' contact
 * details exist, and a greyed tab is still an invitation to ask why.
 */
/*
 * Every helper sees the whole workspace.
 *
 * The owner's rule: a co-author can see everything and simply cannot change
 * or delete it — the lock says so where it applies. Hiding half the tabs
 * told a caretaker the product was smaller than it is, and left them unable
 * to look up the things they were invited to help with.
 */
// Exported so the mobile More sheet consumes the same definition — the
// wireframe's rule: the two surfaces must be unable to drift apart.
export const TABS: { to: string; label: string; adminOnly?: boolean; end?: boolean }[] = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/shelf", label: "Memory Shelf" },
  { to: "/admin/contributors", label: "Contributors" },
  { to: "/admin/cards", label: "NFC Cards" },
  { to: "/admin/missions", label: "Missions" },
  { to: "/admin/insights", label: "Insights" },
  // Everyone's own details; for a co-author this is the last tab, which
  // reads as "the one about me".
  { to: "/admin/my-info", label: "My Info" },
  // The archive's own settings stay the admin's — a helper edits themselves
  // in My Info, not the family's profile here.
  { to: "/admin/settings", label: "Settings", adminOnly: true },
];

export function TabNav() {
  const { isAdmin } = useAuth();

  return (
    <nav
      className="flex flex-none items-center gap-7"
      style={{ borderBottom: "1px solid rgba(255,255,255,.1)" }}
    >
      {TABS.filter((tab) => isAdmin || !tab.adminOnly).map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className="-mb-px pb-3.5 pt-4 text-sm transition-colors"
          style={({ isActive }) =>
            isActive
              ? { color: "var(--accent)", fontWeight: 500, borderBottom: "2px solid var(--accent)" }
              : { color: "var(--fg-muted)" }
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
