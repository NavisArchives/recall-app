import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import type { SubjectProfile } from "@/types";

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="label-caps">{label}</p>
      <p className="mt-1" style={{ color: value ? "var(--fg)" : "var(--fg-faint)" }}>
        {value || "—"}
      </p>
    </div>
  );
}

/** The person the whole archive is for. */
export function ChristineProfilePage() {
  const { isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  useEffect(() => {
    setStatus({ hint: "PROFILE" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: subject, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });

  if (isLoading || !subject) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-fg-muted">{isLoading ? "Loading…" : "No profile yet."}</p>
      </div>
    );
  }

  const name = subject.full_name || subject.display_name;

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[2.5vh] pt-[1vh]">
      <div className="mt-[3vh] grid min-h-0 flex-1 grid-cols-[minmax(260px,1fr)_2fr] gap-[4vw]">
        <div className="flex flex-col items-center gap-4 text-center">
          {subject.photo_url ? (
            <img src={subject.photo_url} alt="" className="h-40 w-40 rounded-full object-cover" />
          ) : (
            <InitialsAvatar name={name} size={160} />
          )}
          <div>
            <h1 className="text-3xl font-bold">{name}</h1>
            <p className="mt-1 text-fg-muted">{subject.display_name}’s archive</p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs"
            style={{ background: "var(--accent-tint)", color: "var(--accent-soft)" }}
          >
            Private archive
          </span>

          {isAdmin && (
            <Link
              to="/admin/christine/edit"
              className="mt-2 rounded-md border border-line px-6 py-2.5 transition-colors hover:border-accent"
            >
              Edit profile
            </Link>
          )}
        </div>

        <div className="scroll-thin min-h-0 overflow-y-auto pr-2">
          <div className="grid max-w-2xl grid-cols-2 gap-x-8 gap-y-5">
            <Detail
              label="Born"
              value={
                subject.birth_date
                  ? new Date(subject.birth_date).toLocaleDateString("en-GB", {
                      dateStyle: "long",
                    })
                  : null
              }
            />
            <Detail label="Living place" value={subject.residence} />
            <Detail label="Preferred language" value={subject.preferred_language} />
            <Detail
              label="In care since"
              value={
                subject.care_since
                  ? new Date(subject.care_since).toLocaleDateString("en-GB", {
                      month: "long",
                      year: "numeric",
                    })
                  : null
              }
            />
          </div>

          <div className="mt-6 max-w-2xl">
            <p className="label-caps">Loves</p>
            <p
              className="mt-1"
              style={{ color: subject.important_anchors ? "var(--fg)" : "var(--fg-faint)" }}
            >
              {subject.important_anchors || "—"}
            </p>
            <p className="mt-1 text-sm text-fg-faint">
              The things that reliably reach her — shown to every contributor.
            </p>
          </div>

          {subject.note && (
            <div className="mt-6 max-w-2xl">
              <p className="label-caps">Notes for contributors</p>
              <p className="mt-1 max-w-prose text-fg-muted">{subject.note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
