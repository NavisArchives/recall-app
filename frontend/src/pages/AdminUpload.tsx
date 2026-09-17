import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Camera, Check, ImageIcon, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { fileProblem, IMAGE_ACCEPT, VIDEO_ACCEPT } from "@/lib/mediaTypes";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { MissionBanner } from "@/components/admin/MissionBanner";
import { PageFrame, PrimaryPill, CAPS } from "@/components/admin/kit";
import { useMissions } from "@/hooks/useAdminData";
import type { Channel } from "@/types";

/**
 * Creating a channel, frames 2c–2e (M108, absorbing 14a–14b's mechanics).
 *
 * Step one is the channel — title, type, a date that may be as loose as a
 * month, who may see it — beside a live shelf preview, so the admin sees
 * exactly what lands on the shelf while they type it. Step two is the
 * photographs, as the same describe rows the editor uses: no filenames
 * anywhere; you describe what you see, and empty descriptions surface later
 * as a suggested mission. The confirmation is the cream moment: what just
 * happened, in plain words, with the real new tile standing beside it.
 */

const LABEL = "block font-mono text-[9px] tracking-[0.16em]";
const LABEL_COLOR = { color: "var(--fg-hint)" };
const COUNTER = "font-mono text-[9px] text-[color:rgba(var(--ink),0.3)]";
const FIELD =
  "mt-2 h-12 w-full rounded-[12px] px-4 text-[15px] outline-none focus:border-accent";
const FIELD_STYLE = {
  background: "rgba(var(--ink),.05)",
  border: "1px solid rgba(var(--ink),.14)",
  color: "var(--cream, #F2F1EE)",
};

const TITLE_MAX = 80;
const DESCRIPTION_MAX = 500;
const CAPTION_MAX = 200;

/*
  The app's real content types, in the frame's order.

  The type's NAME is "Stories" (owner, 29 Aug — "it's not voice message,
  it's stories"): a picture, a description and a recorded voice. And
  documentary is retired from creation entirely — the display has rendered
  it as a film since spec 24d, and offering a segment nobody should pick
  taught a distinction the product no longer makes. Old documentary rows
  keep working; they simply cannot be made any more.
  An earlier note here said there was no voice type because audio was a
  product + backend decision (M104) — that decision has now been made, by the
  owner, and migration 051 + the upload route's voice mode are the backend
  half. The caveat would otherwise have kept guarding against a thing that
  now exists.
*/
const TYPES = [
  ["album", "Album"],
  ["video", "Video"],
  ["instruction", "Instruction"],
  ["stories", "Stories"],
] as const;
type ChannelType = (typeof TYPES)[number][0];

/* Only `video` now — documentary left the segment; existing documentary
   channels are edited elsewhere and render as films either way. */
const VIDEO_TYPES: ChannelType[] = ["video"];

/**
 * Whether a typed month will actually be stored. Safari and Firefox fall
 * back to a plain text box for type="month", and the server silently drops
 * what does not parse — so the shape is checked here, in words.
 */
const MONTH_SHAPE = /^\d{4}-(0[1-9]|1[0-2])$/;

function badMonth(value: string): boolean {
  return value !== "" && !MONTH_SHAPE.test(value);
}

/** "2026-08" → "August 2026", the way the shelf says it. */
function monthLabel(value: string): string | null {
  if (!MONTH_SHAPE.test(value)) return null;
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** Channel numbers the display reserves for its own screens. */
/* 11 left this set with migration 045 — a guide is a channel like any
   other now. The backend's channelNumbers.ts is the authority; this copy
   only picks the next FREE number and must not skip a valid one. */
const RESERVED = new Set([0, 10, 98, 99]);

const PRIVACY = [
  { value: 1, label: "Private" },
  { value: 2, label: "Chosen" },
  { value: 3, label: "Everyone" },
] as const;

function privacyWord(value: 1 | 2 | 3): string {
  return value === 1 ? "only you" : value === 2 ? "chosen people" : "everyone";
}

interface PendingItem {
  file: File;
  preview: string;
  caption: string;
  taken_on: string;
  error: string | null;
}

/** What the cream moment reports — the real post-create state, held before
 *  the form's own state is torn down. */
interface Created {
  id: string;
  number: string;
  title: string;
  typeLabel: string;
  isVideo: boolean;
  count: number;
  undescribed: number;
  privacy: string;
  monthText: string | null;
  cover: string | null;
}

/** The two-step marker, in the frame's vocabulary: cream for the active
 *  step, an orange check for the finished one. Local on purpose — the
 *  shared StepIndicator serves four other pages and M124's conversion. */
function Steps({
  current,
  onBack,
}: {
  current: 1 | 2;
  onBack: () => void;
}) {
  const doneStyle = { border: "1px solid rgba(var(--accent-channels),.65)" };
  return (
    <div className="flex flex-none items-center gap-3">
      <button
        type="button"
        disabled={current === 1}
        onClick={onBack}
        className="flex items-center gap-2.5 disabled:cursor-default"
      >
        <span
          className="flex h-[30px] w-[30px] items-center justify-center rounded-full font-mono text-[13px]"
          style={
            current === 1
              ? { background: "var(--chip-on)", color: "var(--on-chip-on)", fontWeight: 500 }
              : doneStyle
          }
        >
          {current === 1 ? "1" : <Check size={13} strokeWidth={2.5} style={{ color: "var(--accent-soft)" }} aria-hidden />}
        </span>
        <span
          className="text-[13px]"
          style={{ color: current === 1 ? "var(--cream, #F2F1EE)" : "var(--fg-soft)" }}
        >
          The channel
        </span>
      </button>
      <span
        className="h-px w-14"
        style={{ background: current === 2 ? "rgba(var(--accent-channels),.65)" : "rgba(var(--ink),.2)" }}
      />
      <div className="flex items-center gap-2.5">
        <span
          className="flex h-[30px] w-[30px] items-center justify-center rounded-full font-mono text-[13px]"
          style={
            current === 2
              ? { background: "var(--chip-on)", color: "var(--on-chip-on)", fontWeight: 500 }
              : { border: "1px solid rgba(var(--ink),.3)", color: "var(--fg-quiet)" }
          }
        >
          2
        </span>
        <span
          className="text-[13px]"
          style={{ color: current === 2 ? "var(--cream, #F2F1EE)" : "var(--fg-quiet)" }}
        >
          The photographs
        </span>
      </div>
    </div>
  );
}

/** The round back button the frames put before every title. */
function BackCircle({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 flex-none items-center justify-center rounded-full"
      style={{ border: "1px solid rgba(var(--ink),.14)" }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(var(--ink-cream),.8)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
    </button>
  );
}

export function AdminUpload() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAdmin } = useAuth();
  const { setStatus, subjectName } = useDisplay();
  const subject = subjectName?.trim() || null;

  const arrival = location.state as { missionId?: string; presetType?: ChannelType } | null;
  const { data: allMissions } = useMissions();
  const mission = arrival?.missionId
    ? (allMissions ?? []).find((m) => m.id === arrival.missionId && m.status !== "completed")
    : undefined;

  const [step, setStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ChannelType>(arrival?.presetType ?? "album");
  const [monthDate, setMonthDate] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<1 | 2 | 3>(3);

  const [items, setItems] = useState<PendingItem[]>([]);
  /*
    The voice (spec 24b). Recorded in this browser, or brought as a file —
    the owner's brief says the recording is an OPTION, so a stories channel
    can be created without one and the voice added later. Held as a blob
    until Create; nothing is uploaded before the channel exists.
  */
  const [voice, setVoice] = useState<{ blob: Blob; url: string } | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micProblem, setMicProblem] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const recordTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  async function startRecording() {
    setMicProblem(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        setVoice({ blob, url: URL.createObjectURL(blob) });
        setRecording(false);
        if (recordTimer.current) clearInterval(recordTimer.current);
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
      setRecordSeconds(0);
      recordTimer.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      /* The browser said no — usually permission. Said plainly, with the
         upload path still standing right beside it. */
      setMicProblem("The microphone could not be used. You can upload a recording instead.");
    }
  }

  function stopRecording() {
    recorder.current?.stop();
  }

  const [dragOver, setDragOver] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  // Percent of the media upload that has left the device, or null outside one.
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);

  useEffect(() => {
    setStatus({ hint: "NEW CHANNEL" });
    return () => setStatus(null);
  }, [setStatus]);

  // Anything already typed or chosen deserves the same care the editor gives
  // it: Cancel asks first, and closing the tab warns.
  const dirty =
    !!title.trim() || !!description.trim() || !!monthDate || items.length > 0;

  useEffect(() => {
    if (!dirty || created || creating) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, created, creating]);

  function requestCancel() {
    if (dirty) setConfirmDiscard(true);
    else navigate("/admin/shelf");
  }

  const {
    data: channels,
    isPending: channelsPending,
    isError: channelsFailed,
    refetch: refetchChannels,
  } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  /*
    The same chain M196 closed on the phone, found here by /dev/pages (M199).

    `(channels ?? [])` treats a shelf that failed to load as a shelf with
    nothing on it, so the lowest free number comes out as 1 — the number most
    likely to be taken already. The page then shows "01" with every
    confidence, the family names the memory, drops twenty photographs, writes
    captions for them, and the create is refused. The captions are gone.

    M196 fixed `mobile/AddFlow`, which is the same flow on a phone. This is
    the desktop half, and it went on doing it: proof that fixing one surface
    of a chain is not fixing the chain.

    `null` is the honest answer when the shelf is unknown; the guard below
    refuses to open on it.
  */
  const nextNumber = useMemo(() => {
    if (!channels) return null;
    const taken = new Set(channels.map((c) => c.number));
    for (let n = 1; n <= 99; n++) {
      if (!RESERVED.has(n) && !taken.has(n)) return n;
    }
    return null;
  }, [channels]);

  const isVideo = VIDEO_TYPES.includes(type);
  const number = nextNumber ? String(nextNumber).padStart(2, "0") : "—";
  const mediaWord = type === "stories" ? "one photo" : isVideo ? "videos" : "photos";
  const typeLabel = TYPES.find(([v]) => v === type)?.[1] ?? type;

  function acceptFiles(list: FileList | File[] | null) {
    const incoming = Array.from(list ?? []).map((file) => {
      let problem: string | null = null;
      if (isVideo && !file.type.startsWith("video/")) problem = `${file.name} is not a video.`;
      if (!isVideo) problem = fileProblem(file, "image");
      return {
        file,
        preview: URL.createObjectURL(file),
        caption: "",
        // A step in an instruction has no "when" — only memories do.
        taken_on: type === "instruction" ? "" : monthDate,
        error: problem,
      };
    });
    /* A voice message carries ONE picture (spec 24b) — it is the room her
       screen shows while the voice plays, not a gallery. Choosing again
       replaces it rather than queueing a second. */
    if (type === "stories") {
      setItems(incoming.slice(0, 1));
      return;
    }
    setItems((prev) => [...prev, ...incoming]);
  }

  async function create() {
    if (!nextNumber) {
      setError("Every number is taken.");
      return;
    }
    if (items.some((i) => i.error)) {
      setError("Remove the rejected files before creating.");
      return;
    }
    if (badMonth(monthDate) || items.some((i) => badMonth(i.taken_on))) {
      setError("Fix the red dates first — year, then month, like 2026-08.");
      return;
    }
    setCreating(true);
    setError(null);

    try {
      const channel = await api.post<{ id: string }>("/channels", {
        number: nextNumber,
        title: title.trim(),
        description: description.trim() || null,
        content_type: type,
        date: monthDate ? `${monthDate}-01` : null,
        ...(isAdmin ? { privacy_level: privacy } : {}),
      });

      if (items.length > 0 || (type === "stories" && voice)) {
        const form = new FormData();
        form.set("channel_id", channel.id);
        items.forEach((item) => {
          form.append("files", item.file);
          form.append("captions", item.caption);
          form.append("taken_on", type !== "instruction" && item.taken_on ? `${item.taken_on}-01` : "");
          /* The field is a month picker, so the day in that string is
             padding, not a fact (059). Say so, rather than leaving a reader
             to infer a day nobody chose. */
          form.append("taken_precision", "month");
        });
        /*
          The voice rides in the same request as the picture, so a mid-way
          failure cannot leave the channel half-made. The extension follows
          the blob's own container; the server re-derives the truth from
          magic bytes either way (voice mode, 051).
        */
        if (type === "stories" && voice) {
          const ext = voice.blob.type.includes("ogg") ? "ogg" : voice.blob.type.includes("mp4") ? "m4a" : "webm";
          form.append("files", new File([voice.blob], `voice-message.${ext}`, { type: voice.blob.type }));
          form.append("captions", "");
          form.append("taken_on", "");
        }
        await api.upload("/media-files", form, setUploadPercent);
        setUploadPercent(null);
      }

      await queryClient.invalidateQueries({ queryKey: ["channels"] });
      await queryClient.invalidateQueries({ queryKey: ["suggestions"] });

      // A create-a-memory mission is done the moment the memory exists.
      if (mission) {
        try {
          await api.patch(`/missions/${mission.id}`, { status: "completed" });
          await queryClient.invalidateQueries({ queryKey: ["missions"] });
        } catch {
          /* the channel exists either way */
        }
        items.forEach((item) => URL.revokeObjectURL(item.preview));
        navigate("/admin/missions", { state: { focusId: mission.id } });
        return;
      }

      /*
       * The cream moment reports the real post-create state (2e). The cover
       * object-URL stays alive for the tile beside the card; everything is
       * revoked when this page unmounts.
       */
      setCreated({
        id: channel.id,
        number,
        title: title.trim(),
        typeLabel,
        isVideo,
        count: items.length,
        undescribed: items.filter((i) => !i.caption.trim()).length,
        privacy: privacyWord(isAdmin ? privacy : 3),
        monthText: monthLabel(monthDate),
        cover: items[0]?.preview ?? null,
      });
      setCreating(false);
    } catch (err) {
      setCreating(false);
      setUploadPercent(null);
      setError(err instanceof Error ? err.message : "The channel could not be created.");
      /*
        Re-read the shelf before they press it again (M196).

        If two people created a channel at the same moment, one of them was
        refused for a number that is now genuinely taken — and pressing
        again would post the very same number, because `nextNumber` was
        computed from the shelf as it was. The work is safe in component
        state either way; without this, the retry is not.
      */
      void refetchChannels();
    }
  }

  // Object URLs live for the page, die with it.
  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.preview));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─────────────────────────────────────────────── 2e · the cream moment
  if (created) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center gap-4 overflow-hidden px-8">
        <div
          className="flex w-[560px] max-w-full flex-col rounded-[26px] p-9 pb-[30px]"
          style={{ background: "#EFEAE2", color: "#1A1917" }}
        >
          <span
            className="flex h-14 w-14 items-center justify-center rounded-full"
            style={{ background: "var(--accent)" }}
          >
            <Check size={22} strokeWidth={2.4} color="#fff" aria-hidden />
          </span>
          <p className="mt-[22px] text-[36px] font-light leading-[1.15]" style={{ letterSpacing: "-.01em" }}>
            Channel {created.number} is on the shelf
          </p>
          <p className="mt-3 text-[14px] leading-[1.55]" style={{ color: "rgba(26,25,23,.65)" }}>
            {created.title} · {created.typeLabel}
            {created.count > 0 &&
              ` · ${created.count} ${created.isVideo ? (created.count === 1 ? "film" : "films") : created.count === 1 ? "photograph" : "photographs"}`}{" "}
            · visible to {created.privacy}. It joins the rotation the next time{" "}
            {subject ?? "the family"} changes channels.
          </p>
          {created.undescribed > 0 && (
            <div
              className="mt-[22px] flex items-center gap-2 rounded-[14px] px-4 py-3"
              style={{ background: "rgba(0,0,0,.06)" }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1A1917" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {/* No invented assignee: the suggestion engine files it for the
                  family, and whoever takes it takes it. */}
              <span className="text-[12px] leading-[1.45]" style={{ color: "rgba(26,25,23,.75)" }}>
                {created.undescribed} {created.undescribed === 1 ? "photo has" : "photos have"} no
                description yet — saved as a suggested mission.
              </span>
            </div>
          )}
          <div className="mt-[26px] flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate("/admin/cards")}
              className="rounded-full px-6 py-3.5 text-[13px] font-medium"
              style={{ background: "#1A1917", color: "#F2F1EE" }}
            >
              Link an NFC card
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/shelf")}
              className="rounded-full px-[22px] py-3.5 text-[13px] font-medium"
              style={{ border: "1px solid rgba(0,0,0,.2)", color: "#1A1917" }}
            >
              Back to the shelf
            </button>
            <button
              type="button"
              onClick={() => navigate(`/admin/channels/${created.id}/preview`)}
              className="ml-auto text-[12px]"
              style={{ color: "rgba(26,25,23,.55)" }}
            >
              Play it now →
            </button>
          </div>
        </div>

        {/* The real tile, wearing its NEW badge. */}
        <div
          className="relative hidden h-[420px] w-[340px] flex-none overflow-hidden rounded-[26px] lg:block"
          style={{ border: "1px solid rgba(var(--accent-channels),.55)" }}
        >
          {created.cover ? (
            created.isVideo ? (
              <video src={created.cover} muted className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <img src={created.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            )
          ) : (
            <span className="absolute inset-0 flex items-center justify-center bg-[rgba(var(--ink),0.03)]">
              <ImageIcon className="h-7 w-7" style={{ color: "rgba(var(--ink-cream),.3)" }} aria-hidden />
            </span>
          )}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(11,11,12,.85), rgba(11,11,12,.2) 48%, transparent 68%)",
            }}
          />
          <div className="on-media absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
            <span
              className="rounded-[9px] px-2.5 py-[7px] font-mono text-[12px] leading-none"
              style={{ background: "rgba(11,11,12,.55)", color: "rgba(var(--ink-cream),.9)" }}
            >
              {created.number}
            </span>
            <span
              className="rounded-full px-3 py-[7px] font-mono text-[9px] leading-none tracking-[0.13em]"
              style={{ background: "rgba(11,11,12,.55)", color: "var(--accent-soft)" }}
            >
              NEW
            </span>
          </div>
          <div className="on-media absolute bottom-[18px] left-5 right-5">
            <p className="text-[21px] font-semibold leading-[1.15]" style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}>
              {created.title}
            </p>
            <p className="mt-1.5 text-[12px]" style={{ color: "rgba(var(--ink-cream),.75)" }}>
              {created.typeLabel}
              {created.count > 0 && ` · ${created.count} ${created.isVideo ? "films" : "photographs"}`}
              {created.monthText && ` · ${created.monthText}`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  /*
    The door, before any of the work (M196's other half).

    Everything past this point asks the family to invest something — a
    title, a date, twenty photographs, a caption for each — and all of it is
    lost if the number the page chose turns out to be taken. So the refusal
    is here rather than as a courteous 409 at the end, because a courteous
    failure at the end still costs them the captions.

    It refuses on *pending* as well as on failure. A shelf that has not
    answered yet is not an empty shelf either — that is the same
    non-answer M191 found on `/owner`, and it produces exactly the same
    wrong number.
  */
  if (channelsPending || channelsFailed) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[17px]">
          {channelsPending ? "Opening…" : "Your memories could not be loaded"}
        </p>
        {channelsFailed && (
          <>
            <p className="max-w-[380px] text-[13px] leading-[1.6] text-fg-muted">
              Creating one now could clash with a channel that is already there, so this waits
              until the shelf can be read. Nothing has been changed.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void refetchChannels()}
                className="pressable rounded-full px-5 py-2.5 text-[13px]"
                style={{ background: "var(--chip-on)", color: "var(--on-chip-on)" }}
              >
                Try again
              </button>
              <button
                type="button"
                onClick={requestCancel}
                className="pressable rounded-full border border-line px-5 py-2.5 text-[13px]"
              >
                Go back
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ────────────────────────────────────────────────── the two form steps
  const header =
    step === 1 ? (
      <div className="flex flex-none items-end justify-between gap-6">
        <div className="flex items-center gap-[18px]">
          <BackCircle onClick={requestCancel} label="Cancel and go back" />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-[44px] font-light leading-none" style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}>
                Create a channel
              </h1>
              <span
                className="rounded-[9px] px-2.5 py-2 font-mono text-[13px] font-medium leading-none"
                style={{ background: "rgba(var(--ink),.08)", color: "rgba(var(--ink-cream),.85)" }}
              >
                {number}
              </span>
            </div>
            <p className="mt-3 text-[13px] leading-none" style={{ color: "var(--fg-soft)" }}>
              The number is assigned automatically — it stays with the channel forever.
            </p>
          </div>
        </div>
        <Steps current={1} onBack={() => setStep(1)} />
      </div>
    ) : (
      <div className="flex flex-none items-end justify-between gap-6">
        <div className="flex items-center gap-[18px]">
          <BackCircle onClick={() => setStep(1)} label="Back to the channel" />
          <div>
            <div className="flex items-center gap-3">
              <span
                className="rounded-[9px] px-2.5 py-2 font-mono text-[13px] font-medium leading-none"
                style={{ background: "rgba(var(--ink),.08)", color: "rgba(var(--ink-cream),.85)" }}
              >
                {number}
              </span>
              <h1 className="max-w-xl truncate text-[44px] font-light leading-none" style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}>
                {title.trim()}
              </h1>
              <span
                className="rounded-full px-3.5 py-[7px] text-[12px] leading-none"
                style={{ border: "1px solid rgba(var(--ink),.16)", color: "rgba(var(--ink-cream),.75)" }}
              >
                {typeLabel.toLowerCase()}
              </span>
            </div>
            <p className="mt-3 text-[13px] leading-none" style={{ color: "var(--fg-soft)" }}>
              {[monthLabel(monthDate), `visible to ${privacyWord(isAdmin ? privacy : 3)}`, "not on the shelf yet"]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
        <Steps current={2} onBack={() => setStep(1)} />
      </div>
    );

  return (
    <PageFrame header={header}>
      {mission && (
        <MissionBanner
          title={mission.title}
          instruction="Create this channel and add the memory — creating it finishes the mission."
          onExit={() => navigate(location.pathname, { replace: true, state: {} })}
        />
      )}

      {/* ── 2c · step 1: the channel, beside what it becomes ─────────────── */}
      {step === 1 && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_430px]">
          <div
            className="scroll-thin box-border grid content-start gap-x-[22px] gap-y-5 overflow-y-auto rounded-[26px] p-6 sm:grid-cols-2"
            style={{ background: "rgba(var(--ink),.045)", border: "1px solid rgba(var(--ink),.09)" }}
          >
            <label>
              <span className="flex justify-between">
                <span className={LABEL} style={LABEL_COLOR}>
                  TITLE *
                </span>
                <span className={COUNTER}>
                  {title.length}/{TITLE_MAX}
                </span>
              </span>
              <input
                autoFocus
                maxLength={TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={FIELD}
                style={FIELD_STYLE}
              />
            </label>

            <div>
              <span className={LABEL} style={LABEL_COLOR}>
                TYPE
              </span>
              <div
                className="mt-2 flex h-12 gap-1 rounded-full p-1"
                style={{ background: "rgba(var(--ink),.05)", border: "1px solid rgba(var(--ink),.14)" }}
              >
                {TYPES.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setType(value)}
                    className="pressable flex-1 rounded-full text-[12px]"
                    style={
                      type === value
                        ? { background: "var(--chip-on)", color: "var(--on-chip-on)", fontWeight: 500 }
                        : { color: "rgba(var(--ink-cream),.7)" }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={LABEL} style={LABEL_COLOR}>
                DATE *
              </span>
              <input
                type="month"
                placeholder="2026-08"
                max={new Date().toISOString().slice(0, 7)}
                value={monthDate}
                onChange={(e) => setMonthDate(e.target.value)}
                className={FIELD}
                style={
                  badMonth(monthDate)
                    ? { ...FIELD_STYLE, border: "1px solid var(--destructive-soft)" }
                    : FIELD_STYLE
                }
              />
              <p
                className="mt-[7px] text-[11px] leading-[1.4]"
                style={{ color: badMonth(monthDate) ? "var(--destructive-soft)" : "rgba(var(--ink-cream),.4)" }}
              >
                {badMonth(monthDate)
                  ? "Write it as year, then month — like 2026-08."
                  : "A month or a year is enough."}
              </p>
            </div>

            {isAdmin && (
              <div>
                <span className={LABEL} style={LABEL_COLOR}>
                  WHO CAN SEE THIS MEMORY
                </span>
                <div className="mt-2 flex gap-2">
                  {PRIVACY.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPrivacy(option.value)}
                      className="pressable flex-1 rounded-full py-3.5 text-center text-[13px]"
                      style={
                        privacy === option.value
                          ? { background: "var(--chip-on)", color: "var(--on-chip-on)", fontWeight: 500 }
                          : { border: "1px solid rgba(var(--ink),.16)", color: "rgba(var(--ink-cream),.75)" }
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="sm:col-span-2">
              <span className="flex justify-between">
                <span className={LABEL} style={LABEL_COLOR}>
                  CHANNEL DESCRIPTION
                </span>
                <span className={COUNTER}>
                  {description.length}/{DESCRIPTION_MAX}
                </span>
              </span>
              <textarea
                rows={3}
                maxLength={DESCRIPTION_MAX}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this channel about? A summer, a place, a person…"
                className="mt-2 min-h-[110px] w-full resize-none rounded-[12px] px-4 py-3 text-sm leading-[1.55] outline-none placeholder:font-light placeholder:italic placeholder:text-[color:rgba(var(--ink),0.35)] focus:border-accent"
                style={FIELD_STYLE}
              />
            </label>

            <p
              role="alert"
              className="h-5 text-sm text-destructive-soft sm:col-span-2"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <div className="flex items-center justify-end gap-[18px] sm:col-span-2">
              {confirmDiscard ? (
                <span className="flex items-center gap-4 text-sm">
                  <span className="text-fg-muted">Discard this channel?</span>
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(false)}
                    className="text-fg-faint hover:text-fg"
                  >
                    Keep working
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/shelf")}
                    style={{ color: "var(--destructive-soft)" }}
                  >
                    Discard
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={requestCancel}
                  className="text-[13px]"
                  style={{ color: "var(--fg-soft)" }}
                >
                  Cancel
                </button>
              )}
              {/*
                A blocked button says what it is waiting for (F42).

                Continue was simply `disabled` while the title or date was
                empty, so pressing it did nothing and said nothing — and the
                two required fields are marked only with an asterisk. The
                sentence appears before the press rather than after it, so
                nobody has to press a dead control to learn why it is dead.
              */}
              {(!title.trim() || !monthDate) && (
                <span className="text-[13px]" style={{ color: "var(--fg-quiet)" }}>
                  {!title.trim() && !monthDate
                    ? "A title and a date first"
                    : !title.trim()
                      ? "A title first"
                      : "A date first"}
                </span>
              )}
              <PrimaryPill
                disabled={!title.trim() || !monthDate}
                onClick={() => setStep(2)}
              >
                Continue to the photographs →
              </PrimaryPill>
            </div>
          </div>

          {/* The live shelf preview: exactly what lands on the shelf. */}
          <div
            className="box-border hidden flex-col rounded-[26px] px-6 py-[22px] lg:flex"
            style={{ background: "rgba(var(--ink),.045)", border: "1px solid rgba(var(--ink),.09)" }}
          >
            <span className={CAPS} style={LABEL_COLOR}>
              ON THE SHELF IT BECOMES
            </span>
            <div
              className="relative mt-3.5 min-h-0 flex-1 overflow-hidden rounded-[18px]"
              style={{ border: "1px solid rgba(var(--ink),.1)" }}
            >
              {items[0] && !isVideo ? (
                <img src={items[0].preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-[13px] italic" style={{ color: "rgba(var(--ink-cream),.4)" }}>
                  {isVideo ? "The film becomes the cover" : "First photo becomes the cover"}
                </span>
              )}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(11,11,12,.85), rgba(11,11,12,.2) 48%, transparent 68%)",
                }}
              />
              <span
                className="on-media absolute left-3.5 top-3.5 rounded-[9px] px-2.5 py-[7px] font-mono text-[12px] leading-none"
                style={{ background: "rgba(11,11,12,.55)", color: "rgba(var(--ink-cream),.9)" }}
              >
                {number}
              </span>
              <div className="on-media absolute bottom-[18px] left-5 right-5">
                <p
                  className="text-[21px] font-semibold leading-[1.15]"
                  style={{
                    color: title.trim() ? "var(--cream, #F2F1EE)" : "rgba(var(--ink-cream),.4)",
                    letterSpacing: "-.01em",
                  }}
                >
                  {title.trim() || "Untitled"}
                </p>
                <p className="mt-1.5 text-[12px]" style={{ color: "rgba(var(--ink-cream),.75)" }}>
                  {[typeLabel, monthLabel(monthDate), privacyWord(isAdmin ? privacy : 3)]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
            <p
              className="mt-4 border-t border-dashed pt-3.5 text-[12px] leading-[1.5]"
              style={{ borderColor: "rgba(var(--ink),.14)", color: "var(--fg-soft)" }}
            >
              {subject ?? "She"} hears the title read aloud when she opens it — write it the way
              she'd say it.
            </p>
          </div>
        </div>
      )}

      {/* ── 2d · step 2: the photographs ─────────────────────────────────── */}
      {step === 2 && (
        <div
          className="box-border flex min-h-0 flex-1 flex-col gap-3 rounded-[26px] px-6 py-[22px]"
          style={{ background: "rgba(var(--ink),.045)", border: "1px solid rgba(var(--ink),.09)" }}
        >
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              acceptFiles(e.dataTransfer.files);
            }}
            /* It is a big target when the list is empty and a slim bar once
               it is not (owner: "there's a lot of white space"). The page is
               for the photographs; the invitation to add more should not keep
               a third of the height after they are in. */
            className={`pressable flex flex-none cursor-pointer items-center justify-center gap-3 rounded-[16px] ${
              items.length ? "py-2.5" : "p-[18px]"
            }`}
            style={{
              border: `1px dashed rgba(var(--ink),${dragOver ? ".6" : ".25"})`,
              background: dragOver ? "rgba(var(--accent-channels),.08)" : undefined,
            }}
          >
            <Camera className="h-[18px] w-[18px] text-[color:rgba(var(--ink),0.6)]" strokeWidth={1.7} aria-hidden />
            <span className="text-sm text-[color:rgba(var(--ink),0.7)]">
              Drop {mediaWord} here, or <span style={{ color: "var(--accent-soft)" }}>browse</span>
            </span>
            <input
              type="file"
              multiple={!isVideo && type !== "stories"}
              accept={isVideo ? VIDEO_ACCEPT : IMAGE_ACCEPT}
              className="hidden"
              onChange={(e) => {
                acceptFiles(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>

          {/* ── The voice (spec 24b) ─────────────────────────────────────
              Record here, or bring a file. The recording is an option — the
              owner's word — so nothing below blocks Create; a channel made
              without a voice simply waits for one. */}
          {type === "stories" && (
            <div
              className="flex-none rounded-[16px] p-[18px]"
              style={{ border: "1px solid rgba(var(--ink),.14)", background: "rgba(var(--ink),.04)" }}
            >
              <span className={CAPS} style={LABEL_COLOR}>
                VOICE MESSAGE
              </span>

              {voice ? (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {/* The proof is listening to it, not a filename. */}
                  <audio controls src={voice.url} className="h-10 max-w-full" />
                  <button
                    type="button"
                    onClick={() => setVoice(null)}
                    className="pressable rounded-full px-4 py-2 text-[13px]"
                    style={{ border: "1px solid rgba(var(--ink),.2)", color: "rgba(var(--ink-cream),.8)" }}
                  >
                    Record again
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={recording ? stopRecording : startRecording}
                    className="pressable flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[14px] font-medium"
                    style={
                      recording
                        ? { background: "var(--destructive)", color: "#fff" }
                        : { background: "var(--chip-on)", color: "var(--on-chip-on)" }
                    }
                  >
                    <span
                      className="inline-block size-2.5 rounded-full"
                      style={{
                        background: recording ? "#fff" : "var(--destructive)",
                        animation: recording ? "pulse 1.2s ease infinite" : undefined,
                      }}
                    />
                    {recording
                      ? `Stop — ${Math.floor(recordSeconds / 60)}:${String(recordSeconds % 60).padStart(2, "0")}`
                      : "Record a voice message"}
                  </button>

                  <label className="pressable cursor-pointer rounded-full px-4 py-2.5 text-[13px]"
                    style={{ border: "1px solid rgba(var(--ink),.2)", color: "rgba(var(--ink-cream),.8)" }}
                  >
                    or upload a recording
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setVoice({ blob: file, url: URL.createObjectURL(file) });
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
              )}

              {micProblem && (
                <p className="mt-2 text-[13px]" role="alert" style={{ color: "var(--destructive-soft)" }}>
                  {micProblem}
                </p>
              )}
              <p className="mt-2 text-[12px]" style={{ color: "var(--fg-quiet)" }}>
                Her screen shows the photo while the voice plays. You can add or replace the
                recording later.
              </p>
            </div>
          )}

          <div className="-mb-1 flex flex-none items-baseline justify-between">
            <span className={CAPS} style={LABEL_COLOR}>
              {mediaWord.toUpperCase()} — {items.length}
            </span>
            <span className="text-[12px]" style={{ color: "var(--fg-dim)" }}>
              Descriptions are optional — empty ones become a suggested mission
            </span>
          </div>

          {/* The editor's own describe rows (M81): no filenames, you
              describe what you see. Two columns, as the frame lays them. */}
          <div className="scroll-thin ring-room grid min-h-0 flex-1 content-start gap-3 overflow-y-auto pb-2 pr-1 lg:grid-cols-2">
            {items.map((item, index) => (
              <div
                key={item.preview}
                className="flex items-center gap-3.5 rounded-[16px] py-2.5 pl-2.5 pr-4"
                style={
                  item.error
                    ? { border: "1px solid var(--destructive-soft)" }
                    : editingIndex === index
                      ? { border: "1.5px solid var(--accent)", background: "rgba(var(--accent-channels),.07)" }
                      : { border: "1px solid rgba(var(--ink),.1)", background: "rgba(var(--ink),.04)" }
                }
              >
                {isVideo ? (
                  <video src={item.preview} muted className="h-[70px] w-[70px] flex-none rounded-[10px] object-cover" />
                ) : (
                  <img src={item.preview} alt="" className="h-[70px] w-[70px] flex-none rounded-[10px] object-cover" />
                )}

                {item.error ? (
                  <p className="flex-1 text-sm text-destructive-soft">{item.error}</p>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <span
                        className="font-mono text-[9px] tracking-[0.14em]"
                        style={{
                          color: editingIndex === index ? "var(--accent-soft)" : "var(--fg-dim)",
                        }}
                      >
                        {editingIndex === index ? "DESCRIPTION — EDITING" : "DESCRIPTION"}
                      </span>
                      <textarea
                        rows={2}
                        maxLength={CAPTION_MAX}
                        value={item.caption}
                        placeholder="Add a description — where, when, who is in it…"
                        onFocus={() => setEditingIndex(index)}
                        onBlur={() => setEditingIndex((cur) => (cur === index ? null : cur))}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((x, j) => (j === index ? { ...x, caption: e.target.value } : x))
                          )
                        }
                        className="mt-1 w-full resize-none bg-transparent text-sm leading-[1.5] outline-none placeholder:font-light placeholder:italic placeholder:text-[color:rgba(var(--ink),0.35)]"
                        style={{ color: "var(--cream, #F2F1EE)" }}
                      />
                    </div>

                    {type !== "instruction" && (
                      <label className="w-[110px] flex-none">
                        <span
                          className="font-mono text-[9px] tracking-[0.14em]"
                          style={{
                            color: badMonth(item.taken_on) ? "var(--destructive-soft)" : "var(--fg-dim)",
                          }}
                        >
                          {badMonth(item.taken_on) ? "DATE · LIKE 2026-08" : "DATE"}
                        </span>
                        <input
                          type="month"
                          placeholder="2026-08"
                          value={item.taken_on}
                          max={new Date().toISOString().slice(0, 7)}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x, j) => (j === index ? { ...x, taken_on: e.target.value } : x))
                            )
                          }
                          className="mt-1 w-full bg-transparent text-[13px] outline-none"
                          style={{
                            color: "var(--cream, #F2F1EE)",
                            ...(badMonth(item.taken_on)
                              ? { borderBottom: "1px solid var(--destructive-soft)" }
                              : {}),
                          }}
                        />
                      </label>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(item.preview);
                    setItems((prev) => prev.filter((_, j) => j !== index));
                  }}
                  aria-label="Remove this file"
                  className="flex-none text-[color:rgba(var(--ink),0.45)] transition-colors hover:text-fg"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
            ))}

            {items.length === 0 && (
              <p className="py-6 text-center text-sm text-fg-faint lg:col-span-2">
                Nothing yet — a channel can also start empty.
              </p>
            )}
          </div>

          <p
            role="alert"
            className="h-5 flex-none text-sm text-destructive-soft"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <div className="flex flex-none items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-[13px]"
              style={{ color: "var(--fg-soft)" }}
            >
              ← The channel
            </button>
            <PrimaryPill disabled={creating} onClick={() => void create()}>
              {creating
                ? uploadPercent !== null
                  ? uploadPercent < 100
                    ? `Uploading… ${uploadPercent}%`
                    : "Almost there…"
                  : "Creating…"
                : items.length > 0
                  ? type === "stories"
                    ? `Create channel · photo${voice ? " + voice" : ""}`
                    : `Create channel · ${items.length} ${items.length === 1 ? mediaWord.slice(0, -1) : mediaWord}`
                  : "Create channel"}
            </PrimaryPill>
          </div>
        </div>
      )}
    </PageFrame>
  );
}
