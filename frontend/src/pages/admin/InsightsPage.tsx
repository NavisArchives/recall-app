import { useInsights } from "@/hooks/useAdminData";
import { useDisplay } from "@/lib/DisplayContext";

const LABEL = "font-mono text-[11px] tracking-[0.16em] text-fg-muted";

function duration(seconds: number): string {
  if (!seconds) return "no time yet";
  // Rounding a glance down to "0m" reads as though nothing happened.
  if (seconds < 60) return "under a minute";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/**
 * How the screen is used, told plainly.
 *
 * Everything here describes the archive and the time spent with it — never
 * Christine. There are no scores, no trends and no conclusions drawn about
 * her: a channel nobody opened is quiet, which is a fact about a channel.
 */
export function InsightsPage() {
  /*
   * Whose archive this is. "Christine" was written into these sentences when
   * there was only ever one family; every other family read somebody else's
   * mother's name on their own screens. Falls back to a neutral word rather
   * than a wrong one.
   */
  const { subjectName } = useDisplay();
  const who = subjectName ?? "she";

  const { data, isLoading } = useInsights();

  if (isLoading) return <p className="pt-8 text-fg-muted">Loading…</p>;

  const week = data?.week;
  const longest = data?.most_visited?.[0]?.seconds ?? 0;

  return (
    <div className="flex h-full min-h-0 flex-col pt-6">
      <h1 className="text-[26px] font-bold tracking-[-0.01em]">Insights</h1>
      <p className="mt-1 max-w-xl text-sm text-fg-muted">
        How {who} uses her memories. Observations, not conclusions.
      </p>

      {!data?.has_data ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
          <p className="t-body max-w-md text-fg-muted">
            No usage data yet. Insights appear once {who} starts using her screen.
          </p>
        </div>
      ) : (
        <div className="scroll-thin mt-7 grid min-h-0 flex-1 gap-x-14 gap-y-1 overflow-y-auto pb-8 pr-2 md:grid-cols-2" style={{ alignContent: "start" }}>
          <section className="py-5" style={{ borderBottom: "1px solid rgba(255,255,255,.08)" }}>
            <p className={LABEL}>THIS WEEK</p>
            <p className="mt-2.5 text-[15px] leading-[1.8]">
              <span className="font-medium">{duration(week?.seconds ?? 0)}</span> on screen
              <br />
              {week?.sessions ?? 0} session{week?.sessions === 1 ? "" : "s"}
              <br />
              {week?.visits ?? 0} visit{week?.visits === 1 ? "" : "s"} across {week?.channels ?? 0}{" "}
              channel{week?.channels === 1 ? "" : "s"}
            </p>
          </section>

          <section className="py-5" style={{ borderBottom: "1px solid rgba(255,255,255,.08)" }}>
            <p className={LABEL}>HOW MEMORIES WERE OPENED · 30 DAYS</p>
            <p className="mt-2.5 text-[15px] leading-[1.8]">
              {(data.entry_methods ?? []).map((method) => (
                <span key={method.key} className="block">
                  {method.label} · {method.percent}%
                </span>
              ))}
            </p>
            <p className="mt-2 text-xs text-fg-faint">
              A card and a typed number arrive the same way, so they are counted together.
            </p>
          </section>

          <section className="py-5" style={{ borderBottom: "1px solid rgba(255,255,255,.08)" }}>
            <p className={LABEL}>MOST VISITED · 30 DAYS</p>
            <div className="mt-3 flex flex-col gap-3">
              {data.most_visited.map((row) => (
                <div key={row.id}>
                  <p className="text-[15px]">
                    <span className="font-medium">
                      {String(row.number).padStart(2, "0")} {row.title}
                    </span>{" "}
                    <span className="text-fg-muted">
                      — {duration(row.seconds)} across {row.visits} visit
                      {row.visits === 1 ? "" : "s"}
                    </span>
                  </p>
                  <div className="mt-1.5 h-1 rounded-sm" style={{ background: "rgba(255,255,255,.1)" }}>
                    <div
                      className="h-full rounded-sm"
                      style={{
                        width: `${longest ? Math.max(4, (row.seconds / longest) * 100) : 0}%`,
                        background: "var(--accent)",
                      }}
                    />
                  </div>
                </div>
              ))}
              {data.most_visited.length === 0 && (
                <p className="text-[15px] text-fg-muted">Nothing opened in the last 30 days.</p>
              )}
            </div>
          </section>

          <section className="py-5" style={{ borderBottom: "1px solid rgba(255,255,255,.08)" }}>
            <p className={LABEL}>QUIET CHANNELS · 30 DAYS</p>
            <p className="mt-2.5 text-[15px] leading-[1.8] text-fg-muted">
              {data.quiet.length === 0
                ? "Every channel has been opened this month."
                : data.quiet.slice(0, 6).map((row) => (
                    <span key={row.id} className="block">
                      {String(row.number).padStart(2, "0")} {row.title} — not opened in 30 days
                    </span>
                  ))}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
