import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { LockedNotice } from "@/components/admin/LockedNotice";
import { useDisplay } from "@/lib/DisplayContext";
import { roleLabel } from "@/lib/labels";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { StatusPill } from "@/components/admin/StatusPill";
import type { Author, Channel } from "@/types";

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

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const channelsBy = (personId: string) =>
    (channels ?? []).filter((c) => c.author_id === personId || c.created_by === personId).length;

  return (
    <div className="flex h-full min-h-0 flex-col pt-6">
      <div className="flex flex-none items-baseline justify-between gap-4">
        <h1 className="text-[26px] font-bold tracking-[-0.01em]">Contributors</h1>
        {!isAdmin && (
          <LockedNotice what="Everyone helping with this archive. Adding or changing a person is an administrator's to do." />
        )}
        {isAdmin && (
          <Link
            to="/admin/create-author"
            className="pressable rounded-full px-[22px] py-[11px] text-sm font-medium text-white"
            style={{ background: "var(--accent)" }}
          >
            + Add a contributor
          </Link>
        )}
      </div>

      {isLoading && <p className="mt-8 text-fg-muted">Loading…</p>}

      {!isLoading && contributors.length === 0 && (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-fg-muted">No contributors yet.</p>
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
                className="pressable flex flex-col items-center gap-3 rounded-2xl border border-line-soft bg-white/[0.02] p-6"
              >
                {person.profile_picture_url ? (
                  <img
                    src={person.profile_picture_url}
                    alt=""
                    className="h-24 w-24 rounded-full object-cover"
                  />
                ) : (
                  <InitialsAvatar name={person.name} size={96} />
                )}
                <span className="text-lg font-medium">{person.name}</span>
                <span className="text-sm text-fg-muted">
                  {[person.relationship, roleLabel(person.role)].filter(Boolean).join(" · ")}
                </span>
                <span className="text-xs text-fg-faint">
                  {channelsBy(person.id)} channel{channelsBy(person.id) === 1 ? "" : "s"}
                </span>
                <StatusPill status={person.status} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
