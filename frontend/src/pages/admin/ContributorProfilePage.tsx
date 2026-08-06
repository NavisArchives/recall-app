import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { roleLabel } from "@/lib/labels";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { StatusPill } from "@/components/admin/StatusPill";
import type { Author, Channel } from "@/types";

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

/**
 * One contributor, and everything an admin can do about their membership:
 * edit the profile, hand out a fresh PIN, change their level, or block
 * sign-in without touching a single memory they added.
 */
export function ContributorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const { setStatus } = useDisplay();

  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A reset PIN is shown exactly once, in a reserved slot so nothing moves.
  const [newPin, setNewPin] = useState<{ pin: string; emailed: string } | null>(null);
  const [confirming, setConfirming] = useState<"pin" | "role" | "status" | null>(null);

  useEffect(() => {
    setStatus({ hint: "CONTRIBUTOR" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: person, isLoading } = useQuery({
    queryKey: ["person", id],
    queryFn: () => api.get<Author>(`/people/${id}`),
    enabled: !!id,
  });

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const isSelf = person?.id === profile?.id;
  const channelCount = (channels ?? []).filter(
    (c) => c.author_id === person?.id || c.created_by === person?.id
  ).length;

  async function run(action: string, fn: () => Promise<void>) {
    setBusy(action);
    setError(null);
    try {
      await fn();
      await queryClient.invalidateQueries({ queryKey: ["person", id] });
      await queryClient.invalidateQueries({ queryKey: ["people"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The action failed.");
    } finally {
      setBusy(null);
      setConfirming(null);
    }
  }

  const resetPin = () =>
    run("pin", async () => {
      const result = await api.post<{ pin: string; emailed: { success: boolean } }>(
        `/people/${id}/reset-pin`
      );
      setNewPin({
        pin: result.pin,
        emailed: result.emailed.success
          ? `An email was sent to ${person?.email ?? "them"}.`
          : "No email could be sent — pass the code on yourself.",
      });
    });

  const toggleRole = () =>
    run("role", async () => {
      await api.patch(`/people/${id}/role`, {
        role: person?.role === "admin" ? "co_author" : "admin",
      });
    });

  const toggleStatus = () =>
    run("status", async () => {
      await api.patch(`/people/${id}/status`, {
        status: person?.status === "deactivated" ? "active" : "deactivated",
      });
    });

  if (isLoading || !person) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-fg-muted">{isLoading ? "Loading…" : "This person was not found."}</p>
      </div>
    );
  }

  const ACTION =
    "rounded-md border border-line px-5 py-2.5 text-left transition-colors hover:border-accent disabled:opacity-40";

  return (
    <div className="flex min-h-0 flex-col md:h-full">
      <div className="flex-none">
        <Link to="/admin/contributors" className="font-mono text-xs text-fg-faint hover:text-fg">
          ← All contributors
        </Link>
      </div>

      {/*
        The row has to be bounded, or the scroll never engages (M76).

        The workspace box is fixed-height and `overflow-hidden`, and the
        details column below already asks to scroll — but a grid's implicit
        row sizes to its *content*, so the column was handed an unbounded
        height, never became scrollable, and simply grew past the box. The
        casualty was the bottom of the list: "Deactivate profile" sat 91px
        below the container's edge, unreachable by any means.

        `grid-rows-[minmax(0,1fr)]` bounds the row to the box, which is what
        lets the child's `overflow-y-auto` do its job. `min-h-0` on the child
        alone is not enough when the parent is a grid.
      */}
      <div className="mt-[3vh] grid min-h-0 flex-1 grid-cols-[minmax(260px,1fr)_2fr] grid-rows-[minmax(0,1fr)] gap-[4vw]">
        {/* Who they are */}
        <div className="flex flex-col items-center gap-4 text-center">
          {person.profile_picture_url ? (
            <img
              src={person.profile_picture_url}
              alt=""
              className="h-40 w-40 rounded-full object-cover"
            />
          ) : (
            <InitialsAvatar name={person.name} size={160} />
          )}
          <div>
            <h1 className="text-3xl font-bold">{person.name}</h1>
            <p className="mt-1 text-fg-muted">
              {[person.relationship, roleLabel(person.role)].filter(Boolean).join(" · ")}
            </p>
          </div>
          <StatusPill status={person.status} />
          <p className="text-sm text-fg-faint">
            {channelCount} channel{channelCount === 1 ? "" : "s"} in the archive
          </p>
        </div>

        {/* Details and the admin's levers */}
        <div className="scroll-thin min-h-0 md:overflow-y-auto pr-2">
          <div className="grid grid-cols-2 gap-x-8 gap-y-5">
            <Detail label="Email" value={person.email} />
            <Detail label="Phone" value={person.contact_number} />
            <Detail
              label="Birthday"
              value={
                person.birthday
                  ? new Date(person.birthday).toLocaleDateString("en-GB", { dateStyle: "long" })
                  : null
              }
            />
            <Detail
              label="Added"
              value={new Date(person.created_at).toLocaleDateString("en-GB", {
                dateStyle: "long",
              })}
            />
          </div>

          {person.description && (
            <div className="mt-6">
              <p className="label-caps">About</p>
              <p className="mt-1 max-w-prose text-fg-muted">{person.description}</p>
            </div>
          )}

          <div className="mt-8 border-t border-line-soft pt-6">
            <p className="label-caps">Membership</p>

            {/* Reserved feedback lines: PIN result and errors never move the page. */}
            <p
              className="mt-2 h-6 text-sm"
              style={{
                visibility: newPin ? "visible" : "hidden",
                color: "var(--accent-soft)",
              }}
              role="status"
            >
              {newPin
                ? `New PIN: ${newPin.pin} — shown only once. ${newPin.emailed}`
                : " "}
            </p>
            <p
              role="alert"
              className="h-6 text-sm text-destructive"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <div className="mt-3 grid max-w-xl gap-3">
              <button
                type="button"
                className={ACTION}
                onClick={() => navigate(`/admin/contributors/${person.id}/edit`)}
              >
                Edit profile
                <span className="block text-sm text-fg-faint">Name, photo, contact details</span>
              </button>

              {/*
               * A face on the shelf who has never signed in. The invitation
               * claims this profile rather than making a second one (M41), so
               * everything already written here survives the join.
               */}
              {!person.joined_at && person.role !== "user" && (
                <button
                  type="button"
                  className={ACTION}
                  onClick={() =>
                    navigate("/admin/contributors/invite", { state: { personId: person.id } })
                  }
                >
                  Invite them by email
                  <span className="block text-sm text-fg-faint">
                    They pick their own PIN — this profile is waiting for them
                  </span>
                </button>
              )}

              {confirming === "pin" ? (
                <div className="flex items-center gap-3 rounded-md border border-line px-5 py-2.5">
                  <span className="flex-1 text-sm">
                    Replace their PIN? The old code stops working immediately.
                  </span>
                  <button type="button" onClick={() => setConfirming(null)} className="font-mono text-xs text-fg-faint">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={resetPin}
                    disabled={busy === "pin"}
                    className="text-accent"
                  >
                    {busy === "pin" ? "Resetting…" : "Reset PIN"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={ACTION}
                  onClick={() => setConfirming("pin")}
                  disabled={person.role === "user"}
                >
                  Reset PIN
                  <span className="block text-sm text-fg-faint">
                    {person.role === "user"
                      ? "This profile opens without a PIN"
                      : "A new 6-digit code, shown once and emailed"}
                  </span>
                </button>
              )}

              {confirming === "role" ? (
                <div className="flex items-center gap-3 rounded-md border border-line px-5 py-2.5">
                  <span className="flex-1 text-sm">
                    Make {person.name.split(" ")[0]}{" "}
                    {person.role === "admin" ? "a co-author" : "an admin"}?
                  </span>
                  <button type="button" onClick={() => setConfirming(null)} className="font-mono text-xs text-fg-faint">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={toggleRole}
                    disabled={busy === "role"}
                    className="text-accent"
                  >
                    {busy === "role" ? "Changing…" : "Change role"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={ACTION}
                  onClick={() => setConfirming("role")}
                  disabled={isSelf}
                >
                  {person.role === "admin" ? "Make co-author" : "Make admin"}
                  <span className="block text-sm text-fg-faint">
                    {isSelf
                      ? "You cannot change your own role"
                      : person.role === "admin"
                        ? "They keep adding memories, without managing people"
                        : "Full access, including people and deletion"}
                  </span>
                </button>
              )}

              {confirming === "status" ? (
                <div className="flex items-center gap-3 rounded-md border border-line px-5 py-2.5">
                  <span className="flex-1 text-sm">
                    {person.status === "deactivated"
                      ? `Let ${person.name.split(" ")[0]} sign in again?`
                      : `Block ${person.name.split(" ")[0]} from signing in? Their memories stay.`}
                  </span>
                  <button type="button" onClick={() => setConfirming(null)} className="font-mono text-xs text-fg-faint">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={toggleStatus}
                    disabled={busy === "status"}
                    style={{
                      color:
                        person.status === "deactivated" ? "var(--accent)" : "var(--destructive)",
                    }}
                  >
                    {busy === "status"
                      ? "Saving…"
                      : person.status === "deactivated"
                        ? "Reactivate"
                        : "Deactivate"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={ACTION}
                  onClick={() => setConfirming("status")}
                  disabled={isSelf}
                  style={
                    person.status === "deactivated" ? undefined : { borderColor: "var(--line)" }
                  }
                >
                  <span
                    style={{
                      color:
                        person.status === "deactivated" ? "var(--fg)" : "var(--destructive)",
                    }}
                  >
                    {person.status === "deactivated" ? "Reactivate profile" : "Deactivate profile"}
                  </span>
                  <span className="block text-sm text-fg-faint">
                    {isSelf
                      ? "You cannot deactivate yourself"
                      : "Blocks sign-in; nothing they added is touched"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
