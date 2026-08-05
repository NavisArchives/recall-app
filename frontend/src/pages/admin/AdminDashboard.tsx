import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { accessLabel, mediaLabel, roleLabel } from "@/lib/labels";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { StatusPill } from "@/components/admin/StatusPill";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import {
  ChannelActionOverlay,
  type OverlayChannel,
} from "@/components/admin/ChannelActionOverlay";
import type { Author, Channel, SubjectProfile } from "@/types";

function formatDate(value: string | null, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-GB", opts ?? { dateStyle: "long" });
}

/** Grays out an element rather than hiding it — unavailable, not explained. */
const disabledStyle = { opacity: 0.35, pointerEvents: "none" as const };

/**
 * One dashboard for both admin and co_author.
 *
 * Same layout, same components. The role decides which parts are interactive;
 * a co_author sees an action greyed out rather than rearranged, so the page
 * never looks like a different app. Only the people section is hidden
 * outright, because it holds other families' contact details.
 */
export function AdminDashboard() {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  // The red Delete link in the table opens the channel overlay already on its
  // confirmation — one deletion flow in the whole app, just entered mid-way.
  const [deleting, setDeleting] = useState<OverlayChannel | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setStatus({ hint: isAdmin ? "DASHBOARD" : `Hello, ${profile?.name ?? ""}` });
    return () => setStatus(null);
  }, [setStatus, isAdmin, profile]);

  const { data: subject } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const { data: people } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
    enabled: isAdmin,
  });

  const contributors = people?.filter((p) => p.role !== "user") ?? [];
  const visible = channels ?? [];

  const channelsBy = (personId: string) =>
    visible.filter((c) => c.author_id === personId || c.created_by === personId).length;

  if (success) {
    return <SuccessScreen title={success} to="/admin" />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[2.5vh] pt-[2vh]">
      {/* Subject card — identical for both roles */}
      <section
        role="link"
        tabIndex={0}
        onClick={() => navigate("/admin/christine")}
        onKeyDown={(e) => e.key === "Enter" && navigate("/admin/christine")}
        className="flex flex-none cursor-pointer items-center gap-6 rounded-2xl border border-line-soft bg-white/[0.02] p-5 transition-colors hover:border-line"
      >
        {subject?.photo_url ? (
          <img
            src={subject.photo_url}
            alt=""
            className="h-24 w-24 flex-none rounded-full object-cover"
          />
        ) : (
          <InitialsAvatar name={subject?.full_name || subject?.display_name || "?"} size={96} />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">
              {subject?.full_name || subject?.display_name || "—"}
            </h1>
            <span
              className="rounded-full px-3 py-1 text-xs"
              style={{ background: "var(--accent-tint)", color: "var(--accent-soft)" }}
            >
              Private archive
            </span>
          </div>
          <p className="mt-1 text-fg-muted">
            {[
              subject?.birth_date && `Born ${formatDate(subject.birth_date)}`,
              subject?.residence && `Living place: ${subject.residence}`,
            ]
              .filter(Boolean)
              .join(" · ") || "Profile to be completed"}
          </p>
          <p className="mt-1 text-sm text-fg-faint">
            {[
              subject?.preferred_language && `Preferred language: ${subject.preferred_language}`,
              subject?.care_since &&
                `In care since ${formatDate(subject.care_since, { month: "long", year: "numeric" })}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {subject?.important_anchors && (
            <p className="mt-1 truncate text-sm text-fg-muted">
              <span style={{ color: "var(--accent-soft)" }}>Loves:</span>{" "}
              {subject.important_anchors}
            </p>
          )}
        </div>

        {/* Stats are an admin's overview of the whole archive. */}
        {isAdmin && (
          <div className="flex flex-none gap-3">
            {[
              { value: visible.length, label: "channels", to: "/admin/channels" },
              { value: contributors.length, label: "contributors", to: "/admin/contributors" },
            ].map((stat) => (
              <Link
                key={stat.label}
                to={stat.to}
                onClick={(e) => e.stopPropagation()}
                className="rounded-xl border border-line px-6 py-3 text-center transition-[filter] hover:brightness-125"
              >
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-fg-faint">{stat.label}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Actions — same three cards, different ones live */}
      <div className="mt-[2vh] grid flex-none gap-4 sm:grid-cols-3">
        <Link
          to="/admin/create-entry"
          className="rounded-2xl border border-line bg-white/[0.03] p-5 transition-colors hover:border-accent"
        >
          <p className="text-xl">+ {isAdmin ? "Create a channel" : "Add a memory"}</p>
          <p className="mt-1 text-sm text-fg-faint">
            {isAdmin ? "A new album or video for Christine" : "Photos or a video for Christine"}
          </p>
        </Link>

        <Link
          to="/admin/create-author"
          aria-disabled={!isAdmin}
          style={isAdmin ? undefined : disabledStyle}
          className="rounded-2xl border border-line bg-white/[0.03] p-5 transition-colors hover:border-accent"
        >
          <p className="text-xl">+ Add a contributor</p>
          <p className="mt-1 text-sm text-fg-faint">Family, friend, caregiver</p>
        </Link>

        <div style={disabledStyle} className="rounded-2xl border border-line p-5">
          <p className="text-xl">Observation notebook</p>
          <p className="mt-1 text-sm text-fg-faint">Coming soon</p>
        </div>
      </div>

      {/* Channels — fills the remaining height; only the rows scroll */}
      <div className="mb-2 mt-[2.5vh] flex flex-none items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold">
          {isAdmin ? "Memory channels" : "My contributions"}
        </h2>
        {isAdmin && (
          <Link to="/admin/channels/deleted" className="text-sm text-fg-faint hover:text-accent">
            Deleted channels →
          </Link>
        )}
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto rounded-xl border border-line-soft">
        <table className="w-full text-left">
          <thead className="sticky top-0 z-10" style={{ background: "#141210" }}>
            <tr className="label-caps border-b border-line-soft">
              <th className="px-4 py-3 font-normal">N°</th>
              <th className="px-4 py-3 font-normal">Title</th>
              <th className="px-4 py-3 font-normal">Type</th>
              <th className="px-4 py-3 font-normal">Media</th>
              {isAdmin && <th className="px-4 py-3 font-normal">Access</th>}
              <th className="px-4 py-3 font-normal">Author</th>
              <th className="px-4 py-3 text-right font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((channel) => {
              const mine = channel.created_by === profile?.id;
              const canEdit = isAdmin || mine;

              return (
                <tr key={channel.id} className="border-b border-line-soft last:border-0">
                  <td className="px-4 py-3 tabular-nums">
                    {String(channel.number).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3">{channel.title}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-line px-3 py-1 text-sm">
                      {channel.content_type === "album" ? "album" : "video"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-fg-muted">{mediaLabel(channel)}</td>
                  {isAdmin && (
                    <td className="px-4 py-3 text-sm text-fg-muted">
                      {accessLabel(channel.privacy_level)}
                    </td>
                  )}
                  <td className="px-4 py-3 text-fg-muted">{channel.author?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-4">
                      {canEdit ? (
                        <Link
                          to={`/admin/edit-channel/${channel.id}`}
                          className="text-accent hover:underline"
                        >
                          {isAdmin ? "Edit" : "Add photos"}
                        </Link>
                      ) : (
                        <span style={disabledStyle} className="text-accent">
                          Edit
                        </span>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeleting(channel)}
                          className="hover:underline"
                          style={{ color: "var(--destructive)" }}
                        >
                          Delete
                        </button>
                      )}
                    </span>
                  </td>
                </tr>
              );
            })}

            {visible.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 7 : 6} className="px-4 py-6 text-center text-fg-muted">
                  No channels yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!isAdmin && (
        <p className="mt-2 flex-none text-sm text-fg-faint">
          You can edit the channels you created. To add or delete one, ask the administrator.
        </p>
      )}

      {/* People — hidden outright, not greyed: it holds other people's details */}
      {isAdmin && (
        <div className="flex-none">
          <h2 className="mb-2 mt-[2vh] text-xl font-semibold">Contributors</h2>
          <div className="thumb-strip flex gap-4 overflow-x-auto pb-1">
            {contributors.map((person) => (
              <div
                key={person.id}
                role="link"
                tabIndex={0}
                onClick={() => navigate(`/admin/contributors/${person.id}`)}
                onKeyDown={(e) => e.key === "Enter" && navigate(`/admin/contributors/${person.id}`)}
                className="flex w-72 flex-none cursor-pointer items-center gap-3 rounded-xl border border-line-soft bg-white/[0.02] p-4 transition-colors hover:border-line"
              >
                {person.profile_picture_url ? (
                  <img
                    src={person.profile_picture_url}
                    alt=""
                    className="h-11 w-11 flex-none rounded-full object-cover"
                  />
                ) : (
                  <InitialsAvatar name={person.name} size={44} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{person.name}</p>
                  <p className="truncate text-sm text-fg-muted">
                    {[person.relationship, roleLabel(person.role)].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-xs text-fg-faint">
                    {channelsBy(person.id)} channel{channelsBy(person.id) === 1 ? "" : "s"}
                  </p>
                </div>
                <StatusPill status={person.status} />
              </div>
            ))}
            {contributors.length === 0 && (
              <p className="py-4 text-sm text-fg-muted">Nobody yet.</p>
            )}
          </div>
        </div>
      )}

      {deleting && (
        <ChannelActionOverlay
          channel={deleting}
          mode="active"
          canEdit
          isAdmin
          initialConfirm="delete"
          onClose={() => setDeleting(null)}
          onDone={(message) => {
            setDeleting(null);
            setSuccess(message);
          }}
        />
      )}
    </div>
  );
}
