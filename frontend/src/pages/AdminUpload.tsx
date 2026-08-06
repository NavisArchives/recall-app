import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Camera, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { fileProblem, IMAGE_ACCEPT, VIDEO_ACCEPT } from "@/lib/mediaTypes";
import { useAuth } from "@/context/AuthContext";
import { useDisplay } from "@/lib/DisplayContext";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import { MissionBanner } from "@/components/admin/MissionBanner";
import { StepIndicator } from "@/components/admin/StepIndicator";
import { useMissions } from "@/hooks/useAdminData";
import type { Channel } from "@/types";

/**
 * Creating a channel, frames 14a–14b: the same language as the editor.
 *
 * Step one is the channel — title, type, a date that may be as loose as a
 * month, who may see it. Step two is the memories, as the same rows the
 * editor uses: the photograph, its words beside it, its own date. No
 * filenames anywhere; you describe what you see. Empty descriptions are
 * fine — they surface later as suggestions.
 */

const LABEL = "block font-mono text-[10px] tracking-[0.16em] text-fg-faint";
const COUNTER = "font-mono text-[10px] text-white/30";
const INPUT =
  "mt-2 h-[50px] w-full rounded-[10px] border bg-transparent px-4 text-[15px] outline-none focus:border-accent";
const BORDER = { borderColor: "rgba(255,255,255,.22)" };

const TITLE_MAX = 80;
const DESCRIPTION_MAX = 500;
const CAPTION_MAX = 200;

const TYPES = [
  ["album", "Album"],
  ["video", "Video"],
  ["documentary", "Documentary"],
  ["instruction", "Instruction"],
] as const;
type ChannelType = (typeof TYPES)[number][0];

const VIDEO_TYPES: ChannelType[] = ["video", "documentary"];

/**
 * Whether a typed month will actually be stored.
 *
 * Safari and Firefox do not implement type="month" — the field falls back to
 * a plain text box, so anything can be typed into it ("regregre" was, in
 * three fields at once). Chrome renders a real picker, which is why nobody
 * testing there ever saw it. The server silently drops what does not parse,
 * so without this check a person types something, the field looks accepted,
 * and nothing is stored.
 */
const MONTH_SHAPE = /^\d{4}-(0[1-9]|1[0-2])$/;

function badMonth(value: string): boolean {
  return value !== "" && !MONTH_SHAPE.test(value);
}

/** Channel numbers the display reserves for its own screens. */
const RESERVED = new Set([0, 10, 11, 98, 99]);

const PRIVACY = [
  { value: 1, label: "Private" },
  { value: 2, label: "Chosen" },
  { value: 3, label: "Everyone" },
] as const;

interface PendingItem {
  file: File;
  preview: string;
  caption: string;
  taken_on: string;
  error: string | null;
}

export function AdminUpload() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAdmin } = useAuth();
  const { setStatus } = useDisplay();

  const arrival = location.state as { missionId?: string; presetType?: ChannelType } | null;
  const { data: allMissions } = useMissions();
  const mission = arrival?.missionId
    ? (allMissions ?? []).find((m) => m.id === arrival.missionId && m.status !== "completed")
    : undefined;

  const [step, setStep] = useState<1 | 2>(1);
  // How far they have been: pressing "✓ The channel" must not lose the
  // photographs already chosen or the words already typed, and the step
  // they came from stays one press away.
  const [furthestStep, setFurthestStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ChannelType>(arrival?.presetType ?? "album");
  const [monthDate, setMonthDate] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<1 | 2 | 3>(3);

  const [items, setItems] = useState<PendingItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const [creating, setCreating] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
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
    if (!dirty || success || creating) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, success, creating]);

  function requestCancel() {
    if (dirty) setConfirmDiscard(true);
    else navigate("/admin/shelf");
  }

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  // The number assigns itself: the lowest free one, shown muted until real.
  const nextNumber = useMemo(() => {
    const taken = new Set((channels ?? []).map((c) => c.number));
    for (let n = 1; n <= 99; n++) {
      if (!RESERVED.has(n) && !taken.has(n)) return n;
    }
    return null;
  }, [channels]);

  const isVideo = VIDEO_TYPES.includes(type);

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
    // Browsers without a month picker hand back plain text — catch it here
    // with a clear sentence instead of letting the server refuse a date
    // like "03 August-01".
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

      if (items.length > 0) {
        const form = new FormData();
        form.set("channel_id", channel.id);
        items.forEach((item) => {
          form.append("files", item.file);
          form.append("captions", item.caption);
          form.append("taken_on", type !== "instruction" && item.taken_on ? `${item.taken_on}-01` : "");
        });
        await api.upload("/media-files", form, setUploadPercent);
        setUploadPercent(null);
        items.forEach((item) => URL.revokeObjectURL(item.preview));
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
        navigate("/admin/missions", { state: { focusId: mission.id } });
        return;
      }
      setSuccess("Channel created");
    } catch (err) {
      setCreating(false);
      setUploadPercent(null);
      setError(err instanceof Error ? err.message : "The channel could not be created.");
    }
  }

  if (success) {
    return <SuccessScreen title={success} to="/admin/shelf" />;
  }

  const number = nextNumber ? String(nextNumber).padStart(2, "0") : "—";
  const mediaWord = isVideo ? "videos" : "photos";

  return (
    <div className="flex h-full min-h-0 justify-center overflow-hidden pt-8">
      {mission && (
        <MissionBanner
          title={mission.title}
          instruction="Create this channel and add the memory — creating it finishes the mission."
          onExit={() => navigate(location.pathname, { replace: true, state: {} })}
        />
      )}
      <div className="flex w-[880px] max-w-full flex-col gap-6">
        {/* ── Step 1 · the channel ─────────────────────────────────────── */}
        {step === 1 && (
          <>
            <div className="flex flex-none items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-[26px] font-bold tracking-[-0.01em]">Create a channel</h1>
                <span className="font-mono text-[11px] tracking-[0.16em] text-fg-muted">
                  CHANNEL
                </span>
                <span className="text-2xl font-bold italic text-fg-muted">{number}</span>
              </div>
              <StepIndicator
                steps={["The channel", "The memories"]}
                current={step - 1}
                furthest={furthestStep - 1}
                onSelect={(i) => setStep((i + 1) as 1 | 2)}
              />
            </div>

            <div className="grid gap-x-7 gap-y-[22px] sm:grid-cols-2">
              <label>
                <span className="flex justify-between">
                  <span className={LABEL}>TITLE *</span>
                  <span className={COUNTER}>
                    {title.length}/{TITLE_MAX}
                  </span>
                </span>
                <input
                  autoFocus
                  maxLength={TITLE_MAX}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={INPUT}
                  style={BORDER}
                />
              </label>

              <div>
                <span className={LABEL}>TYPE</span>
                <div
                  className="mt-2 flex h-[50px] gap-1 rounded-[10px] p-1"
                  style={{
                    background: "rgba(255,255,255,.06)",
                    border: "1px solid rgba(255,255,255,.12)",
                  }}
                >
                  {TYPES.map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setType(value)}
                      className="pressable flex-1 rounded-[7px] text-[13px]"
                      style={
                        type === value
                          ? { background: "var(--accent)", color: "#fff", fontWeight: 500 }
                          : { color: "var(--fg-muted)" }
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className={LABEL}>DATE *</span>
                <input
                  type="month"
                  placeholder="2026-08"
                  max={new Date().toISOString().slice(0, 7)}
                  value={monthDate}
                  onChange={(e) => setMonthDate(e.target.value)}
                  className={INPUT}
                  style={badMonth(monthDate) ? { borderColor: "var(--destructive)" } : BORDER}
                />
                <p
                  className="mt-1.5 text-[11px] leading-[1.4]"
                  style={{
                    color: badMonth(monthDate) ? "var(--destructive)" : "rgba(255,255,255,.35)",
                  }}
                >
                  {badMonth(monthDate)
                    ? "Write it as year, then month — like 2026-08."
                    : "A month or a year is enough."}
                </p>
              </div>

              {isAdmin && (
                <div>
                  <span className={LABEL}>WHO CAN SEE THIS MEMORY</span>
                  <div className="mt-2 flex gap-2.5">
                    {PRIVACY.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setPrivacy(option.value)}
                        className="pressable flex-1 rounded-[10px] p-3.5 text-center text-[13px]"
                        style={
                          privacy === option.value
                            ? { border: "2px solid var(--accent)", color: "#fff", fontWeight: 500 }
                            : {
                                border: "1px solid rgba(255,255,255,.2)",
                                color: "rgba(255,255,255,.7)",
                              }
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
                  <span className={LABEL}>CHANNEL DESCRIPTION</span>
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
                  className="mt-2 min-h-[96px] w-full resize-none rounded-[10px] border bg-transparent px-4 py-3 text-sm leading-[1.55] outline-none placeholder:italic placeholder:text-white/35 focus:border-accent"
                  style={BORDER}
                />
              </label>
            </div>

            <p
              role="alert"
              className="h-5 flex-none text-sm text-destructive"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <div className="flex flex-none items-center justify-end gap-[18px]">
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
                    style={{ color: "var(--destructive)" }}
                  >
                    Discard
                  </button>
                </span>
              ) : (
                <button type="button" onClick={requestCancel} className="text-sm text-fg-muted">
                  Cancel
                </button>
              )}
              <button
                type="button"
                disabled={!title.trim() || !monthDate}
                onClick={() => { setStep(2); setFurthestStep(2); }}
                className="pressable rounded-[10px] px-7 py-3.5 text-sm font-medium text-white disabled:opacity-40"
                style={{ background: "var(--accent)" }}
              >
                Continue to memories →
              </button>
            </div>
          </>
        )}

        {/* ── Step 2 · the memories ────────────────────────────────────── */}
        {step === 2 && (
          <>
            <div className="flex flex-none items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="max-w-md truncate text-[26px] font-bold tracking-[-0.01em]">
                  {title.trim()}
                </h1>
                <span className="font-mono text-[11px] tracking-[0.16em] text-fg-muted">
                  CHANNEL {number} · {type.toUpperCase()}
                </span>
              </div>
              <StepIndicator
                steps={["The channel", "The memories"]}
                current={step - 1}
                furthest={furthestStep - 1}
                onSelect={(i) => setStep((i + 1) as 1 | 2)}
              />
            </div>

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
              className="pressable flex flex-none cursor-pointer items-center justify-center gap-3.5 rounded-[14px] p-[22px]"
              style={{
                border: `1px dashed rgba(255,255,255,${dragOver ? ".6" : ".3"})`,
                background: dragOver ? "rgba(200,121,65,.08)" : undefined,
              }}
            >
              <Camera className="h-5 w-5 text-white/55" strokeWidth={1.8} aria-hidden />
              <span className="text-sm text-white/70">
                Drop {mediaWord} here, or <span style={{ color: "var(--accent)" }}>browse</span>
              </span>
              <input
                type="file"
                multiple={!isVideo}
                accept={isVideo ? VIDEO_ACCEPT : IMAGE_ACCEPT}
                className="hidden"
                onChange={(e) => {
                  acceptFiles(e.target.files);
                  e.currentTarget.value = "";
                }}
              />
            </label>

            <div className="flex flex-none items-baseline justify-between">
              <span className={LABEL}>
                {mediaWord.toUpperCase()} — {items.length}
              </span>
              <span className="text-xs text-white/40">
                Descriptions are optional — you can add them later as a mission
              </span>
            </div>

            <div className="scroll-thin ring-room flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-2 pr-1">
              {items.map((item, index) => (
                <div
                  key={item.preview}
                  className="flex flex-none items-center gap-3.5 rounded-[14px] py-2.5 pl-2.5 pr-3.5"
                  style={
                    item.error
                      ? { border: "1px solid var(--destructive)" }
                      : editingIndex === index
                        ? { border: "2px solid var(--accent)", background: "rgba(200,121,65,.06)" }
                        : { border: "1px solid rgba(255,255,255,.16)" }
                  }
                >
                  {isVideo ? (
                    <video
                      src={item.preview}
                      muted
                      className="h-[72px] w-[72px] flex-none rounded-lg object-cover"
                    />
                  ) : (
                    <img
                      src={item.preview}
                      alt=""
                      className="h-[72px] w-[72px] flex-none rounded-lg object-cover"
                    />
                  )}

                  {item.error ? (
                    <p className="flex-1 text-sm text-destructive">{item.error}</p>
                  ) : (
                    <>
                      <div className="min-w-0 flex-1">
                        <span
                          className="font-mono text-[9px] tracking-[0.14em]"
                          style={{
                            color:
                              editingIndex === index ? "var(--accent)" : "rgba(255,255,255,.4)",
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
                          onBlur={() =>
                            setEditingIndex((cur) => (cur === index ? null : cur))
                          }
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x, j) =>
                                j === index ? { ...x, caption: e.target.value } : x
                              )
                            )
                          }
                          className="mt-1 w-full resize-none bg-transparent text-sm leading-[1.5] outline-none placeholder:italic placeholder:text-white/35"
                        />
                      </div>

                      {type !== "instruction" && (
                        <label className="w-[130px] flex-none">
                          <span
                            className="font-mono text-[9px] tracking-[0.14em]"
                            style={{
                              color: badMonth(item.taken_on)
                                ? "var(--destructive)"
                                : "rgba(255,255,255,.4)",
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
                                prev.map((x, j) =>
                                  j === index ? { ...x, taken_on: e.target.value } : x
                                )
                              )
                            }
                            className="mt-1 w-full bg-transparent text-[13px] outline-none"
                            style={
                              badMonth(item.taken_on)
                                ? { borderBottom: "1px solid var(--destructive)" }
                                : undefined
                            }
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
                    className="flex-none text-white/45 transition-colors hover:text-fg"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              ))}

              {items.length === 0 && (
                <p className="py-6 text-center text-sm text-fg-faint">
                  Nothing yet — a channel can also start empty.
                </p>
              )}
            </div>

            <p
              role="alert"
              className="h-5 flex-none text-sm text-destructive"
              style={{ visibility: error ? "visible" : "hidden" }}
            >
              {error || " "}
            </p>

            <div className="flex flex-none items-center justify-between pb-6">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm text-fg-muted"
              >
                ← The channel
              </button>
              <button
                type="button"
                disabled={creating}
                onClick={() => void create()}
                className="pressable rounded-[10px] px-7 py-3.5 text-sm font-medium text-white disabled:opacity-40"
                style={{ background: "var(--accent)" }}
              >
                {creating
                  ? uploadPercent !== null
                    ? uploadPercent < 100
                      ? `Uploading… ${uploadPercent}%`
                      : "Almost there…"
                    : "Creating…"
                  : items.length > 0
                    ? `Create channel · ${items.length} ${items.length === 1 ? mediaWord.slice(0, -1) : mediaWord}`
                    : "Create channel"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
