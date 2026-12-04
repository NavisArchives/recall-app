/**
 * Client for Recall's local Mac PC/SC NFC Bridge (http://127.0.0.1:4195).
 *
 * Reusable across surfaces: mounted in `/owner` (NFC Studio) first, and ready
 * to drop into `/admin/cards` when we open NFC tag writing to families later.
 */

export const DEFAULT_NFC_BRIDGE_URL = "http://127.0.0.1:4195";

export interface NfcRecord {
  kind: "text" | "uri" | "raw";
  tnf: number;
  record_type: string;
  value: string;
  lang: string | null;
  raw_hex: string;
}

export interface RecallTagChannel {
  channel: string;
  number: number;
  reserved: boolean;
  reservedLabel: string | null;
}

export interface NfcTagState {
  present: boolean;
  reader: string;
  uid: string;
  atr: string;
  chip: string;
  formatted: boolean;
  locked: boolean;
  capacityBytes: number;
  usedBytes: number;
  records: NfcRecord[];
  recall: RecallTagChannel | null;
  rawUserHex: string;
  verified?: boolean;
  writtenText?: string;
  erased?: boolean;
  pagesWritten?: number;
}

export interface NfcBridgeSnapshot {
  ok: boolean;
  version: string;
  platform: string;
  readers: string[];
  activeReader: string | null;
  cardPresent: boolean;
  tag: NfcTagState | null;
  warning?: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(body.error || `NFC bridge error (${res.status}).`);
  }
  return body;
}

export async function fetchNfcHealth(
  baseUrl = DEFAULT_NFC_BRIDGE_URL,
  reader?: string | null
): Promise<NfcBridgeSnapshot> {
  const qs = reader ? `?reader=${encodeURIComponent(reader)}` : "";
  return requestJson<NfcBridgeSnapshot>(`${baseUrl}/health${qs}`, { method: "GET" });
}

export async function readNfcTag(
  baseUrl = DEFAULT_NFC_BRIDGE_URL,
  reader?: string | null
): Promise<NfcTagState> {
  const qs = reader ? `?reader=${encodeURIComponent(reader)}` : "";
  return requestJson<NfcTagState>(`${baseUrl}/tag${qs}`, { method: "GET" });
}

export async function writeNfcChannel(
  opts: {
    channel: string;
    allowReserved?: boolean;
    reader?: string | null;
  },
  baseUrl = DEFAULT_NFC_BRIDGE_URL
): Promise<NfcTagState> {
  return requestJson<NfcTagState>(`${baseUrl}/write`, {
    method: "POST",
    body: JSON.stringify({
      channel: opts.channel,
      allowReserved: Boolean(opts.allowReserved),
      reader: opts.reader ?? undefined,
    }),
  });
}

export async function writeNfcText(
  opts: {
    text: string;
    lang?: string;
    reader?: string | null;
  },
  baseUrl = DEFAULT_NFC_BRIDGE_URL
): Promise<NfcTagState> {
  return requestJson<NfcTagState>(`${baseUrl}/write`, {
    method: "POST",
    body: JSON.stringify({
      text: opts.text,
      lang: opts.lang ?? "en",
      reader: opts.reader ?? undefined,
    }),
  });
}

export async function eraseNfcTag(
  reader?: string | null,
  baseUrl = DEFAULT_NFC_BRIDGE_URL
): Promise<NfcTagState> {
  return requestJson<NfcTagState>(`${baseUrl}/erase`, {
    method: "POST",
    body: JSON.stringify({ reader: reader ?? undefined }),
  });
}

export const SYSTEM_CHANNELS: ReadonlyArray<{ code: string; label: string }> = [
  { code: "00", label: "Overview" },
  { code: "10", label: "Social" },
  { code: "98", label: "Home" },
];

export const RESERVED_SET = new Set(["00", "10", "98", "99"]);

export function nextContentChannel(current: string): string {
  let n = Number.parseInt(current, 10);
  if (Number.isNaN(n)) return "01";
  for (let i = 0; i < 100; i++) {
    n = n >= 97 ? 1 : n + 1;
    const code = String(n).padStart(2, "0");
    if (!RESERVED_SET.has(code)) return code;
  }
  return "01";
}

export function prevContentChannel(current: string): string {
  let n = Number.parseInt(current, 10);
  if (Number.isNaN(n)) return "01";
  for (let i = 0; i < 100; i++) {
    n = n <= 1 ? 97 : n - 1;
    const code = String(n).padStart(2, "0");
    if (!RESERVED_SET.has(code)) return code;
  }
  return "01";
}
