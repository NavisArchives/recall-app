import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_NFC_BRIDGE_URL,
  fetchNfcHealth,
  type NfcBridgeSnapshot,
} from "@/lib/nfcBridge";

export type BridgeConnectionState = "checking" | "online" | "offline";

export interface UseNfcBridgeResult {
  connection: BridgeConnectionState;
  snapshot: NfcBridgeSnapshot | null;
  selectedReader: string | null;
  setSelectedReader: (reader: string | null) => void;
  reconnect: () => void;
}

/**
 * Live SSE subscription to Recall's local Mac PC/SC NFC Bridge (127.0.0.1:4195).
 *
 * Quiet when offline: retries gently every 5 seconds while mounted so plugging
 * in the reader or starting `npm run nfc:bridge` lights up automatically.
 */
export function useNfcBridge(
  enabled = true,
  baseUrl = DEFAULT_NFC_BRIDGE_URL
): UseNfcBridgeResult {
  const [connection, setConnection] = useState<BridgeConnectionState>("checking");
  const [snapshot, setSnapshot] = useState<NfcBridgeSnapshot | null>(null);
  const [selectedReader, setSelectedReader] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const readerRef = useRef<string | null>(null);
  readerRef.current = selectedReader;

  const reconnect = useCallback(() => {
    setConnection("checking");
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let closed = false;
    let source: EventSource | null = null;
    let retryTimer: number | null = null;

    const connect = async () => {
      try {
        const initial = await fetchNfcHealth(baseUrl, readerRef.current);
        if (closed) return;
        setSnapshot(initial);
        setConnection("online");
        if (!readerRef.current && initial.activeReader) {
          setSelectedReader(initial.activeReader);
        }

        const qs = readerRef.current ? `?reader=${encodeURIComponent(readerRef.current)}` : "";
        source = new EventSource(`${baseUrl}/events${qs}`);
        source.addEventListener("state", (ev) => {
          if (closed) return;
          try {
            const next = JSON.parse((ev as MessageEvent).data) as NfcBridgeSnapshot;
            setSnapshot(next);
            setConnection("online");
          } catch {
            /* ignore malformed event */
          }
        });
        source.onerror = () => {
          if (closed) return;
          source?.close();
          source = null;
          setConnection("offline");
          setSnapshot(null);
          retryTimer = window.setTimeout(connect, 5000);
        };
      } catch {
        if (closed) return;
        setConnection("offline");
        setSnapshot(null);
        retryTimer = window.setTimeout(connect, 5000);
      }
    };

    void connect();

    return () => {
      closed = true;
      source?.close();
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [enabled, baseUrl, selectedReader, attempt]);

  return {
    connection,
    snapshot,
    selectedReader,
    setSelectedReader,
    reconnect,
  };
}
