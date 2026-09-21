import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, API_ORIGIN } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { SignInPage } from "@/pages/SignInPage";
import { useWorkspaceTheme } from "@/lib/useWorkspaceTheme";
import { isGenuinelyMissing } from "@/lib/missingOrUnreachable";
import { PostcardFront, PostcardBack } from "@/components/admin/PostcardPreview";
import { PaymentCell, type FamilyPayment } from "./PaymentCell";

/**
 * The platform owner's dashboard (M55) — information, never content.
 *
 * Not the family owner's page. A family owner administers one archive and can
 * read every memory in it; the platform owner sees how many families exist,
 * how big they are and whether anyone is using them, and has no route to a
 * single photograph. That boundary is enforced in the backend, not here — but
 * this page is written so it could not display content even if it arrived.
 *
 * Its failed states are now inspectable without a platform-owner session
 * (M221) — the three queries can be failed one at a time:
 *
 *   /dev/pages/owner?mode=empty&role=admin                        launch day
 *   /dev/pages/owner?mode=empty&role=admin&fail=/owner/families    the outage door
 *   /dev/pages/owner?mode=empty&role=admin&fail=/owner/door        the doorstep withholds
 *   /dev/pages/owner?mode=empty&role=admin&fail=/owner/health      four dashes
 *   /dev/pages/owner?mode=notfound&role=admin                      a stranger, unchanged
 *
 * The last one is the control that matters: a stranger must still get the
 * bare "Nothing here." with no reason and no retry, or the outage wording
 * added for the owner has leaked the distinction the 404 exists to hide.
 *
 * Reachable only by typing `/owner`. Linked from no family navigation, the
 * same convention as `/admin`, and every refusal behind it is 404-shaped so
 * a family admin who guesses the path learns only that there is nothing
 * there.
 *
 * Signing in happens here as well as at `/login` — see the note above the
 * `!signedIn` branch for why that costs the 404 nothing. The states gallery
 * cannot reach that branch, because its stub answers every `/auth/session`
 * with a session; to look at it, sign out and open `/owner`.
 */

interface FamilyRow {
  archive_id: string | null;
  family_name: string | null;
  email: string;
  created_at: string;
  is_platform_owner: boolean;
  /*
    `null` when that count could not be read (M221). A real zero is a real
    zero — a new family genuinely has none — so the type has to carry the
    difference the backend now sends.
  */
  members: number | null;
  channels: number | null;
  media_files: number | null;
  storage_bytes: number | null;
  last_activity: string | null;
  /*
    Three answers, not two (M221). `false` is "no trusted screen"; `null` is
    "the installations table could not be read", and the difference decides
    whether somebody rings this family to ask why they never set it up.
  */
  screen_paired: boolean | null;
  screen_last_seen: string | null;
  subscription: string;
  /** The family row's id — the payment routes are keyed on it (055). */
  family_id: string;
  /** The manual-invoice state machine (055); absent from an older API. */
  payment?: FamilyPayment;
}

interface Health {
  /**
   * Three outcomes, not two (M68).
   *
   * "down" is a database nobody can reach. "error" is one that answered and
   * refused — a renamed column, a permission fault. They need different
   * reactions from the person reading this page, so they are different words.
   */
  database: "up" | "down" | "error";
  detail: string | null;
  families: number | null;
  memories: number | null;
  subscriptions: number | null;
  errors_24h: number | null;
  storage: number | null;
}

interface DoorRequest {
  id: string;
  email: string;
  name: string | null;
  note: string | null;
  status: "pending" | "invited" | "dismissed";
  created_at: string;
  /** 057 — which configuration and billing they chose on the request page. */
  interested_tier?: "digital" | "dock" | null;
  billing_period?: "monthly" | "yearly" | null;
}

interface FoundingInvitation {
  id: string;
  email: string;
  note: string | null;
  created_at: string;
  state: "waiting" | "accepted" | "expired" | "revoked";
  expires_at: string;
}

const HEAD = "px-3 py-2 text-left font-mono text-[10px] tracking-[0.16em] text-fg-faint";

/** A figure, or a dash when that particular read failed (M221). */
const count = (n: number | null) =>
  n === null ? <span style={{ color: "var(--fg-faint)" }}>—</span> : n;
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
function Status({
  label,
  state,
  value,
  note,
}: {
  label: string;
  /** `idle` is "not answered yet" — grey, never a verdict. */
  state: "ok" | "warn" | "bad" | "idle";
  value: string;
  note?: string | null;
}) {
  const colour =
    state === "ok"
      ? "var(--accent)"
      : state === "warn"
        ? "#d8a33c"
        : state === "bad"
          ? "var(--destructive-soft)"
          : "rgba(var(--ink),.25)";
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
      {note && (
        <p className="mt-1 break-words text-[11px] leading-[1.4] text-fg-faint">{note}</p>
      )}
    </div>
  );
}

/**
 * The doorstep (M44): who is asking, and who has been let in.
 *
 * The only writes on this surface, and deliberately so — minting an
 * invitation is what the platform owner is actually *for*. They touch
 * `founding_invitations` and `invitation_requests`, which hold an address and
 * a note and belong to no family, so the information-never-content boundary
 * the rest of this page keeps is not bent to make room for them.
 */
function Doorstep() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [minted, setMinted] = useState<{ email: string; link: string; sent: boolean } | null>(null);

  const { data, isPending: doorPending, isError: doorFailed } = useQuery({
    queryKey: ["owner", "door"],
    queryFn: () => api.get<{ requests: DoorRequest[]; invitations: FoundingInvitation[] }>("/owner/door"),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["owner", "door"] });
    void queryClient.invalidateQueries({ queryKey: ["owner", "families"] });
  };

  const invite = useMutation({
    mutationFn: (body: { email: string; note?: string }) =>
      api.post<{ email: string; link: string; sent: boolean }>("/owner/door/invitations", body),
    onSuccess: (res) => {
      setMinted(res);
      setEmail("");
      setNote("");
      setError(null);
      refresh();
    },
    onError: (err: unknown) =>
      setError(err instanceof Error ? err.message : "That could not be sent."),
  });

  const revoke = useMutation({
    mutationFn: (id: string) => api.post(`/owner/door/invitations/${id}/revoke`, {}),
    onSuccess: refresh,
  });

  const dismiss = useMutation({
    mutationFn: (id: string) => api.post(`/owner/door/requests/${id}/dismiss`, {}),
    onSuccess: refresh,
  });

  function send(event: FormEvent) {
    event.preventDefault();
    invite.mutate({ email: email.trim(), note: note.trim() || undefined });
  }

  const waiting = (data?.requests ?? []).filter((r) => r.status === "pending");
  const live = (data?.invitations ?? []).filter((i) => i.state === "waiting");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col rounded-[12px] border border-line-soft p-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">INVITE SOMEBODY</p>

        <form onSubmit={send} className="mt-3.5 flex flex-1 flex-col gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="their@email.com"
            className="h-[44px] w-full rounded-[10px] border bg-transparent px-3.5 text-sm outline-none focus:border-accent"
            style={{ borderColor: "rgba(var(--ink),.22)" }}
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="A note to yourself — who they are, where you met"
            className="h-[44px] w-full rounded-[10px] border bg-transparent px-3.5 text-sm outline-none focus:border-accent"
            style={{ borderColor: "rgba(var(--ink),.22)" }}
          />
          {/*
            The action sits in the card's bottom-right corner.

            Left-aligned under two full-width fields it left a wide dead gap
            beside it and read as an afterthought. On the right it closes the
            form the way the eye already travels — down the fields, out to the
            corner — and the card reads as a finished shape.
          */}
          {/*
            Reserved, and above the action rather than below it. Kept in the
            layout at all times so a failure never shifts the card, but read
            before the button, which is the order somebody actually needs it
            in — and it no longer holds the action off the card's floor.
          */}
          <p
            role="alert"
            className="mt-auto h-5 text-sm text-destructive-soft"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <button
            type="submit"
            disabled={invite.isPending}
            className="pressable self-end rounded-full px-[22px] py-[11px] text-sm font-medium text-white disabled:opacity-40"
            style={{ background: "var(--accent)" }}
          >
            {invite.isPending ? "Sending…" : "Send an invitation"}
          </button>
        </form>

        {/*
          The link exists in readable form exactly once — here and in the
          email. The row keeps only its hash, so this is the only chance to
          hand it over by another route if mail does not arrive.
        */}
        {minted && (
          <div
            className="mt-2 rounded-[10px] p-3"
            style={{ background: "rgba(var(--accent-channels),.10)", border: "1px solid rgba(var(--accent-channels),.35)" }}
          >
            <p className="text-sm">
              {minted.sent ? `Sent to ${minted.email}.` : `Mail failed — hand this to ${minted.email}.`}
            </p>
            <p className="mt-1.5 break-all font-mono text-[11px] text-fg-muted">{minted.link}</p>
            <button
              type="button"
              onClick={() => void navigator.clipboard.writeText(minted.link)}
              className="mt-2 text-xs text-accent underline underline-offset-2"
            >
              Copy the link
            </button>
          </div>
        )}
      </div>

      <div className="rounded-[12px] border border-line-soft p-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
          {/*
            The header must not contradict its own body (M221). Its sibling
            forty lines down already withholds; this one printed
            "ASKING · 0" straight above the sentence explaining that the
            list could not be read.
          */}
          ASKING{doorPending || doorFailed ? "" : ` · ${waiting.length}`}
        </p>
        <div className="scroll-thin mt-3 max-h-[220px] overflow-y-auto pr-1">
          {(doorPending || doorFailed) && (
            <p className="py-6 text-center text-sm text-fg-muted">
              {doorPending
                ? "Checking…"
                : "This could not be loaded, so we cannot say who is asking."}
            </p>
          )}
          {!doorPending && !doorFailed && waiting.length === 0 && (
            <p className="py-6 text-center text-sm text-fg-muted">
              People who ask for an invitation appear here, with what they wrote.
            </p>
          )}
          {waiting.map((r) => (
            <div key={r.id} className="border-t border-line-soft py-3 first:border-t-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm">{r.name || r.email}</span>
                <span className="flex-none text-xs text-fg-faint">{when(r.created_at)}</span>
              </div>
              {r.name && <p className="text-xs text-fg-faint">{r.email}</p>}
              {(r.interested_tier || r.billing_period) && (
                <p className="mt-1 font-mono text-[10px] tracking-[0.14em]" style={{ color: "var(--accent-soft)" }}>
                  {r.interested_tier === "dock" ? "RECALL DOCK" : r.interested_tier === "digital" ? "RECALL" : ""}
                  {r.interested_tier && r.billing_period ? " · " : ""}
                  {r.billing_period ? r.billing_period.toUpperCase() : ""}
                </p>
              )}
              {r.note && <p className="mt-1 text-[13px] leading-[1.5] text-fg-muted">{r.note}</p>}
              <div className="mt-2 flex gap-4">
                <button
                  type="button"
                  onClick={() => invite.mutate({ email: r.email, note: r.note ?? undefined })}
                  className="text-xs text-accent"
                >
                  Invite
                </button>
                <button
                  type="button"
                  onClick={() => dismiss.mutate(r.id)}
                  className="text-xs text-fg-faint hover:text-fg"
                >
                  Set aside
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[12px] border border-line-soft p-5 lg:col-span-2">
        <p className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
          INVITATIONS OUT{doorPending || doorFailed ? "" : ` · ${live.length}`}
        </p>
        <div className="scroll-thin mt-3 max-h-[200px] overflow-y-auto pr-1">
          {/*
            The door's own list is a separate query from the page's (M205):
            the M191 gate above covers `families` and `health`, not this. On
            a failed load it said invitations "appear here until they are
            used" — an empty-state sentence for a list nobody had read.
          */}
          {(doorPending || doorFailed) && (
            <p className="py-6 text-center text-sm text-fg-muted">
              {doorPending
                ? "Checking…"
                : "This could not be loaded, so we cannot say what is outstanding."}
            </p>
          )}
          {!doorPending && !doorFailed && (data?.invitations ?? []).length === 0 && (
            <p className="py-6 text-center text-sm text-fg-muted">
              Invitations you send appear here until they are used.
            </p>
          )}
          {(data?.invitations ?? []).map((i) => (
            <div
              key={i.id}
              className="flex items-center gap-4 border-t border-line-soft py-2.5 first:border-t-0"
            >
              <span className="min-w-0 flex-1 truncate text-sm">{i.email}</span>
              <span className="flex-none text-xs text-fg-faint">
                {i.state === "waiting"
                  ? `expires ${when(i.expires_at)}`
                  : i.state === "accepted"
                    ? "accepted"
                    : i.state}
              </span>
              {i.state === "waiting" && (
                <button
                  type="button"
                  onClick={() => revoke.mutate(i.id)}
                  className="flex-none text-xs text-fg-faint hover:text-destructive-soft"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Frame 18j — the fulfilment queue. What Recall sees, not the family.
 *
 * A flat mono table, deliberately plainer than the family workspace: it is a
 * queue, not a memory. The nine internal states collapse to three the family
 * ever reads (preparing, on its way, delivered), and the failed row keeps its
 * reason and its retry here so nobody's grandmother is shown a printer error.
 *
 * The oldest card is the first row, and the header says how long it has been
 * waiting — that figure is the reason to open this page at all.
 */
interface QueueCard {
  id: string;
  kind: string;
  state: string;
  created_at: string;
  shipping_reference: string | null;
  shipping_carrier: string | null;
  failure_reason: string | null;
  channel: { number: number | null; title: string } | null;
  sender: { name: string } | null;
  recipient: { name: string } | null;
  /* The envelope (053) — the sanctioned fulfilment read. */
  deliver_to: { name: string | null; address: string | null };
}

/** The full payload for printing one card — GET /owner/fulfilment/:id/print. */
interface PrintPayload {
  id: string;
  channel: { number: number | null; title: string; description: string | null } | null;
  sender: { name: string; relationship: string | null } | null;
  recipient: { name: string } | null;
  deliver_to: { name: string | null; address: string | null };
  archive_since: string | null;
  photo_url: string | null;
}

/** How long a card has been sitting, in the words an operator would use. */
function waited(since: string): string {
  const ms = Date.now() - new Date(since).getTime();
  if (Number.isNaN(ms)) return "—";
  const days = Math.floor(ms / 86_400_000);
  if (days >= 1) return `${days} day${days === 1 ? "" : "s"}`;
  const hours = Math.floor(ms / 3_600_000);
  return hours >= 1 ? `${hours}h` : "under an hour";
}

function Fulfilment() {
  const queryClient = useQueryClient();
  const [failing, setFailing] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  /* Which card's print sheet is open, if any. */
  const [printing, setPrinting] = useState<string | null>(null);
  /* The posted-capture: which card, and the two envelope facts. */
  const [posting, setPosting] = useState<string | null>(null);
  const [carrier, setCarrier] = useState("bpost");
  const [reference, setReference] = useState("");

  const { data, isPending, isError } = useQuery({
    queryKey: ["owner", "fulfilment"],
    queryFn: () =>
      api.get<{ queued: number; inFlight: number; oldest: string | null; cards: QueueCard[] }>(
        "/owner/fulfilment"
      ),
    staleTime: 0,
  });

  const act = useMutation({
    mutationFn: ({ id, action, body }: { id: string; action: string; body?: object }) =>
      api.post(`/owner/fulfilment/${id}/${action}`, body ?? {}),
    onSuccess: async () => {
      setFailing(null);
      setReason("");
      await queryClient.invalidateQueries({ queryKey: ["owner", "fulfilment"] });
    },
  });

  const cards = data?.cards ?? [];

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
          FULFILMENT — INTERNAL
        </span>
        {/*
          The count and the age of the oldest card, or an honest silence. A
          failed read must not render "0 in the queue" — that is the one
          sentence that would stop somebody looking.
        */}
        <span className="text-sm text-fg-muted">
          {isPending
            ? "reading the queue…"
            : isError
              ? "the queue could not be read"
              : cards.length === 0
                ? "nothing waiting"
                : `${data?.queued ?? 0} in the queue · ${cards.length} in flight` +
                  (data?.oldest ? ` · oldest ${waited(data.oldest)}` : "")}
        </span>
      </div>

      {!isPending && !isError && cards.length > 0 && (
        <div className="mt-3 rounded-[12px] border border-line-soft">
          <table className="w-full border-collapse">
            <thead className="sticky top-0" style={{ background: "#161311" }}>
              <tr>
                <th className={HEAD}>CARD</th>
                <th className={HEAD}>DELIVER TO</th>
                <th className={HEAD}>FROM</th>
                <th className={HEAD}>CREATED</th>
                <th className={HEAD}>STATUS</th>
                <th className={HEAD}>SHIPPING</th>
                <th className={HEAD}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {cards.map((c) => {
                const number =
                  typeof c.channel?.number === "number"
                    ? String(c.channel.number).padStart(2, "0")
                    : "--";
                const shipping =
                  c.state === "failed"
                    ? c.failure_reason || "no reason recorded"
                    : [c.shipping_carrier, c.shipping_reference].filter(Boolean).join(" · ");
                return (
                  <tr key={c.id} className="border-t border-line-soft align-top">
                    <td className={`${CELL} font-mono`}>
                      {number} — {c.channel?.title ?? "no channel"} ·{" "}
                      {c.kind === "postcard" ? "postcard" : "connected"}
                    </td>
                    <td className={CELL}>
                      <span className="block">{c.deliver_to?.name ?? c.recipient?.name ?? "—"}</span>
                      {c.deliver_to?.address ? (
                        <span className="mt-0.5 block whitespace-pre-line text-[12px] text-fg-faint">
                          {c.deliver_to.address}
                        </span>
                      ) : (
                        /* Loud, because this row cannot be posted: the family
                           has not given a postal address yet. Saying "—"
                           here would read as a formatting choice. */
                        <span className="mt-0.5 block text-[12px]" style={{ color: "var(--warn, #D9A04E)" }}>
                          no address on the archive
                        </span>
                      )}
                    </td>
                    <td className={CELL}>{c.sender?.name ?? "—"}</td>
                    <td className={CELL}>
                      {new Date(c.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                    <td className={`${CELL} font-mono`}>
                      <span style={{ color: c.state === "failed" ? "var(--destructive-soft)" : undefined }}>
                        {c.state}
                      </span>
                    </td>
                    <td className={`${CELL} font-mono text-fg-faint`}>{shipping || "—"}</td>
                    <td className={CELL}>
                      <div className="flex flex-wrap gap-1.5">
                        {(c.state === "queued" || c.state === "printing" || c.state === "failed") && (
                          <QueueButton onClick={() => setPrinting(c.id)} busy={false}>
                            Print
                          </QueueButton>
                        )}
                        {c.state === "queued" && (
                          <QueueButton
                            onClick={() => act.mutate({ id: c.id, action: "printing" })}
                            busy={act.isPending}
                          >
                            Process
                          </QueueButton>
                        )}
                        {c.state === "printing" && (
                          <>
                            <QueueButton onClick={() => setPosting(c.id)} busy={act.isPending}>
                              Posted
                            </QueueButton>
                            <QueueButton onClick={() => setFailing(c.id)} busy={act.isPending}>
                              Failed
                            </QueueButton>
                          </>
                        )}
                        {c.state === "failed" && (
                          <QueueButton
                            onClick={() => act.mutate({ id: c.id, action: "retry" })}
                            busy={act.isPending}
                          >
                            Retry
                          </QueueButton>
                        )}
                        {c.state === "shipped" && (
                          <span className="text-[12px] text-fg-faint">tracking</span>
                        )}
                      </div>

                      {posting === c.id && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <input
                            value={carrier}
                            onChange={(e) => setCarrier(e.target.value)}
                            placeholder="carrier"
                            aria-label="Carrier"
                            className="w-[90px] rounded-[8px] border border-line-soft bg-transparent px-2 py-1 text-[12px]"
                          />
                          <input
                            autoFocus
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            placeholder="tracking no. (optional)"
                            aria-label="Tracking number"
                            className="w-[150px] rounded-[8px] border border-line-soft bg-transparent px-2 py-1 text-[12px]"
                          />
                          <QueueButton
                            onClick={() =>
                              act.mutate(
                                {
                                  id: c.id,
                                  action: "sent",
                                  body: {
                                    shipping_carrier: carrier.trim(),
                                    shipping_reference: reference.trim(),
                                  },
                                },
                                { onSuccess: () => { setPosting(null); setReference(""); } }
                              )
                            }
                            busy={act.isPending}
                          >
                            It's in the post
                          </QueueButton>
                          <QueueButton onClick={() => setPosting(null)} busy={false}>
                            Cancel
                          </QueueButton>
                        </div>
                      )}

                      {failing === c.id && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <input
                            autoFocus
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="what went wrong"
                            aria-label="What went wrong"
                            className="rounded-[8px] border border-line-soft bg-transparent px-2 py-1 text-[12px]"
                          />
                          <QueueButton
                            onClick={() =>
                              act.mutate({
                                id: c.id,
                                action: "failed",
                                body: { failure_reason: reason },
                              })
                            }
                            busy={act.isPending}
                          >
                            Save
                          </QueueButton>
                          <QueueButton onClick={() => setFailing(null)} busy={false}>
                            Cancel
                          </QueueButton>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {act.isError && (
        <p className="mt-2 text-[13px]" role="alert" style={{ color: "var(--destructive-soft)" }}>
          That did not go through — the card may have been moved by somebody else. Reload the queue.
        </p>
      )}

      {printing && <PrintSheet cardId={printing} onClose={() => setPrinting(null)} />}

      <p className="mt-2 max-w-[70ch] text-[12px] leading-[1.6] text-fg-faint">
        Family-facing status stays coarse — preparing, on its way, delivered. The internal states
        never leak into the workspace.
      </p>
    </div>
  );
}

/**
 * The print sheet — one card, both faces, true postcard geometry.
 *
 * 620×440 units at A6's own ratio (148×105mm — the two differ by less than a
 * millimetre across the card, absorbed by print scaling). The owner presses
 * the browser's Print; `@media print` blanks everything but the two faces
 * and the address block, one per page, so the physical output is exactly:
 * front, back, envelope label.
 */
function PrintSheet({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["owner", "print", cardId],
    queryFn: () => api.get<PrintPayload>(`/owner/fulfilment/${cardId}/print`),
    staleTime: 0,
  });

  /*
    The card components live in the admin bundle and speak NfcCard; the print
    payload is reshaped into one rather than teaching those components a
    second shape. `id` is only a React key downstream.
  */
  const card = data
    ? ({
        id: data.id,
        label: data.channel?.title ?? "Postcard",
        tag_code: null,
        channel_id: null,
        linked_object: null,
        created_at: "",
        kind: "postcard",
        state: "queued",
        media_file_id: null,
        recurrence: "once",
        photo_mode: "chosen",
        next_send_at: null,
        sent_at: null,
        delivered_at: null,
        returned_at: null,
        failed_at: null,
        shipping_carrier: null,
        shipping_reference: null,
        archive_since: data.archive_since,
        channel: data.channel
          ? { id: "print", number: data.channel.number ?? 0, title: data.channel.title, description: data.channel.description }
          : null,
        photo: data.photo_url ? { id: "print", url: data.photo_url, caption: null } : null,
        sender: data.sender ? { id: "print", name: data.sender.name, relationship: data.sender.relationship } : null,
        recipient: data.recipient ? { id: "print", name: data.recipient.name } : null,
      } as unknown as import("@/hooks/useAdminData").NfcCard)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto p-6 print:static print:overflow-visible print:p-0"
      style={{ background: "rgba(11,11,12,.92)" }}
      role="dialog"
      aria-label="Print this card"
    >
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-sheet, .print-sheet * { visibility: visible; }
          .print-sheet { position: absolute; inset: 0; background: white; }
          .print-face { page-break-after: always; }
        }
      `}</style>

      <div className="mx-auto flex max-w-[700px] flex-col items-center gap-6">
        <div className="flex w-full items-center justify-between print:hidden">
          <p className="font-mono text-[11px] tracking-[0.16em] text-fg-faint">
            PRINT — FRONT, BACK, THEN THE LABEL
          </p>
          <div className="flex gap-2">
            <QueueButton onClick={() => window.print()} busy={false}>
              Print
            </QueueButton>
            <QueueButton onClick={onClose} busy={false}>
              Close
            </QueueButton>
          </div>
        </div>

        {isPending && <p className="text-fg-muted">Preparing the card…</p>}
        {isError && (
          <p role="alert" style={{ color: "var(--destructive-soft)" }}>
            The card could not be read — it may have left the queue.
          </p>
        )}

        {card && (
          <div className="print-sheet flex flex-col items-center gap-6">
            <div className="print-face"><PostcardFront card={card} /></div>
            <div className="print-face"><PostcardBack card={card} /></div>
            {/* The envelope label: the one block that is not the card. */}
            <div
              className="print-face w-[620px] max-w-full bg-white p-10 text-black"
              style={{ font: "400 22px/1.6 'Roboto Mono', monospace" }}
            >
              <p style={{ whiteSpace: "pre-line" }}>
                {data?.deliver_to.name ?? data?.recipient?.name ?? ""}
                {"\n"}
                {data?.deliver_to.address ?? "NO ADDRESS ON THE ARCHIVE"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QueueButton({
  children,
  onClick,
  busy,
}: {
  children: React.ReactNode;
  onClick: () => void;
  busy: boolean;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onClick}
      className="rounded-full border border-line-soft px-2.5 py-1 font-mono text-[11px] disabled:opacity-50"
    >
      {children}
    </button>
  );
}

/**
 * Hardware the families asked for (052) — the Devices page's other end.
 *
 * The same shape of promise as the postcard queue: a family pressed a button
 * that says something will arrive, and this is where somebody keeps that
 * promise. Handled rows leave the list; there is no history view here
 * because the owner's question is "who is waiting", not "what have I done".
 */
interface HardwareAsk {
  id: string;
  archive_id: string;
  device_kind: "screen" | "reader_dock" | "hub";
  note: string | null;
  created_at: string;
  requester: { name: string } | null;
}

const HARDWARE_NAME: Record<HardwareAsk["device_kind"], string> = {
  screen: "screen",
  reader_dock: "card reader & dock",
  hub: "hub",
};

function DeviceRequests() {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({
    queryKey: ["owner", "device-requests"],
    queryFn: () =>
      api.get<{ waiting: number; requests: HardwareAsk[] }>("/owner/device-requests"),
    staleTime: 0,
  });

  const handled = useMutation({
    mutationFn: (id: string) => api.post(`/owner/device-requests/${id}/handled`, {}),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["owner", "device-requests"] }),
  });

  const rows = data?.requests ?? [];

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
          HARDWARE REQUESTS
        </span>
        <span className="text-sm text-fg-muted">
          {isPending
            ? "reading…"
            : isError
              ? "the requests could not be read"
              : rows.length === 0
                ? "nobody waiting"
                : `${rows.length} waiting`}
        </span>
      </div>

      {!isPending && !isError && rows.length > 0 && (
        <div className="mt-3 rounded-[12px] border border-line-soft">
          <table className="w-full border-collapse">
            <thead className="sticky top-0" style={{ background: "#161311" }}>
              <tr>
                <th className={HEAD}>DEVICE</th>
                <th className={HEAD}>ASKED BY</th>
                <th className={HEAD}>WHEN</th>
                <th className={HEAD}>NOTE</th>
                <th className={HEAD}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line-soft">
                  <td className={`${CELL} font-mono`}>{HARDWARE_NAME[r.device_kind]}</td>
                  <td className={CELL}>{r.requester?.name ?? "—"}</td>
                  <td className={CELL}>
                    {new Date(r.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td className={`${CELL} text-fg-faint`}>{r.note ?? "—"}</td>
                  <td className={CELL}>
                    <QueueButton
                      onClick={() => handled.mutate(r.id)}
                      busy={handled.isPending}
                    >
                      Handled
                    </QueueButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * The drive the family keeps (M241).
 *
 * The Recall Archive home visit ends with a memory stick, and this is what
 * fills it: one zip with every photograph, every recording and a page that
 * reads them without Recall and without a subscription.
 *
 * A plain link, not a fetch. The response is a stream that can run to
 * hundreds of megabytes, and the browser's own download handles that — and
 * shows its own progress — where an in-page fetch would hold the whole
 * archive in the tab's memory first. `download` is absent on purpose: the
 * filename comes from the server's Content-Disposition, which is where the
 * date in it is decided.
 *
 * The platform owner's own row owns no archive (M55), so it has nothing to
 * export and says so instead of offering a button that would 409.
 */
function ExportArchiveButton({
  familyId,
  isPlatformRow,
}: {
  familyId: string;
  isPlatformRow: boolean;
}) {
  if (isPlatformRow) return <span className="text-fg-faint">—</span>;
  return (
    <a
      href={`${API_ORIGIN}/api/owner/families/${familyId}/export`}
      className="pressable inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] leading-none"
      style={{ border: "1px solid rgba(var(--ink),.2)" }}
      title="One zip: every photograph, every recording, and a page that opens without Recall"
    >
      Export archive
    </a>
  );
}

export function OwnerDashboard() {
  const navigate = useNavigate();
  const { attrs } = useWorkspaceTheme();
  const { signedIn, loading: sessionLoading } = useAuth();

  const {
    data: health,
    isLoading: isLoadingHealth,
    isError: healthUnavailable,
  } = useQuery({
    queryKey: ["owner", "health"],
    queryFn: () => api.get<Health>("/owner/health"),
    // Health is about right now, so it is never served from a cache.
    staleTime: 0,
    refetchOnMount: "always",
    // Nobody is asking until somebody is here. See the door below.
    enabled: signedIn,
  });

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["owner", "families"],
    queryFn: () => api.get<{ families: FamilyRow[]; database: string }>("/owner/families"),
    enabled: signedIn,
  });

  const families = data?.families ?? [];

  /** A number, or a dash — never a zero invented to fill the space. */
  const num = (value: number | null | undefined) =>
    value === null || value === undefined ? "—" : String(value);

  // The counts are only as trustworthy as the probe that fetched them.
  const healthState: "ok" | "idle" =
    !isLoadingHealth && health?.database === "up" ? "ok" : "idle";

  /*
   * A 404 is what a non-owner gets, and it is also what an outage gets. The
   * page says the same thing either way rather than guessing which happened
   * — that ambiguity is the point of the 404, and inventing a friendlier
   * explanation here would leak the distinction the backend refuses to make.
   */
  /*
    Nothing paints until the answer is in (M191).

    The refusal below was right and fired too late: `isError` is false while
    the request is in flight, and the client retries once, so a family session
    that opened this address watched the **whole platform console** render —
    section headings, counts, and a live Send button — for the length of two
    failed requests before it collapsed to "Nothing here." No family's data was
    ever in it, but the shape of the console is itself something a stranger
    should not be handed, and a button that looks pressable is worse.

    So loading is treated as not-yet-allowed rather than as allowed-with-no-data.
    The wait is the same either way for the platform owner; the difference is
    only that nobody sees the room before the door is answered.
  */
  /*
    THE DOOR IS ON THIS ADDRESS TOO (owner, 21 Sep 2026: "build it so i can
    just also login here, with needing to go to the public page").

    Before this, signing in to the platform console meant typing /login,
    signing in, landing on a family chooser, and then typing /owner by hand —
    a detour with nothing in it, because the server has known since M40 where
    to send this credential: `POST /family/login` answers `next: "/owner"` for
    the platform owner and `next: "/profiles"` for everyone else. The only
    thing missing was a place to type it here.

    So a visitor with no session gets the product's own door, unchanged and
    whole, rendered under this address. Signing in on it goes wherever the
    server says, which for the platform owner is the page already underneath.

    THIS DISCLOSES NOTHING THAT /login DOES NOT. The 404-shaped refusal this
    page is built around protects against a *signed-in family admin* who
    guesses the address — the comment at the top of this file says so, and
    that person is untouched: they have a session, so they fall straight
    through to `OwnerDoor` and its bare "Nothing here." A stranger with no
    session now sees the public sign-in page, byte for byte the same one they
    would have got by typing /login, so guessing this address still teaches
    them nothing. Re-using the real door rather than writing a second form
    here is what keeps that true — a bespoke "platform sign-in" box would
    have announced exactly what the 404 exists to hide.
  */
  if (sessionLoading) return <OwnerDoor waiting outage={false} />;
  if (!signedIn) return <SignInPage />;

  if (isPending || isError) {
    /*
      A refusal and an outage are not the same news for the person who owns
      the platform (M221).

      The 404 has to stay ambiguous — that is the whole point of it, and the
      paragraph above is right about why. A **503** carries no such secret:
      the backend chose to say "I could not read the families", and it says
      that only to a caller it has already confirmed is the platform owner.
      Passing it through as "Nothing here." tells the one person who can act
      on an outage that they have lost their access instead.

      Found by putting this page in the states gallery and failing one query
      at a time. It was invisible before this week for a plain reason: the
      route used to answer 200 with an empty list, so this branch could not
      be reached by a database failure at all.
    */
    return <OwnerDoor waiting={isPending && !isError} outage={isError && !isGenuinelyMissing(error)} />;
  }

  return (
    /*
     * This one frames itself, deliberately (M75).
     *
     * `/owner` renders straight under the app's `main` — it is inside
     * neither shell, because it belongs to no family and wears none of
     * their furniture. So the frame is its own, like `Sheet` and `AddFlow`.
     */
    <div {...attrs} className="flex h-full min-h-0 flex-col px-10 pt-8" style={{ background: "var(--ground)" }}>
      {/*
        Stacked on a phone. Side by side, the exit button squeezed the
        sentence into a 95px column — eight lines of two words. A
        `flex-none` button beside flowing text will always win that fight
        at 375px, so it takes its own row instead.
      */}
      <div className="flex flex-none flex-col items-start justify-between gap-3 md:flex-row md:gap-6">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.01em]">Recall</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Every family on the platform. Information only — no archive's contents are reachable
            from this page.
          </p>
        </div>

        {/*
          A way out (M68).
          
          The page being unlinked is deliberate — families must not find it
          (M55) — but that is about how you *arrive*. It left its one user in
          a room with no door, which is a different thing and just an
          oversight. Reaching it still means typing /owner.
        */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="pressable order-first flex-none self-end rounded-full border border-line px-[18px] py-2.5 text-[13px] md:order-none md:self-auto"
        >
          Leave the platform view
        </button>
      </div>

      {/*
        The three numbers the owner asked for by name — "the active families,
        how many memories are created, how many subscriptions" — then the
        database light, then errors as a quieter fourth.
      */}
      <div className="mt-6 flex flex-none flex-wrap gap-3">
        <Status label="FAMILIES" state={healthState} value={num(health?.families)} />
        <Status label="MEMORIES" state={healthState} value={num(health?.memories)} />
        <Status
          label="SUBSCRIPTIONS"
          state={healthState}
          value={num(health?.subscriptions)}
          // Zero is the truth, not a failure: no plan exists to subscribe to
          // yet. Said out loud so the number does not read as broken.
          note={health?.subscriptions === 0 ? "No plans yet" : null}
        />
        <Status
          /*
           * Four outcomes, and "still asking" is one of them (M68).
           *
           * This used to be a bare `database === "up" ? green : red`, so a
           * page that had not answered yet — or one being read by somebody
           * who is not the platform owner, whose request 404s — showed a
           * confident red "Unreachable" about a database that was perfectly
           * fine. It reported the *frontend's* ignorance as the database's
           * condition, which is the same mistake the backend was making from
           * the other end.
           */
          label="DATABASE"
          state={
            isLoadingHealth
              ? "idle"
              : // A probe that never answered is grey, not red: `idle` is
                // "not answered yet", which is exactly what this is. Red is
                // reserved for a database that actually said something bad.
                healthUnavailable
                ? "idle"
                : health?.database === "up"
                  ? "ok"
                  : health?.database === "error"
                    ? "warn"
                    : "bad"
          }
          value={
            isLoadingHealth
              ? "Checking…"
              : healthUnavailable
                ? /*
                    "Could not check" — not "No answer" (M191).

                    A failed probe used to paint the same red "No answer" as a
                    database that is genuinely down. Those are three different
                    facts — not allowed, genuinely empty, could not load — and
                    this line was collapsing them into the most alarming one.
                    It would have told the owner his database was unreachable
                    on a day when only the probe had failed. Same rule as the
                    admin lists: a load that did not arrive is not an answer.
                  */
                  "Could not check"
                : health?.database === "up"
                  ? "Reachable"
                  : health?.database === "error"
                    ? "Answering with errors"
                    : health
                      ? "Unreachable"
                      : "No answer"
          }
          note={health?.detail ?? null}
        />
        <Status
          label="ERRORS · 24H"
          state={!health?.errors_24h ? healthState : health.errors_24h > 10 ? "bad" : "warn"}
          value={num(health?.errors_24h)}
        />
      </div>

      {/*
        The page itself does not scroll; the region below it does, and each
        list inside that scrolls within its own edges.
      */}
      <div className="scroll-thin mt-7 min-h-0 flex-1 overflow-y-auto pr-1">
        <Doorstep />

        <Fulfilment />

        <DeviceRequests />

        <div className="mt-7 rounded-[12px] border border-line-soft">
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
              <th className={HEAD}>ARCHIVE</th>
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
                        style={{ background: "rgba(var(--accent-channels),.16)", color: "var(--accent-soft)" }}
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
                <td className={CELL}>{count(f.members)}</td>
                <td className={CELL}>{count(f.channels)}</td>
                <td className={CELL}>{count(f.media_files)}</td>
                <td className={CELL}>
                  {f.screen_paired === null ? (
                    <span className="text-fg-faint" title="The screens could not be read.">
                      —
                    </span>
                  ) : f.screen_paired ? (
                    <span title={f.screen_last_seen ? when(f.screen_last_seen) : undefined}>
                      Paired
                    </span>
                  ) : (
                    <span className="text-fg-faint">None</span>
                  )}
                </td>
                <td className={CELL}>{when(f.last_activity)}</td>
                <td className={`${CELL} min-w-[260px]`}>
                  <PaymentCell
                    familyId={f.family_id}
                    isPlatformRow={f.is_platform_owner}
                    payment={
                      f.payment ?? {
                        state: "none",
                        tier: null,
                        invoice_number: null,
                        invoice_amount_cents: null,
                        invoiced_at: null,
                        paid_at: null,
                        activated_at: null,
                        paused_at: null,
                      }
                    }
                  />
                </td>
                <td className={CELL}>
                  <ExportArchiveButton
                    familyId={f.family_id}
                    isPlatformRow={f.is_platform_owner}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty states say what will appear, not "no data". Past the gate
            above, this can only be a load that succeeded with nothing in it. */}
        {families.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-fg-muted">
            Every family that creates an archive will appear here, with its size and when it was
            last used.
          </p>
        )}
        </div>
      </div>

      <p className="flex-none py-4 text-xs text-fg-faint">
        Storage size is not recorded yet — the column is here so the page needs no redesign when it
        is. Plans are manual invoices (055): issue, mark paid, pause, close — each move refuses if
        another tab moved the family first.
      </p>
    </div>
  );
}

/**
 * What stands in for the console until the door is answered (M195).
 *
 * The waiting state was a bare "…", which is indistinguishable from a page
 * that has quietly broken — and it can genuinely persist: React Query pauses
 * a retry while the tab is unfocused (`retryer.js`, `canContinue` requires
 * `focusManager.isFocused()`), so a request that failed once and is waiting
 * to retry sits here until the owner comes back to the tab. That is the
 * library being sensible about background tabs; it is only cruel because the
 * screen said nothing about it.
 *
 * After a few seconds it offers a reload — and says nothing about *why*. The
 * refusal below stays deliberately identical for a stranger and for an
 * outage: a 404 is what both get, and inventing a friendlier explanation
 * here would leak exactly the distinction the backend refuses to make.
 */
function OwnerDoor({ waiting, outage }: { waiting: boolean; outage: boolean }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setSlow(true), 6000);
    return () => window.clearTimeout(timer);
  }, [waiting]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <p className="text-fg-muted">
        {waiting ? "Checking…" : outage ? "The platform could not be read." : "Nothing here."}
      </p>
      {/*
        Only for the outage. A stranger gets the bare sentence above and
        nothing else, because anything else — a reason, a retry, a tone —
        confirms there is something here to come back to.
      */}
      {outage && (
        <>
          <p className="max-w-[340px] text-[13px] leading-[1.6] text-fg-faint">
            The families could not be loaded, so nothing on this page can be trusted to be
            complete. Nothing has been changed.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full px-5 py-2.5 text-[13px]"
            style={{ border: "1px solid rgba(var(--ink),.16)", color: "rgba(var(--ink-cream),.85)" }}
          >
            Try again
          </button>
        </>
      )}
      {waiting && slow && (
        <>
          {/*
            This sentence used to name a cause: "a tab in the background waits
            before trying again". It was written *during* the investigation
            into why this screen stalls, which made it the expensive kind of
            wrong — the same class of mistake as "The screen has not been on"
            (M197), except invented while looking straight at it.

            Two things were wrong with it. It attributed the stall to a
            background tab, and this text is only ever read in a tab somebody
            is looking at. And it promised that waiting would resolve it,
            which is the one thing waiting does not do: a paused retry resumes
            on focus, so by the time these words are visible, the wait is
            already over and something else is slow.

            So it names no cause now. It says what is true — this is longer
            than it should be — and offers the act that actually changes the
            state, without claiming to know why.
          */}
          <p className="max-w-[320px] text-[13px] leading-[1.6] text-fg-faint">
            This is taking longer than it should. Reloading the page is the
            quickest way to find out whether it clears.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full px-5 py-2.5 text-[13px]"
            style={{ border: "1px solid rgba(var(--ink),.16)", color: "rgba(var(--ink-cream),.85)" }}
          >
            Reload the page
          </button>
        </>
      )}
    </div>
  );
}
