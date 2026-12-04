import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Eraser,
  Lock,
  Minus,
  Plus,
  Radio,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Trash2,
  Unlock,
  Usb,
  Zap,
} from "lucide-react";
import {
  DEFAULT_NFC_BRIDGE_URL,
  RESERVED_SET,
  SYSTEM_CHANNELS,
  eraseNfcTag,
  nextContentChannel,
  prevContentChannel,
  readNfcTag,
  writeNfcChannel,
  type NfcTagState,
} from "@/lib/nfcBridge";
import { useNfcBridge, type UseNfcBridgeResult } from "./useNfcBridge";

export interface QueuedNfcCardItem {
  id: string;
  label: string;
  familyName: string;
  channelNumber: number | null;
  channelTitle: string | null;
}

interface SessionLogEntry {
  id: string;
  time: string;
  action: "write" | "rewrite" | "erase" | "read";
  uid: string;
  fromChannel: string | null;
  toChannel: string | null;
  verified: boolean;
  chip: string;
}

const QUICK_CHANNELS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "11", "12", "13"];
const BRIDGE_CMD = "npm run nfc:bridge";

function formatTimeNow(): string {
  return new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function pad2(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 2);
  return digits.padStart(2, "0");
}

/**
 * Reusable NFC Tag Reader & Writer Studio.
 *
 * Built for `/owner` (platform admin) first, and structured with zero `/owner`
 * dependencies so it can be mounted in `/admin/cards` when we bring NFC writing
 * to families later.
 */
export function NfcTagStudio({
  bridge: externalBridge,
  initialChannel,
  queuedCards = [],
  baseUrl = DEFAULT_NFC_BRIDGE_URL,
}: {
  /** Pass a shared bridge instance from the shell to avoid opening two SSE streams. */
  bridge?: UseNfcBridgeResult;
  /** Optional pre-selected 2-digit channel (e.g. jumped from Fulfilment). */
  initialChannel?: string | null;
  /** Optional queued NFC cards from fulfilment to speed up batch programming. */
  queuedCards?: QueuedNfcCardItem[];
  baseUrl?: string;
}) {
  const internalBridge = useNfcBridge(!externalBridge, baseUrl);
  const bridge = externalBridge ?? internalBridge;

  const [targetChannel, setTargetChannel] = useState<string>(
    initialChannel && /^\d{1,2}$/.test(initialChannel) ? pad2(initialChannel) : "01"
  );
  const [channelDraft, setChannelDraft] = useState<string>(
    initialChannel && /^\d{1,2}$/.test(initialChannel) ? pad2(initialChannel) : "01"
  );
  const [allowSystem, setAllowSystem] = useState(false);
  const [autoIncrement, setAutoIncrement] = useState(false);
  const [tapToWrite, setTapToWrite] = useState(false);

  const [busy, setBusy] = useState<"read" | "write" | "erase" | null>(null);
  const [confirmErase, setConfirmErase] = useState(false);
  const [showRawHex, setShowRawHex] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error" | "info";
    text: string;
  } | null>(null);
  const [log, setLog] = useState<SessionLogEntry[]>([]);

  // Update target channel if parent jumps in from Fulfilment with a new channel
  useEffect(() => {
    if (initialChannel && /^\d{1,2}$/.test(initialChannel)) {
      const normalized = pad2(initialChannel);
      setTargetChannel(normalized);
      setChannelDraft(normalized);
      setAllowSystem(RESERVED_SET.has(normalized) && normalized !== "99");
      setFeedback({
        tone: "info",
        text: `Loaded Channel ${normalized} from Fulfilment. Tap a blank or rewritable tag to program it.`,
      });
    }
  }, [initialChannel]);

  const snap = bridge.snapshot;
  const tag: NfcTagState | null = snap?.cardPresent ? snap.tag : null;
  const readers = snap?.readers ?? [];
  const activeReader = bridge.selectedReader ?? snap?.activeReader ?? null;
  const online = bridge.connection === "online";

  // Track last UID written in Tap-to-Write batch mode so we never re-write the same tag in a loop
  const lastBatchUidRef = useRef<string | null>(null);
  useEffect(() => {
    if (!tag) {
      lastBatchUidRef.current = null;
      setConfirmErase(false);
    }
  }, [tag]);

  const isReservedTarget = RESERVED_SET.has(targetChannel);
  const isAdminForbidden = targetChannel === "99";
  const canWriteNow =
    online &&
    Boolean(activeReader) &&
    Boolean(tag) &&
    !tag?.locked &&
    !busy &&
    !isAdminForbidden &&
    (!isReservedTarget || allowSystem);

  const currentTagChannel = tag?.recall?.channel ?? null;
  const isRewrite = Boolean(currentTagChannel && currentTagChannel !== targetChannel);
  const isSameChannel = Boolean(currentTagChannel && currentTagChannel === targetChannel);

  function selectChannel(code: string, system = false) {
    setTargetChannel(code);
    setChannelDraft(code);
    setAllowSystem(system);
    setFeedback(null);
  }

  function handleDraftChange(raw: string) {
    const cleaned = raw.replace(/\D/g, "").slice(0, 2);
    setChannelDraft(cleaned);
    if (cleaned.length === 2) {
      setTargetChannel(cleaned);
      if (RESERVED_SET.has(cleaned) && cleaned !== "99") {
        setAllowSystem(true);
      }
    }
  }

  function handleDraftBlur() {
    if (!channelDraft) {
      setChannelDraft(targetChannel);
      return;
    }
    const normalized = pad2(channelDraft);
    setChannelDraft(normalized);
    setTargetChannel(normalized);
  }

  async function runWrite(overrideChannel?: string) {
    const ch = overrideChannel ?? targetChannel;
    if (!activeReader) return;
    setBusy("write");
    setFeedback(null);
    const beforeCh = currentTagChannel;

    try {
      const result = await writeNfcChannel(
        {
          channel: ch,
          allowReserved: allowSystem || (RESERVED_SET.has(ch) && ch !== "99"),
          reader: activeReader,
        },
        baseUrl
      );
      lastBatchUidRef.current = result.uid;
      const action: SessionLogEntry["action"] =
        beforeCh && beforeCh !== ch ? "rewrite" : "write";
      setLog((prev) => [
        {
          id: `${Date.now()}-${result.uid}`,
          time: formatTimeNow(),
          action,
          uid: result.uid,
          fromChannel: beforeCh,
          toChannel: ch,
          verified: Boolean(result.verified),
          chip: result.chip,
        },
        ...prev.slice(0, 29),
      ]);
      setFeedback({
        tone: "ok",
        text:
          beforeCh && beforeCh !== ch
            ? `Rewrote Channel ${beforeCh} → Channel ${ch} and verified read-back (${result.uid}).`
            : `Wrote Channel ${ch} and verified read-back (${result.uid}).`,
      });
      if (autoIncrement && !RESERVED_SET.has(ch)) {
        const next = nextContentChannel(ch);
        setTargetChannel(next);
        setChannelDraft(next);
      }
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not write to the NFC tag.",
      });
    } finally {
      setBusy(null);
    }
  }

  // Hands-free Tap-to-Write batch mode: fires once per newly placed tag
  useEffect(() => {
    if (!tapToWrite || !canWriteNow || !tag) return;
    if (lastBatchUidRef.current === tag.uid) return;
    lastBatchUidRef.current = tag.uid;
    void runWrite(targetChannel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tapToWrite, tag?.uid, canWriteNow]);

  async function runRead() {
    if (!activeReader) return;
    setBusy("read");
    setFeedback(null);
    try {
      const result = await readNfcTag(baseUrl, activeReader);
      setLog((prev) => [
        {
          id: `${Date.now()}-${result.uid}`,
          time: formatTimeNow(),
          action: "read",
          uid: result.uid,
          fromChannel: result.recall?.channel ?? null,
          toChannel: result.recall?.channel ?? null,
          verified: true,
          chip: result.chip,
        },
        ...prev.slice(0, 29),
      ]);
      setFeedback({
        tone: "info",
        text: result.recall
          ? `Read Channel ${result.recall.channel} on ${result.chip} (${result.uid}).`
          : `Read blank / non-channel tag on ${result.chip} (${result.uid}).`,
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not read tag.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function runErase() {
    if (!activeReader) return;
    setBusy("erase");
    setConfirmErase(false);
    setFeedback(null);
    const beforeCh = currentTagChannel;
    try {
      const result = await eraseNfcTag(activeReader, baseUrl);
      setLog((prev) => [
        {
          id: `${Date.now()}-${result.uid}`,
          time: formatTimeNow(),
          action: "erase",
          uid: result.uid,
          fromChannel: beforeCh,
          toChannel: null,
          verified: Boolean(result.verified),
          chip: result.chip,
        },
        ...prev.slice(0, 29),
      ]);
      setFeedback({
        tone: "ok",
        text: `Erased tag and verified empty NDEF area (${result.uid}).`,
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not erase tag.",
      });
    } finally {
      setBusy(null);
    }
  }

  function copyBridgeCommand() {
    void navigator.clipboard?.writeText(BRIDGE_CMD);
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  }

  const cardSurface = "var(--owner-card, rgba(255,255,255,.06))";
  const cardStrong = "var(--owner-card-strong, rgba(255,255,255,.10))";
  const borderLine = "var(--owner-line, rgba(255,255,255,.12))";

  return (
    <div className="flex flex-col gap-4">
      {/* ── Hardware Status Strip ──────────────────────────────────────── */}
      <section
        className="owner-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
        style={{ background: cardSurface, border: `1px solid ${borderLine}`, borderRadius: 18 }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[11px] tracking-[0.12em]"
            style={{
              background: online
                ? "rgba(90,160,110,.16)"
                : bridge.connection === "checking"
                  ? cardStrong
                  : "rgba(220,90,80,.14)",
              color: online
                ? "var(--on-live, #8fd3a3)"
                : bridge.connection === "checking"
                  ? "var(--fg-muted)"
                  : "#e8877a",
            }}
          >
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{
                background: online
                  ? "var(--on-live, #8fd3a3)"
                  : bridge.connection === "checking"
                    ? "var(--fg-faint)"
                    : "#e8877a",
              }}
            />
            {online
              ? `BRIDGE ONLINE · v${snap?.version ?? "1.0"}`
              : bridge.connection === "checking"
                ? "CHECKING BRIDGE…"
                : "LOCAL BRIDGE OFFLINE"}
          </span>

          {online && (
            <div className="flex items-center gap-2 text-[13px]">
              <Usb size={14} strokeWidth={1.8} className="text-fg-faint" aria-hidden />
              {readers.length > 0 ? (
                <select
                  aria-label="USB NFC Reader"
                  value={activeReader ?? ""}
                  onChange={(e) => bridge.setSelectedReader(e.target.value || null)}
                  className="h-[34px] rounded-full bg-transparent px-3 text-[12.5px] outline-none"
                  style={{ border: `1px solid ${borderLine}` }}
                >
                  {readers.map((r) => (
                    <option key={r} value={r} style={{ background: "#151312", color: "#f2f1ee" }}>
                      {r}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-fg-muted">
                  No USB PC/SC reader plugged in — connect ACR122U / ACR1252U
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!online ? (
            <>
              <code
                className="hidden items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[11.5px] sm:inline-flex"
                style={{ background: cardStrong, border: `1px solid ${borderLine}` }}
              >
                <Terminal size={12} aria-hidden className="text-fg-faint" />
                {BRIDGE_CMD}
              </code>
              <button
                type="button"
                onClick={copyBridgeCommand}
                className="pressable inline-flex h-[34px] items-center gap-1.5 rounded-full px-3.5 text-[12.5px]"
                style={{ border: `1px solid ${borderLine}`, background: cardStrong }}
              >
                {copiedCmd ? <Check size={13} /> : <Copy size={13} />}
                {copiedCmd ? "Copied" : "Copy command"}
              </button>
              <button
                type="button"
                onClick={bridge.reconnect}
                className="pressable inline-flex h-[34px] items-center gap-1.5 rounded-full px-3.5 text-[12.5px]"
                style={{ border: `1px solid ${borderLine}` }}
              >
                <RefreshCw size={13} />
                Retry
              </button>
            </>
          ) : (
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px]"
              style={{
                background: tag ? "var(--accent-tint)" : cardStrong,
                color: tag ? "var(--accent-on-tint)" : "var(--fg-muted)",
              }}
            >
              <Radio size={13} strokeWidth={1.9} aria-hidden />
              {tag
                ? `Tag detected · ${tag.chip}`
                : readers.length > 0
                  ? "Ready — place a tag on the reader"
                  : "Waiting for reader"}
            </span>
          )}
        </div>
      </section>

      {/* ── Offline Setup Hint ─────────────────────────────────────────── */}
      {!online && bridge.connection === "offline" && (
        <div
          className="owner-card flex flex-col gap-2 px-5 py-4 text-[13px] leading-[1.6]"
          style={{ background: cardSurface, border: `1px solid ${borderLine}`, borderRadius: 18 }}
        >
          <p className="font-medium">Start the Mac NFC Bridge to read and rewrite tags</p>
          <p className="text-fg-muted">
            Browsers cannot talk directly to USB PC/SC readers on macOS, so Recall runs a tiny
            localhost bridge (<code className="font-mono text-[12px]">127.0.0.1:4195</code>) using
            macOS&apos;s built-in smartcard framework — zero drivers or extra packages needed. Run{" "}
            <code className="font-mono text-[12px]">{BRIDGE_CMD}</code> in your Recall repo folder
            and plug in your ACR122U / ACR1252U reader; this studio will connect automatically.
          </p>
        </div>
      )}

      {/* ── Feedback Banner ────────────────────────────────────────────── */}
      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-[14px] px-4 py-3 text-[13px]"
          style={{
            background:
              feedback.tone === "ok"
                ? "rgba(90,160,110,.15)"
                : feedback.tone === "error"
                  ? "rgba(220,90,80,.15)"
                  : cardStrong,
            border: `1px solid ${
              feedback.tone === "ok"
                ? "rgba(90,160,110,.35)"
                : feedback.tone === "error"
                  ? "rgba(220,90,80,.35)"
                  : borderLine
            }`,
            color:
              feedback.tone === "ok"
                ? "var(--on-live, #8fd3a3)"
                : feedback.tone === "error"
                  ? "#f09a8e"
                  : "var(--fg)",
          }}
        >
          {feedback.tone === "ok" ? (
            <ShieldCheck size={16} className="flex-none" />
          ) : feedback.tone === "error" ? (
            <AlertTriangle size={16} className="flex-none" />
          ) : (
            <Radio size={16} className="flex-none" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* ── Main Two-Column Workbench: Inspector (Read) | Writer (Rewrite) ── */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* LEFT: Live Tag Inspector */}
        <section
          className="owner-card flex flex-col gap-4 p-5"
          style={{ background: cardSurface, border: `1px solid ${borderLine}`, borderRadius: 18 }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-fg-faint">
                1 · READ &amp; INSPECT TAG
              </p>
              <h2 className="mt-1 text-[16px] font-medium">What&apos;s on the card right now</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!online || !activeReader || !tag || Boolean(busy)}
                onClick={() => void runRead()}
                className="pressable inline-flex h-[34px] items-center gap-1.5 rounded-full px-3 text-[12px] disabled:opacity-40"
                style={{ border: `1px solid ${borderLine}` }}
              >
                <RefreshCw size={12.5} className={busy === "read" ? "animate-spin" : ""} />
                Re-read
              </button>
              {!confirmErase ? (
                <button
                  type="button"
                  disabled={!online || !activeReader || !tag || tag.locked || Boolean(busy)}
                  onClick={() => setConfirmErase(true)}
                  className="pressable inline-flex h-[34px] items-center gap-1.5 rounded-full px-3 text-[12px] disabled:opacity-40"
                  style={{ border: `1px solid ${borderLine}` }}
                >
                  <Eraser size={12.5} />
                  Erase
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => void runErase()}
                    className="pressable inline-flex h-[34px] items-center gap-1 rounded-full px-3 text-[12px]"
                    style={{ background: "rgba(220,90,80,.22)", color: "#f09a8e" }}
                  >
                    <Trash2 size={12} />
                    Confirm erase
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmErase(false)}
                    className="h-[34px] rounded-full px-2.5 text-[12px] text-fg-muted"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Visual Card Readout */}
          <div
            className="relative flex min-h-[170px] flex-col justify-between rounded-[16px] p-5"
            style={{
              background: tag ? cardStrong : "transparent",
              border: `1px ${tag ? "solid" : "dashed"} ${tag ? "var(--accent)" : borderLine}`,
            }}
          >
            {!tag ? (
              <div className="my-auto flex flex-col items-center gap-2 py-5 text-center">
                <Radio size={26} strokeWidth={1.5} className="text-fg-faint" />
                <p className="text-[14px] text-fg-muted">
                  {online
                    ? readers.length > 0
                      ? "Place an NFC card or sticker flat on your reader"
                      : "Plug in your USB PC/SC reader to inspect tags"
                    : "Start the local NFC bridge to inspect tags"}
                </p>
                <p className="text-[12px] text-fg-faint">
                  Supports NTAG213, NTAG215, NTAG216, and MIFARE Ultralight (Type 2).
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
                      DETECTED PAYLOAD
                    </p>
                    <div className="mt-1 flex items-baseline gap-2.5">
                      <span
                        className="font-serif text-[38px] leading-none"
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {tag.recall ? `Channel ${tag.recall.channel}` : "Blank / Other"}
                      </span>
                      {tag.recall?.reservedLabel && (
                        <span
                          className="rounded-full px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em]"
                          style={{ background: "var(--accent-tint)", color: "var(--accent-on-tint)" }}
                        >
                          SYSTEM · {tag.recall.reservedLabel.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.12em]"
                    style={{
                      background: tag.locked ? "rgba(220,90,80,.18)" : "rgba(90,160,110,.16)",
                      color: tag.locked ? "#f09a8e" : "var(--on-live, #8fd3a3)",
                    }}
                  >
                    {tag.locked ? <Lock size={11} /> : <Unlock size={11} />}
                    {tag.locked ? "READ-ONLY" : "REWRITABLE"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 border-t pt-3.5 text-[12px]" style={{ borderColor: borderLine }}>
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.14em] text-fg-faint">UID</p>
                    <p className="mt-0.5 truncate font-mono text-[11.5px]" title={tag.uid}>
                      {tag.uid}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.14em] text-fg-faint">CHIP</p>
                    <p className="mt-0.5 flex items-center gap-1">
                      <Cpu size={12} className="text-fg-faint" />
                      {tag.chip}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.14em] text-fg-faint">MEMORY</p>
                    <p className="mt-0.5 font-mono text-[11.5px]" style={{ fontVariantNumeric: "tabular-nums" }}>
                      {tag.usedBytes} / {tag.capacityBytes} B
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Decoded NDEF Records */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
                NDEF RECORDS {tag ? `(${tag.records.length})` : ""}
              </p>
              {tag && (
                <button
                  type="button"
                  onClick={() => setShowRawHex((v) => !v)}
                  className="text-[11.5px] text-fg-muted hover:text-fg"
                >
                  {showRawHex ? "Hide raw hex" : "Inspect raw hex"}
                </button>
              )}
            </div>

            {tag && tag.records.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                {tag.records.map((rec, idx) => (
                  <div
                    key={`${idx}-${rec.raw_hex}`}
                    className="flex items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-[12.5px]"
                    style={{ background: cardStrong, border: `1px solid ${borderLine}` }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase"
                        style={{ background: "rgba(255,255,255,.08)" }}
                      >
                        {rec.kind}
                        {rec.lang ? ` · ${rec.lang}` : ""}
                      </span>
                      <span className="truncate font-mono">{rec.value}</span>
                    </div>
                    <span className="flex-none font-mono text-[10.5px] text-fg-faint">
                      TNF {rec.tnf}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12.5px] text-fg-faint">
                {tag ? "No NDEF records on this tag — ready to program." : "Waiting for a tag…"}
              </p>
            )}

            {showRawHex && tag && (
              <pre
                className="mt-1 overflow-x-auto rounded-[10px] p-3 font-mono text-[11px] leading-[1.5] text-fg-muted"
                style={{ background: "rgba(0,0,0,.28)", border: `1px solid ${borderLine}` }}
              >
                {tag.rawUserHex.match(/.{1,8}/g)?.join(" ") ?? tag.rawUserHex}
              </pre>
            )}
          </div>
        </section>

        {/* RIGHT: Write & Rewrite Studio */}
        <section
          className="owner-card flex flex-col gap-4 p-5"
          style={{ background: cardSurface, border: `1px solid ${borderLine}`, borderRadius: 18 }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-fg-faint">
                2 · WRITE &amp; REWRITE TAG
              </p>
              <h2 className="mt-1 text-[16px] font-medium">Program a Recall channel number</h2>
            </div>
            <span className="rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-fg-faint" style={{ border: `1px solid ${borderLine}` }}>
              NDEF TEXT · 2 DIGITS
            </span>
          </div>

          {/* Queued NFC Cards shortcut (when fulfilment has pending NFC cards) */}
          {queuedCards.length > 0 && (
            <div
              className="flex flex-col gap-2 rounded-[12px] p-3"
              style={{ background: cardStrong, border: `1px solid ${borderLine}` }}
            >
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-fg-faint">
                QUEUED IN FULFILMENT ({queuedCards.length}) — CLICK TO LOAD
              </p>
              <div className="flex flex-wrap gap-1.5">
                {queuedCards.slice(0, 8).map((c) => {
                  const ch = c.channelNumber !== null ? String(c.channelNumber).padStart(2, "0") : null;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={!ch}
                      onClick={() => ch && selectChannel(ch, false)}
                      className="pressable inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] disabled:opacity-40"
                      style={{
                        border: `1px solid ${ch === targetChannel ? "var(--accent)" : borderLine}`,
                        background: ch === targetChannel ? "var(--accent-tint)" : undefined,
                      }}
                    >
                      <span className="font-mono text-[11px]">{ch ?? "—"}</span>
                      <span className="max-w-[140px] truncate text-fg-muted">{c.familyName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Big 2-Digit Channel Stepper */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous channel"
              onClick={() => selectChannel(prevContentChannel(targetChannel), false)}
              className="pressable flex h-[54px] w-[54px] flex-none items-center justify-center rounded-[14px]"
              style={{ border: `1px solid ${borderLine}`, background: cardStrong }}
            >
              <Minus size={18} />
            </button>

            <div
              className="flex h-[54px] flex-1 items-center justify-center gap-2 rounded-[14px] px-4"
              style={{ border: `1px solid ${isAdminForbidden ? "#e8877a" : "var(--accent)"}`, background: cardStrong }}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-faint">
                Channel
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                aria-label="Target 2-digit channel number"
                value={channelDraft}
                onChange={(e) => handleDraftChange(e.target.value)}
                onBlur={handleDraftBlur}
                className="w-[62px] bg-transparent text-center font-serif text-[32px] leading-none outline-none"
                style={{ fontVariantNumeric: "tabular-nums" }}
              />
            </div>

            <button
              type="button"
              aria-label="Next channel"
              onClick={() => selectChannel(nextContentChannel(targetChannel), false)}
              className="pressable flex h-[54px] w-[54px] flex-none items-center justify-center rounded-[14px]"
              style={{ border: `1px solid ${borderLine}`, background: cardStrong }}
            >
              <Plus size={18} />
            </button>
          </div>

          {isAdminForbidden && (
            <p className="text-[12.5px]" style={{ color: "#f09a8e" }}>
              Channel 99 (Admin) is intentionally unreachable by NFC scan. Pick a channel from 01–97.
            </p>
          )}

          {/* Quick-pick content channels */}
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-[9.5px] tracking-[0.16em] text-fg-faint">QUICK PICK</p>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
              {QUICK_CHANNELS.map((ch) => {
                const active = targetChannel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => selectChannel(ch, false)}
                    className="pressable h-[32px] rounded-[8px] font-mono text-[12px] transition-colors"
                    style={{
                      border: `1px solid ${active ? "var(--accent)" : borderLine}`,
                      background: active ? "var(--accent-tint)" : "transparent",
                      color: active ? "var(--accent-on-tint)" : undefined,
                    }}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          {/* System Navigation Cards */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[9.5px] tracking-[0.16em] text-fg-faint">
              SYSTEM CARDS:
            </span>
            {SYSTEM_CHANNELS.map((s) => {
              const active = targetChannel === s.code;
              return (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => selectChannel(s.code, true)}
                  className="pressable rounded-full px-2.5 py-1 text-[11.5px]"
                  style={{
                    border: `1px solid ${active ? "var(--accent)" : borderLine}`,
                    background: active ? "var(--accent-tint)" : "transparent",
                    color: active ? "var(--accent-on-tint)" : "var(--fg-muted)",
                  }}
                >
                  <span className="font-mono">{s.code}</span> · {s.label}
                </button>
              );
            })}
          </div>

          {/* Rewrite Diff Callout */}
          {tag && (
            <div
              className="flex items-center justify-between gap-2 rounded-[12px] px-3.5 py-2.5 text-[12.5px]"
              style={{ background: cardStrong, border: `1px solid ${borderLine}` }}
            >
              {isRewrite ? (
                <span className="flex items-center gap-2">
                  <span className="text-fg-muted">Rewriting tag:</span>
                  <strong className="font-mono">Ch {currentTagChannel}</strong>
                  <ArrowRight size={13} className="text-fg-faint" />
                  <strong className="font-mono" style={{ color: "var(--accent-on-tint)" }}>
                    Ch {targetChannel}
                  </strong>
                </span>
              ) : isSameChannel ? (
                <span className="text-fg-muted">
                  This tag already holds <strong className="font-mono">Channel {targetChannel}</strong>. Writing will refresh &amp; re-verify it.
                </span>
              ) : (
                <span className="text-fg-muted">
                  Blank tag ready — will write NDEF Text <strong className="font-mono">&quot;{targetChannel}&quot;</strong>.
                </span>
              )}
            </div>
          )}

          {/* Batch Mode Controls */}
          <div className="flex flex-wrap items-center gap-4 border-t pt-3 text-[12.5px]" style={{ borderColor: borderLine }}>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={autoIncrement}
                onChange={(e) => setAutoIncrement(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              <span>Auto-increment channel after write</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={tapToWrite}
                onChange={(e) => setTapToWrite(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              <span className="inline-flex items-center gap-1">
                <Zap size={12} className="text-fg-faint" />
                Batch tap-to-write
              </span>
            </label>
          </div>

          {/* Primary Write Button */}
          <button
            type="button"
            disabled={!canWriteNow}
            onClick={() => void runWrite()}
            className="pressable mt-auto flex h-[48px] w-full items-center justify-center gap-2 rounded-full text-[14px] font-medium transition-opacity disabled:opacity-40"
            style={{
              background: "var(--chip-on, #f2f1ee)",
              color: "var(--on-chip-on, #141311)",
            }}
          >
            <ShieldCheck size={16} strokeWidth={2} />
            {busy === "write"
              ? "Writing & verifying…"
              : isRewrite
                ? `Rewrite Channel ${currentTagChannel} → ${targetChannel} & Verify`
                : `Write Channel ${targetChannel} & Verify`}
          </button>
        </section>
      </div>

      {/* ── Session Log ────────────────────────────────────────────────── */}
      <section
        className="owner-card p-5"
        style={{ background: cardSurface, border: `1px solid ${borderLine}`, borderRadius: 18 }}
      >
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] tracking-[0.18em] text-fg-faint">
            SESSION LOG ({log.length})
          </p>
          {log.length > 0 && (
            <button
              type="button"
              onClick={() => setLog([])}
              className="text-[12px] text-fg-muted hover:text-fg"
            >
              Clear log
            </button>
          )}
        </div>

        {log.length === 0 ? (
          <p className="mt-2.5 text-[13px] text-fg-faint">
            Every tag you read, write, rewrite, or erase during this session is recorded here with
            its UID and read-back verification status.
          </p>
        ) : (
          <div className="mt-3 flex flex-col divide-y" style={{ borderColor: borderLine }}>
            {log.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]"
                style={{ borderColor: borderLine }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] text-fg-faint">{entry.time}</span>
                  <span
                    className="rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em]"
                    style={{ background: cardStrong }}
                  >
                    {entry.action}
                  </span>
                  <span>
                    {entry.action === "rewrite"
                      ? `Channel ${entry.fromChannel} → Channel ${entry.toChannel}`
                      : entry.action === "write"
                        ? `Channel ${entry.toChannel}`
                        : entry.action === "erase"
                          ? `Erased${entry.fromChannel ? ` (was Ch ${entry.fromChannel})` : ""}`
                          : entry.fromChannel
                            ? `Channel ${entry.fromChannel}`
                            : "Blank / Other"}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] text-fg-faint">
                  <span>{entry.chip}</span>
                  <span>{entry.uid}</span>
                  {entry.verified && (
                    <span style={{ color: "var(--on-live, #8fd3a3)" }}>Verified ✓</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
