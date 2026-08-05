import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author } from "@/types";

function StatusPill({ status }: { status?: string }) {
  if (!status) return null;
  const styles: Record<string, { background: string; color: string }> = {
    active: { background: "oklch(0.72 0.16 150 / .25)", color: "oklch(0.85 0.12 150)" },
    pending: { background: "var(--accent-tint)", color: "var(--accent-soft)" },
    deactivated: { background: "rgba(255,255,255,.08)", color: "var(--fg-faint)" },
  };
  const label: Record<string, string> = {
    active: "active",
    pending: "pending",
    deactivated: "inactive",
  };
  return (
    <span className="rounded-full px-3 py-1 text-xs" style={styles[status] ?? styles.pending}>
      {label[status] ?? status}
    </span>
  );
}

export function ContributorsPage() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  useEffect(() => {
    setStatus({ hint: "CONTRIBUTORS" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: people, isLoading } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
  });

  const contributors = (people ?? []).filter((p) => p.role !== "user");

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[2.5vh] pt-[1vh]">
      <div className="flex flex-none items-baseline justify-between gap-4">
        <h1 className="t-title uppercase">Contributors</h1>
        {isAdmin && (
          <Link
            to="/admin/create-author"
            className="rounded-md bg-accent px-5 py-2.5 font-medium text-accent-foreground"
          >
            + Add a contributor
          </Link>
        )}
      </div>

      {isLoading && <p className="mt-8 text-fg-muted">Loading…</p>}

      {!isLoading && contributors.length === 0 && (
        <div className="flex flex-1 items-center justify-center">
          <p className="t-body text-fg-muted">No contributors yet.</p>
        </div>
      )}

      {contributors.length > 0 && (
        <div className="scroll-thin mt-[3vh] min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
            {contributors.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => navigate(`/admin/contributors/${person.id}`)}
                className="flex flex-col items-center gap-3 rounded-2xl border border-line-soft bg-white/[0.02] p-6 transition-colors hover:border-line"
              >
                {person.profile_picture_url ? (
                  <img
                    src={person.profile_picture_url}
                    alt=""
                    className="h-24 w-24 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex h-24 w-24 items-center justify-center rounded-full bg-white/10 text-2xl font-medium"
                  >
                    {person.name.charAt(0)}
                  </span>
                )}
                <span className="text-lg font-medium">{person.name}</span>
                <span className="text-sm text-fg-muted">{person.relationship ?? "—"}</span>
                <StatusPill status={person.status} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
