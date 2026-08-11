import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Lock } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { PinRevealDialog } from "@/components/admin/PinRevealDialog";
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
  const { setStatus, subjectName } = useDisplay();

  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A reset PIN is shown exactly once, in a reserved slot so nothing moves.
  const [newPin, setNewPin] = useState<{ pin: string; emailSent: boolean } | null>(null);
  const [confirming, setConfirming] = useState<"pin" | "role" | "status" | "remembered" | null>(null);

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
  const theirChannels = (channels ?? []).filter(
    (c) => c.author_id === person?.id || c.created_by === person?.id
  );
  const channelCount = theirChannels.length;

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
      /*
        The outcome, not a sentence about it (12c/12d). The dialog decides how
        to say "sent" or "we couldn't", and offers Try again on the failure —
        which is the live case for most families, since a contributor with no
        address never gets one.
      */
      setNewPin({ pin: result.pin, emailSent: result.emailed.success });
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

  /*
    The VISIBILITY axis (043, frame 12a's switch panel).

    Its own call to its own route, deliberately. Until now the only way to
    take a face off her screen was to pause the person, which also took away
    their sign-in — one control doing two unrelated jobs. Pressing this must
    never change anybody's access, and the backend refuses to let it: the
    visibility route writes `show_on_display` and nothing else.
  */
  /*
    A lockout is a fact with a clock, not a status (12m). The pill stays green
    and "active" beside it; this only says the door is jammed and when it
    unjams. Recomputed on render rather than held in state — a stale "locked"
    that has actually expired would send an admin chasing a problem that
    solved itself.
  */
  const lockedUntil = person?.locked_until ? new Date(person.locked_until) : null;
  const locked = !!lockedUntil && lockedUntil.getTime() > Date.now();
  const lockMinutes = locked
    ? Math.max(1, Math.round((lockedUntil!.getTime() - Date.now()) / 60000))
    : 0;

  const clearLockout = () =>
    run("lockout", async () => {
      await api.post(`/people/${id}/clear-lockout`);
    });

  const visible = person?.show_on_display !== false;
  const toggleVisibility = () =>
    run("visibility", async () => {
      await api.patch(`/people/${id}/visibility`, { show_on_display: !visible });
    });

  /*
    Marking somebody remembered is the heaviest action on this page, so it
    goes through the same confirm step as the destructive ones — and it is
    never offered for yourself, which the backend also refuses (the misclick
    that locks an admin out of their own family's archive). `isSelf` is
    already computed below for the other self-guards; this reuses it.
  */
  const setRemembered = () =>
    run("remembered", async () => {
      await api.patch(`/people/${id}/status`, { status: "remembered" });
    });

  if (isLoading || !person) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-fg-muted">{isLoading ? "Loading…" : "This person was not found."}</p>
      </div>
    );
  }

  /* min-h-[48px] is 12p's rule, and it is the phone that needs it: these rows
     are ~44px from their padding alone, which is under every touch guideline
     and this page is mostly used one-handed. */
  const ACTION =
    "min-h-[48px] rounded-md border border-line px-5 py-2.5 text-left transition-colors hover:border-accent disabled:opacity-40";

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
      <div className="mt-[3vh] grid min-h-0 flex-1 grid-cols-1 gap-8 md:grid-cols-[minmax(260px,1fr)_2fr] md:grid-rows-[minmax(0,1fr)] md:gap-[4vw]">
        {/* Who they are */}
        <div className="flex flex-col items-center gap-4 text-center">
          {person.profile_picture_url ? (
            <img
              src={person.profile_picture_url}
              alt=""
              className="h-28 w-28 rounded-full object-cover md:h-40 md:w-40"
            />
          ) : (
            /* Same two sizes as the photo above it. */
            <>
              <span className="md:hidden">
                <InitialsAvatar name={person.name} size={112} />
              </span>
              <span className="hidden md:block">
                <InitialsAvatar name={person.name} size={160} />
              </span>
            </>
          )}
          <div>
            <h1 className="text-3xl font-bold">{person.name}</h1>
            <p className="mt-1 text-fg-muted">
              {[person.relationship, roleLabel(person.role)].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span className="inline-flex items-center gap-2">
            <StatusPill status={person.status} />
            {/*
              Beside the pill, never instead of it (12m). A locked person is
              still active — the door is jammed, not closed — and colouring
              the pill would say the opposite.
            */}
            {locked && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.12em]"
                style={{ background: "rgba(255,255,255,.08)", color: "var(--accent-soft)" }}
              >
                <Lock size={10} strokeWidth={2} aria-hidden />
                LOCKED · {lockMinutes} MIN
              </span>
            )}
          </span>
          <p className="text-sm text-fg-faint">
            {channelCount} channel{channelCount === 1 ? "" : "s"} in the archive
          </p>
        </div>

        {/* Details and the admin's levers */}
        <div className="scroll-thin min-h-0 md:overflow-y-auto pr-2">
          <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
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

            {/* The PIN gets a surface of its own now (12c–12f), not a line
                of 14px text under a button. Errors keep their reserved row. */}
            <p
              role="alert"
              className="h-6 text-sm text-destructive-soft"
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


              {/*
                What the access axis means right now, said in a sentence
                (frames 12k, 12l, 12m). An admin arrives at this page because
                somebody cannot get in; the state pill alone does not tell
                them what to do about it.
              */}
              {(locked || person.status === "pending" || person.status === "deactivated" ||
                person.status === "remembered") && (
                <p
                  className="mt-4 rounded-[16px] p-[13px_16px] text-[13px] leading-[1.55]"
                  style={{
                    background: "rgba(255,255,255,.04)",
                    color: "rgba(255,255,255,.7)",
                  }}
                >
                  {locked ? (
                    <>
                      Too many wrong PIN attempts. It clears itself in {lockMinutes}{" "}
                      {lockMinutes === 1 ? "minute" : "minutes"} — or{" "}
                      <button
                        type="button"
                        onClick={clearLockout}
                        disabled={busy === "lockout"}
                        className="underline underline-offset-2 disabled:opacity-40"
                        style={{ color: "var(--accent-soft)" }}
                      >
                        {busy === "lockout" ? "clearing…" : "clear it now"}
                      </button>{" "}
                      if they are waiting on the phone. Their PIN still has to be right.
                    </>
                  ) : person.status === "pending" ? (
                    <>
                      The invitation was never completed, so there is no code to reset.
                      Resending it is the way in.
                    </>
                  ) : person.status === "deactivated" ? (
                    <>
                      Paused: they cannot sign in, and their face is{" "}
                      {visible ? "still on" : "off"} her screen. Everything they added stays.
                    </>
                  ) : (
                    <>
                      Kept as a memory. They cannot sign in and Recall does not write to
                      them. Everything they added stays exactly where it is.
                    </>
                  )}
                </p>
              )}

              {/* ── The visibility axis (043, frame 12a) ─────────────────── */}
              <div
                className="mt-4 rounded-[24px] p-[22px_24px]"
                style={{ background: "rgba(0,0,0,.25)", border: "1px solid rgba(255,255,255,.22)" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="min-w-[280px] flex-1">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={visible}
                        aria-label={`Show ${person.name} on the display`}
                        disabled={busy === "visibility"}
                        onClick={toggleVisibility}
                        className="flex h-[28px] w-[48px] flex-none items-center rounded-full px-[3px] transition-colors disabled:opacity-50"
                        style={{
                          background: visible
                            ? "oklch(0.68 0.13 55 / 0.22)"
                            : "rgba(255,255,255,.08)",
                          border: `1px solid ${visible ? "oklch(0.78 0.1 55)" : "rgba(255,255,255,.2)"}`,
                          justifyContent: visible ? "flex-end" : "flex-start",
                        }}
                      >
                        <span className="h-5 w-5 rounded-full" style={{ background: "#F2F1EE" }} />
                      </button>
                      <span className="text-[15px]" style={{ color: "var(--fg)" }}>
                        Show on {subjectName?.trim() || "her"}&apos;s screen
                      </span>
                      <span
                        className="font-mono text-[11px] tracking-[0.12em]"
                        style={{ color: visible ? "#F2F1EE" : "rgba(255,255,255,.45)" }}
                      >
                        {busy === "visibility" ? "SAVING" : visible ? "SHOWN" : "HIDDEN"}
                      </span>
                    </div>
                    <p className="mt-3 text-[13px] leading-[1.6]" style={{ color: "rgba(255,255,255,.55)" }}>
                      {visible
                        ? `She sees their photo and name in her people view.`
                        : `Their face is not on her screen.`}{" "}
                      {/* The reassurance is the point of splitting the axes:
                          hiding a face is not taking anything away. */}
                      Their memories stay either way.
                    </p>
                  </div>

                  {/*
                    What the switch is about, shown rather than described (12a,
                    12q). On a phone this sits *underneath* the switch instead
                    of beside it — `flex-wrap` plus a full-width basis below
                    md — because cause and effect have to stay touching, and a
                    390px screen has no room for two columns.

                    It is fed from the channels already loaded, so it is their
                    real first channel and not a drawn stand-in. When the
                    switch is off the card dims and says so: the point of the
                    visibility axis is that this is the only thing that changes.
                  */}
                  <div
                    className="w-full flex-none rounded-[18px] p-[16px_18px] md:w-[210px]"
                    style={{
                      background: "rgba(255,255,255,.04)",
                      border: "1px solid rgba(255,255,255,.1)",
                      opacity: visible ? 1 : 0.45,
                      transition: "opacity .18s",
                    }}
                  >
                    <p className="label-caps" style={{ color: "rgba(255,255,255,.45)" }}>
                      On her screen
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      {person.profile_picture_url ? (
                        <img
                          src={person.profile_picture_url}
                          alt=""
                          className="h-11 w-11 flex-none rounded-full object-cover"
                        />
                      ) : (
                        <InitialsAvatar name={person.name} size={44} />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[14px]" style={{ color: "var(--fg)" }}>
                          {person.name}
                        </p>
                        <p
                          className="truncate font-mono text-[10px] tracking-[0.12em]"
                          style={{ color: "rgba(255,255,255,.45)" }}
                        >
                          {theirChannels[0]
                            ? `CH ${String(theirChannels[0].number).padStart(2, "0")} · ${theirChannels[0].title.toUpperCase()}`
                            : "NO CHANNEL YET"}
                        </p>
                      </div>
                    </div>
                    <p
                      className="mt-3 text-[12px] leading-[1.5]"
                      style={{ color: "rgba(255,255,255,.45)" }}
                    >
                      {visible
                        ? "Her people view, as it looks now."
                        : "Not in her people view."}
                    </p>
                  </div>
                </div>
              </div>

              {/*
                THE FENCE (12q). Everything above is an everyday errand — edit
                a profile, hand out a PIN. These two are not, and on a phone a
                flat list makes the last row look like more of the same. The
                border is the whole point: it says the list ended and something
                else began, and it is why "Pause access" no longer sits next to
                "Make admin" as though they were the same weight of decision.

                The heading is what an admin is actually here to do, and the
                line under it is the reassurance they need before doing it.
              */}
              <div
                className="mt-6 rounded-[20px] p-[18px_18px_20px]"
                style={{ border: "1px solid rgba(255,255,255,.14)" }}
              >
                <p className="label-caps" style={{ color: "rgba(255,255,255,.45)" }}>
                  If something changes
                </p>
                <p className="mt-1.5 text-[13px]" style={{ color: "rgba(255,255,255,.5)" }}>
                  Memories stay. Neither of these removes anything they added.
                </p>
                <div className="mt-4 grid gap-3">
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
                        person.status === "deactivated" ? "var(--accent)" : "var(--destructive-soft)",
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
                        person.status === "deactivated" ? "var(--fg)" : "var(--destructive-soft)",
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
              {/* ── Remembered (043, frame 12h — the owner chose amber) ──── */}
              {person.status !== "remembered" && !isSelf && (
                <div className="mt-4">
                  {confirming === "remembered" ? (
                    <div
                      className="rounded-[16px] p-4"
                      style={{
                        border: "1px solid oklch(0.68 0.13 55 / 0.4)",
                        background: "oklch(0.68 0.13 55 / 0.07)",
                      }}
                    >
                      <p className="text-[14px]" style={{ color: "var(--accent-soft)" }}>
                        Mark {person.name} as remembered?
                      </p>
                      <p className="mt-1.5 text-[13px] leading-[1.55] text-fg-muted">
                        They will no longer be able to sign in, and Recall stops writing to
                        them. Everything they added — every photograph, every caption, their
                        name on the channels they made — stays exactly where it is.
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={setRemembered}
                          disabled={busy === "remembered"}
                          className="rounded-full px-4 py-2 text-[13px] font-medium leading-none disabled:opacity-40"
                          style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
                        >
                          {busy === "remembered" ? "Saving…" : "Mark as remembered"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirming(null)}
                          className="text-[13px] text-fg-faint hover:text-fg"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirming("remembered")}
                      className="w-full rounded-[16px] p-[15px_17px] text-left"
                      style={{ border: "1px solid rgba(255,255,255,.12)" }}
                    >
                      <span style={{ color: "var(--accent-soft)" }}>Mark as remembered</span>
                      <span className="block text-sm text-fg-faint">
                        For someone who has died — keeps everything they added
                      </span>
                    </button>
                  )}
                </div>
              )}
                </div>
              </div>
            </div>
          </div>
        </div>

      {newPin && (
        <PinRevealDialog
          pin={newPin.pin}
          name={person.name}
          email={person.email}
          emailSent={newPin.emailSent}
          subject={subjectName?.trim() || "the family"}
          /*
            No `onRetryEmail`, and that is a deliberate deviation from 12d.

            The frame draws "Try again" beside the failed-email line, which
            reads as "send that code again". Recall cannot do that: the PIN is
            shown once and only its hash is kept, so the only thing behind
            that button would be issuing a NEW code — silently changing the
            digits the admin is reading off the screen, directly under a
            sentence that says "Shown once".

            The failure line already carries the whole instruction: the code
            above still works, pass it on yourself. A button that appears to
            retry and actually re-rolls is worse than no button.
          */
          onClose={() => setNewPin(null)}
        />
      )}
      </div>
    </div>
  );
}
