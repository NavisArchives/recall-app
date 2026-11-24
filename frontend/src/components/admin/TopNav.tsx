import { NavLink } from "react-router-dom";
import { useMissions } from "@/hooks/useAdminData";
import { preloadRoute } from "@/lib/preload";

/**
 * The 20a top navigation: one segmented pill, centred in the header.
 *
 * The tabs used to sit in a bordered row beneath the header, underlined in
 * amber. 20a moves them into the header itself as a single pill — the active
 * destination in cream, the rest quiet on the dark ground — which is what
 * keeps orange scarce enough to still mean something where it is used.
 *
 * The destinations come from `TABS` in TabNav, which the phone's More sheet
 * also reads, so the two surfaces cannot drift apart. This renders the six
 * that belong in the pill; the personal and archive settings live in the
 * header's right-hand cluster, next to the person they belong to.
 */
const IN_PILL = new Set([
  "/admin",
  "/admin/shelf",
  "/admin/contributors",
  "/admin/cards",
  "/admin/missions",
  "/admin/insights",
]);

export function TopNav() {
  const { data: missions } = useMissions();

  // The badge counts what is actually waiting, not everything ever made.
  const open = (missions ?? []).filter((m) => m.status !== "completed").length;

  const items = [
    { to: "/admin", label: "Overview", end: true },
    { to: "/admin/shelf", label: "Memory Shelf" },
    { to: "/admin/contributors", label: "Contributors" },
    { to: "/admin/cards", label: "Cards" },
    { to: "/admin/missions", label: "Missions", badge: open },
    { to: "/admin/insights", label: "Insights" },
  ].filter((i) => IN_PILL.has(i.to));

  return (
    <nav className="flex items-center gap-0.5 rounded-full p-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onMouseEnter={() => preloadRoute(item.to)}
          onFocus={() => preloadRoute(item.to)}
          className="flex items-center gap-[7px] whitespace-nowrap rounded-full text-[13px] leading-none transition-colors duration-150"
          style={({ isActive }) =>
            isActive
              ? {
                  background: "rgba(var(--accent-channels), 0.24)",
                  border: "1px solid rgba(var(--accent-channels), 0.45)",
                  color: "#ffffff",
                  fontWeight: 500,
                  padding: "8px 16px",
                }
              : { color: "rgba(var(--ink-cream),.75)", padding: "9px 15px" }
          }
        >
          {({ isActive }) => (
            <>
              <span>{item.label}</span>
              {item.badge ? (
                <span
                  className="rounded-full font-mono text-[10px] font-medium leading-none"
                  style={
                    isActive
                      ? { background: "rgba(255,255,255,.2)", color: "#ffffff", padding: "3px 7px" }
                      : {
                          background: "rgba(var(--accent-channels),.2)",
                          color: "var(--accent-soft)",
                          padding: "3px 7px",
                        }
                  }
                >
                  {item.badge}
                </span>
              ) : null}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
