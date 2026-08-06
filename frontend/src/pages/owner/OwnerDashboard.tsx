import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/**
 * The platform owner's dashboard (M55) — information, never content.
 *
 * Not the family owner's page. A family owner administers one archive and can
 * read every memory in it; the platform owner sees how many families exist,
 * how big they are and whether anyone is using them, and has no route to a
 * single photograph. That boundary is enforced in the backend, not here — but
 * this page is written so it could not display content even if it arrived.
 *
 * Reachable only by typing `/owner`. Linked from no family navigation, the
 * same convention as `/admin`, and every refusal behind it is 404-shaped so
 * a family admin who guesses the path learns only that there is nothing
 * there.
 */

interface FamilyRow {
  archive_id: string | null;
  family_name: string | null;
  email: string;
  created_at: string;
  is_platform_owner: boolean;
  members: number;
  channels: number;
  media_files: number;
  storage_bytes: number | null;
  last_activity: string | null;
  screen_paired: boolean;
  screen_last_seen: string | null;
  subscription: string;
}

interface Health {
  database: "up" | "down";
  families: number | null;
  errors_24h: number | null;
  storage: number | null;
}

const HEAD = "px-3 py-2 text-left font-mono text-[10px] tracking-[0.16em] text-fg-faint";
const CELL = "px-3 py-3 text-sm";

function when(at: string | null) {
  if (!at) return "—";
  const days = Math.floor((Date.now() - new Date(at).getTime()) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(at).toLocaleDateString("en-GB", { dateStyle: "medium" });
}

/** Green, amber or red — three words, no charts. */
function Status({ label, state, value }: { label: string; state: "ok" | "warn" | "bad"; value: string }) {
  const colour =
    state === "ok" ? "var(--accent)" : state === "warn" ? "#d8a33c" : "var(--destructive)";
  return (
    <div className="flex-1 rounded-[12px] border border-line-soft px-4 py-3">
      <p className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">{label}</p>
      <p className="mt-1.5 flex items-center gap-2 text-sm">
        <span
          aria-hidden
          className="inline-block h-2 w-2 flex-none rounded-full"
          style={{ background: colour }}
        />
        {value}
      </p>
    </div>
  );
}

export function OwnerDashboard() {
  const { data: health } = useQuery({
    queryKey: ["owner", "health"],
    queryFn: () => api.get<Health>("/owner/health"),
    // Health is about right now, so it is never served from a cache.
    staleTime: 0,
    refetchOnMount: "always",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["owner", "families"],
    queryFn: () => api.get<{ families: FamilyRow[]; database: string }>("/owner/families"),
  });

  const families = data?.families ?? [];

  /*
   * A 404 is what a non-owner gets, and it is also what an outage gets. The
   * page says the same thing either way rather than guessing which happened
   * — that ambiguity is the point of the 404, and inventing a friendlier
   * explanation here would leak the distinction the backend refuses to make.
   */
  if (isError) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-fg-muted">Nothing here.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col px-10 pt-8">
      <div className="flex-none">
        <h1 className="text-[26px] font-bold tracking-[-0.01em]">Recall</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Every family on the platform. Information only — no archive's contents are reachable
          from this page.
        </p>
      </div>

      <div className="mt-6 flex flex-none gap-3">
        <Status
          label="DATABASE"
          state={health?.database === "up" ? "ok" : "bad"}
          value={health?.database === "up" ? "Reachable" : "Unreachable"}
        />
        <Status
          label="FAMILIES"
          state="ok"
          value={health?.families === null || health?.families === undefined ? "—" : String(health.families)}
        />
        <Status
          label="ERRORS · 24H"
          state={!health?.errors_24h ? "ok" : health.errors_24h > 10 ? "bad" : "warn"}
          value={health?.errors_24h === null || health?.errors_24h === undefined ? "—" : String(health.errors_24h)}
        />
      </div>

      {/* The page does not scroll; the table scrolls inside its own edges. */}
      <div className="scroll-thin mt-7 min-h-0 flex-1 overflow-y-auto rounded-[12px] border border-line-soft">
        <table className="w-full border-collapse">
          <thead className="sticky top-0" style={{ background: "#161311" }}>
            <tr>
              <th className={HEAD}>FAMILY</th>
              <th className={HEAD}>SINCE</th>
              <th className={HEAD}>MEMBERS</th>
              <th className={HEAD}>CHANNELS</th>
              <th className={HEAD}>FILES</th>
              <th className={HEAD}>SCREEN</th>
              <th className={HEAD}>LAST ACTIVITY</th>
              <th className={HEAD}>PLAN</th>
            </tr>
          </thead>
          <tbody>
            {families.map((f) => (
              <tr key={f.archive_id ?? f.email} className="border-t border-line-soft">
                <td className={CELL}>
                  <span className="block">
                    {f.family_name || "—"}
                    {/*
                      The platform row itself, shown rather than filtered out.
                      Seeing at a glance that exactly one row holds the flag —
                      and that it owns no archive, so it has nothing to read —
                      is worth more than a tidier table.
                    */}
                    {f.is_platform_owner && (
                      <span
                        className="ml-2 rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.14em]"
                        style={{ background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }}
                      >
                        PLATFORM
                      </span>
                    )}
                  </span>
                  <span className="block text-xs text-fg-faint">{f.email}</span>
                </td>
                <td className={CELL}>
                  {new Date(f.created_at).toLocaleDateString("en-GB", { dateStyle: "medium" })}
                </td>
                <td className={CELL}>{f.members}</td>
                <td className={CELL}>{f.channels}</td>
                <td className={CELL}>{f.media_files}</td>
                <td className={CELL}>
                  {f.screen_paired ? (
                    <span title={f.screen_last_seen ? when(f.screen_last_seen) : undefined}>
                      Paired
                    </span>
                  ) : (
                    <span className="text-fg-faint">None</span>
                  )}
                </td>
                <td className={CELL}>{when(f.last_activity)}</td>
                <td className={`${CELL} text-fg-faint`}>{f.subscription}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty states say what will appear, not "no data". */}
        {!isLoading && families.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-fg-muted">
            Every family that creates an archive will appear here, with its size and when it was
            last used.
          </p>
        )}
        {isLoading && <p className="px-4 py-10 text-center text-sm text-fg-muted">Loading…</p>}
      </div>

      <p className="flex-none py-4 text-xs text-fg-faint">
        Storage size and plan are not recorded yet — the columns are here so the page needs no
        redesign when they are.
      </p>
    </div>
  );
}
