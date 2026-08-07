import { NavLink } from "react-router-dom";
import { useMissions } from "@/hooks/useAdminData";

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
    { to: "/admin/cards", label: "NFC Cards" },
    { to: "/admin/missions", label: "Missions", badge: open },
    { to: "/admin/insights", label: "Insights" },
  ].filter((i) => IN_PILL.has(i.to));

  return (
    <nav
      className="flex items-center gap-1 rounded-full p-1"
      style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.08)" }}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className="flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-[13px]"
          style={({ isActive }) =>
            isActive
              ? // Cream, not amber: the active tab is where you are, which is a
                // fact rather than an alarm. Amber stays for things that ask.
                { background: "var(--fg)", color: "#0a0a0a", fontWeight: 500 }
              : { color: "var(--fg-muted)" }
          }
        >
          {({ isActive }) => (
            <>
              <span>{item.label}</span>
              {item.badge ? (
                <span
                  className="rounded-full px-1.5 py-px font-mono text-[10px] leading-[1.4]"
                  style={
                    isActive
                      ? { background: "rgba(0,0,0,.12)", color: "#0a0a0a" }
                      : { background: "var(--accent-tint)", color: "var(--accent-soft)" }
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
