import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useChannels, type NfcCard } from "@/hooks/useAdminData";
import { useDisplay } from "@/lib/DisplayContext";
import { PageFrame } from "@/components/admin/kit";
import { PostcardPreview } from "@/components/admin/PostcardPreview";
import { listState } from "@/lib/listState";
import type { Channel, MediaFile, SubjectProfile } from "@/types";

/**
 * Making a postcard — design 18b → 18c → 18e → 18g.
 *
 * Four steps, and the order is the argument: the channel is asked first
 * because it is the only real question (18b), the photograph second and from
 * the channel's own pictures (18c), then one screen that shows the finished
 * card (18e), then it is gone (18g).
 *
 * Nothing is written until Send. The wizard holds its own state because a
 * half-answered card is not something a family should find in their list
 * later, and the route that finally takes it writes the whole card at once.
 */

const STEPS = ["CHANNEL", "PHOTO", "CHECK", "SEND"] as const;

function StepRail({ step }: { step: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.14em]">
      {STEPS.map((label, i) => {
        const done = i < step;
        const here = i === step;
        return (
          <span key={label} className="flex items-center gap-2">
            {i > 0 && <span style={{ color: "rgba(var(--ink),.25)" }}>—</span>}
            {/* A tick for what is behind you, the number for what is ahead —
                so the rail says how far, not just where. */}
            <span style={{ color: done ? "var(--accent-soft)" : here ? "var(--fg)" : "rgba(var(--ink),.35)" }}>
              {done ? "✓" : i + 1}
            </span>
            <span style={{ color: done ? "var(--accent-soft)" : here ? "var(--fg)" : "rgba(var(--ink),.35)" }}>
              {label}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export function NewPostcardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const { subjectName } = useDisplay();

  const [step, setStep] = useState(0);
  const [channelId, setChannelId] = useState<string | null>(null);
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<NfcCard | null>(null);

  /*
    Where the card is posted (18f). The address belongs to the PERSON, not to
    the card — "change it once and every card follows" — so it is read here
    rather than stored on the card, and a card made last month posts to
    wherever she lives now.

    ⚠ This reads the subject's `residence` from settings, which is the only
    address field every role can see. It is the field the profile page labels
    "Living place", so on most archives it is a town rather than a postal
    address — enough to confirm against, not enough to print a label from.
    The frame draws a full address; wiring a real postal one is its own piece
    of work, and pretending otherwise here would put a half-address on an
    envelope.
  */
  const { data: subject } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });
  const subjectAddress = subject?.residence?.trim() || null;

  const { data: channels, isPending: channelsPending, isError: channelsFailed } = useChannels();
  const channelState = listState({
    isPending: channelsPending,
    isError: channelsFailed,
    count: channels?.length ?? 0,
  });
  const channel = (channels ?? []).find((c) => c.id === channelId) ?? null;

  /*
    18c: the grid is the channel's OWN photographs — the brief's priority — so
    it only exists once a channel has been chosen.

    Read from the channel's own detail route, which already returns its media
    with usable urls. There is no list endpoint for media files (I looked for
    one and briefly invented it, which is how this step came to say the photos
    could not be loaded), and adding one would be a second way to ask the same
    question.
  */
  const { data: detail, isPending: mediaPending, isError: mediaFailed } = useQuery({
    queryKey: ["channel", channel?.number],
    queryFn: () => api.get<Channel & { media?: MediaFile[] }>(`/channels/${channel!.number}`),
    enabled: !!channel,
  });
  const photos = useMemo(
    () => (detail?.media ?? []).filter((m) => m.file_type !== "video"),
    [detail]
  );
  const mediaState = listState({
    isPending: mediaPending,
    isError: mediaFailed,
    count: photos.length,
  });

  /* The card as it will be printed, assembled from what has been chosen — the
     same shape the API returns, so the preview and the posted card are one
     component fed the same way. */
  const draft = useMemo<NfcCard | null>(() => {
    if (!channel) return null;
    const photo = photos.find((p) => p.id === mediaId) ?? null;
    return {
      id: "preview",
      label: "Postcard",
      tag_code: null,
      channel_id: channel.id,
      linked_object: null,
      created_at: new Date().toISOString(),
      kind: "postcard",
      state: "draft",
      media_file_id: mediaId,
      recurrence: "once",
      photo_mode: "chosen",
      next_send_at: null,
      sent_at: null,
      delivered_at: null,
      shipping_reference: null,
      channel: {
        id: channel.id,
        number: channel.number,
        title: channel.title,
        description: channel.description,
      },
      photo: photo ? { id: photo.id, url: photo.url ?? "", caption: photo.caption } : null,
      sender: profile ? { id: profile.id, name: profile.name, relationship: null } : null,
      recipient: subjectName ? { id: "subject", name: subjectName } : null,
    } as NfcCard;
  }, [channel, photos, mediaId, profile, subjectName]);

  async function send() {
    if (!channelId || !mediaId) return;
    setBusy(true);
    setError(null);
    try {
      const created = await api.post<NfcCard>("/nfc-cards/postcards", {
        channel_id: channelId,
        media_file_id: mediaId,
        photo_mode: "chosen",
        recurrence: "once",
        state: "ready",
      });
      const posted = await api.post<NfcCard>(`/nfc-cards/${created.id}/send`, {});
      await queryClient.invalidateQueries({ queryKey: ["nfc-cards"] });
      setSent(posted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The card could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  const who = subjectName?.trim() || "her";

  /* ── 18g — sent. Warm, not ecommerce: no order number, no receipt. ──── */
  if (sent) {
    return (
      <PageFrame type="roster" header={<span />}>
        <div className="mx-auto max-w-[820px] text-center">
          <h1 className="text-[30px] font-bold leading-[1.1]">Your card is on its way to {who}.</h1>
          <div className="mt-8 flex justify-center">
            <PostcardPreview card={sent} scale={0.58} />
          </div>
          <p className="mt-6 font-mono text-[12px] tracking-[0.14em]" style={{ color: "var(--accent-soft)" }}>
            PREPARING FOR DELIVERY
          </p>
          <p className="mt-2 text-[14px] text-fg-muted">
            We print it and post it — usually with {who} in three or four days.
          </p>
          <button
            type="button"
            onClick={() => navigate("/admin/cards")}
            className="mt-8 rounded-full border border-line px-5 py-2.5 text-[14px]"
          >
            Back to Cards
          </button>
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame
      type="roster"
      header={
        <button
          type="button"
          onClick={() => (step === 0 ? navigate("/admin/cards") : setStep(step - 1))}
          /* `self-start`: the frame's header is a flex COLUMN, so a bare
             button stretches to full width and its label centres itself —
             which is why this read as a centred link rather than the back
             link every other page has on the left margin. */
          className="self-start font-mono text-xs text-fg-faint hover:text-fg"
        >
          ← {step === 0 ? "Cards" : "Back"}
        </button>
      }
    >
      <div className="max-w-[980px]">
        <StepRail step={step} />

        {/* ── 18b — the only real question, asked first ───────────────── */}
        {step === 0 && (
          <div className="mt-8">
            <h1 className="text-[30px] font-bold leading-[1.1]">What do you want this card to open?</h1>
            <p className="mt-2 max-w-[62ch] text-[15px] text-fg-muted">
              Choose a channel. The card takes its number, title and description from it — you
              won&apos;t type them again.
            </p>

            {/*
              The other kind of card. 18a gives the overview one button, so
              the choice lives here — quietly, because a postcard is the
              common case and a tag is registered once.
            */}
            <button
              type="button"
              onClick={() => navigate("/admin/cards", { state: { register: true } })}
              className="mt-3 text-[13px] underline underline-offset-2 text-fg-faint hover:text-fg"
            >
              Registering a tap card instead?
            </button>

                        {channelState !== "ready" ? (
              <p className="mt-6 text-fg-muted" role={channelState === "error" ? "alert" : undefined}>
                {channelState === "loading"
                  ? "Loading…"
                  : channelState === "error"
                    ? "Your channels could not be loaded, so this list is incomplete. Try again in a moment."
                    : "There are no channels yet — a card has to open one."}
              </p>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {(channels ?? []).map((c: Channel) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setChannelId(c.id);
                      setMediaId(null);
                      setStep(1);
                    }}
                    className="pressable flex items-start gap-3 rounded-[14px] border border-line p-4 text-left"
                  >
                    <span className="font-mono text-[22px] leading-none" style={{ color: "var(--accent-soft)" }}>
                      {String(c.number).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[15px]">{c.title}</span>
                      {/* The description is on the card's back, so it belongs
                          in the choice rather than as a surprise later. */}
                      {c.description && (
                        <span className="mt-1 block text-[13px] leading-[1.5] text-fg-faint">
                          {c.description}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── 18c — the photograph, the channel's own first ───────────── */}
        {step === 1 && channel && (
          <div className="mt-8">
            <h1 className="text-[30px] font-bold leading-[1.1]">Choose the photo for the front</h1>
            <p className="mt-2 text-[15px] text-fg-muted">
              These are the photos already in {channel.title} — the channel this card opens.
            </p>

            {mediaState !== "ready" ? (
              <p className="mt-6 text-fg-muted" role={mediaState === "error" ? "alert" : undefined}>
                {mediaState === "loading"
                  ? "Loading…"
                  : mediaState === "error"
                    ? "The photographs in this channel could not be loaded. Try again in a moment."
                    : "This channel has no photographs yet, so there is nothing to put on the front."}
              </p>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {photos.map((m) => {
                    const chosen = m.id === mediaId;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMediaId(m.id)}
                        className="pressable relative overflow-hidden rounded-[12px]"
                        style={{
                          aspectRatio: "4 / 3",
                          outline: chosen ? "2px solid var(--accent)" : "1px solid var(--line-soft)",
                          outlineOffset: chosen ? 2 : 0,
                        }}
                      >
                        <img src={m.url ?? ""} alt={m.caption ?? ""} className="h-full w-full object-cover" />
                        {chosen && (
                          <span
                            className="absolute bottom-1.5 left-1.5 rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.12em]"
                            style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
                          >
                            ON THE FRONT
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!mediaId}
                  onClick={() => setStep(2)}
                  className="mt-7 rounded-full px-6 py-3 text-[14px] font-medium disabled:opacity-40"
                  style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
                >
                  Use this photo
                </button>
              </>
            )}
          </div>
        )}

        {/* ── 18eb + 18f — check, then where it goes ─────────────────── */}
        {step === 2 && draft && (
          <div className="mt-8">
            <p className="label-caps" style={{ color: "var(--accent-soft)" }}>
              Live preview · filled from your archive
            </p>
            <h1 className="mt-2 text-[30px] font-bold leading-[1.1]">This is the card</h1>
            <p className="mt-2 max-w-[62ch] text-[15px] text-fg-muted">
              Every line comes from the channel and from your profile — nothing here was typed
              twice.
            </p>

            <div className="mt-7 flex justify-center">
              <PostcardPreview card={draft} scale={0.5} />
            </div>

            {/*
              18f — where it goes, and why there is nothing to type.

              The address belongs to the PERSON, not to the card: change it
              once and every card follows. So the common case is one confirm,
              and the missing case explains why saving it properly is worth
              doing rather than just demanding a form.
            */}
            <div className="mt-8 border-t border-line-soft pt-6">
              <p className="label-caps">Where should we send it?</p>

              {subjectAddress ? (
                <>
                  <p
                    className="mt-3 font-mono text-[11px] tracking-[0.14em]"
                    style={{ color: "rgba(var(--ink),.5)" }}
                  >
                    {(subjectName?.trim() || "Her") + "'s saved address"}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-[15px] leading-[1.6]">
                    {subjectAddress}
                  </p>
                  <p className="mt-2 text-[13px] text-fg-faint">
                    The address belongs to {who}, not to the card — change it once and every card
                    follows.
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-3 text-[15px]">No delivery address has been added yet.</p>
                  <p className="mt-1.5 max-w-[62ch] text-[13px] leading-[1.6] text-fg-faint">
                    Add it once — it is saved to {who} and every card after this one uses it.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/settings")}
                    className="mt-3 rounded-full border border-line px-5 py-2.5 text-[14px]"
                  >
                    Add address
                  </button>
                </>
              )}
            </div>

            <p
              role="alert"
              className="mt-4 h-5 text-sm text-destructive-soft"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <div className="mt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={send}
                /* Without an address there is nowhere to post it, so the
                   button says so rather than failing after the click. */
                disabled={busy || !subjectAddress}
                className="rounded-full px-6 py-3 text-[14px] font-medium disabled:opacity-40"
                style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
              >
                {busy ? "Sending…" : subjectAddress ? `Send it to ${who}` : "Add an address first"}
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full border border-line px-5 py-3 text-[14px]"
              >
                Choose a different photo
              </button>
            </div>
          </div>
        )}

      </div>
    </PageFrame>
  );
}
