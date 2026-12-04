#!/usr/bin/env python3
"""
Recall Local NFC Bridge (127.0.0.1:4195)

Exposes the Mac's attached USB PC/SC NFC reader/writer (e.g. ACR122U / ACR1252U)
over localhost HTTP + SSE so Recall's /owner console (and later /admin/cards)
can read, rewrite, erase, and verify physical NFC tags.

Security:
- Binds strictly to 127.0.0.1 (never exposed to LAN).
- Strict Origin allowlist (local dev, recall.family, Tauri desktop app).
- Zero cloud credentials, zero database access.
"""

from __future__ import annotations

import json
import os
import platform
import sys
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

from pcsc_nfc import (
    NoCardError,
    NoReaderError,
    PcscError,
    erase_tag,
    list_readers,
    read_tag,
    write_tag,
)

BRIDGE_VERSION = "1.0.0"
DEFAULT_PORT = int(os.environ.get("RECALL_NFC_PORT", "4195"))
ALLOWED_ORIGINS = {
    "http://localhost:5173",
    "http://localhost:4000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:4000",
    "https://recall.family",
    "tauri://localhost",
    "http://tauri.localhost",
}

# Serialize all PC/SC hardware operations so polling and writes never collide.
_hardware_lock = threading.Lock()


def _snapshot(reader: str | None = None) -> dict[str, Any]:
    """Read current readers + tag presence safely."""
    with _hardware_lock:
        readers = list_readers()
        active_reader = reader if (reader and reader in readers) else (readers[0] if readers else None)
        if not active_reader:
            return {
                "ok": True,
                "version": BRIDGE_VERSION,
                "platform": platform.system(),
                "readers": [],
                "activeReader": None,
                "cardPresent": False,
                "tag": None,
            }
        try:
            tag = read_tag(active_reader)
            return {
                "ok": True,
                "version": BRIDGE_VERSION,
                "platform": platform.system(),
                "readers": readers,
                "activeReader": active_reader,
                "cardPresent": True,
                "tag": tag,
            }
        except NoCardError:
            return {
                "ok": True,
                "version": BRIDGE_VERSION,
                "platform": platform.system(),
                "readers": readers,
                "activeReader": active_reader,
                "cardPresent": False,
                "tag": None,
            }
        except PcscError as err:
            return {
                "ok": True,
                "version": BRIDGE_VERSION,
                "platform": platform.system(),
                "readers": readers,
                "activeReader": active_reader,
                "cardPresent": False,
                "tag": None,
                "warning": str(err),
            }


class NfcBridgeHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt: str, *args: object) -> None:
        # Keep terminal output concise and clean
        sys.stderr.write(f"[nfc-bridge] {self.address_string()} - {fmt % args}\n")

    def _cors_headers(self) -> None:
        origin = self.headers.get("Origin", "")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, status: int, body: dict[str, Any]) -> None:
        raw = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self._cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        if length > 16_384:
            raise ValueError("Request body too large.")
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("JSON body must be an object.")
        return data

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self._cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)
        reader = params.get("reader", [None])[0]

        if parsed.path == "/health":
            self._send_json(HTTPStatus.OK, _snapshot(reader))
            return

        if parsed.path == "/readers":
            with _hardware_lock:
                readers = list_readers()
            self._send_json(HTTPStatus.OK, {"readers": readers})
            return

        if parsed.path == "/tag":
            with _hardware_lock:
                try:
                    tag = read_tag(reader)
                    self._send_json(HTTPStatus.OK, tag)
                except NoReaderError as err:
                    self._send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(err), "code": "no_reader"})
                except NoCardError as err:
                    self._send_json(HTTPStatus.NOT_FOUND, {"error": str(err), "code": "no_card"})
                except PcscError as err:
                    self._send_json(HTTPStatus.BAD_GATEWAY, {"error": str(err), "code": "pcsc_error"})
            return

        if parsed.path == "/events":
            self._handle_sse(reader)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found."})

    def _handle_sse(self, reader: str | None) -> None:
        self.send_response(HTTPStatus.OK)
        self._cors_headers()
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "keep-alive")
        self.end_headers()

        last_key: str | None = None
        last_heartbeat = time.monotonic()

        try:
            while True:
                snap = _snapshot(reader)
                key = json.dumps(
                    {
                        "readers": snap["readers"],
                        "activeReader": snap["activeReader"],
                        "cardPresent": snap["cardPresent"],
                        "uid": snap["tag"]["uid"] if snap["tag"] else None,
                        "raw": snap["tag"]["rawUserHex"] if snap["tag"] else None,
                        "warning": snap.get("warning"),
                    },
                    sort_keys=True,
                )
                now = time.monotonic()
                if key != last_key:
                    payload = f"event: state\ndata: {json.dumps(snap)}\n\n".encode("utf-8")
                    self.wfile.write(payload)
                    self.wfile.flush()
                    last_key = key
                    last_heartbeat = now
                elif now - last_heartbeat >= 15.0:
                    self.wfile.write(b": keepalive\n\n")
                    self.wfile.flush()
                    last_heartbeat = now
                time.sleep(0.35)
        except (BrokenPipeError, ConnectionResetError, OSError):
            return

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        try:
            body = self._read_json_body()
        except ValueError as err:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(err)})
            return

        reader = body.get("reader") if isinstance(body.get("reader"), str) else None

        if parsed.path == "/write":
            channel = body.get("channel")
            text = body.get("text")
            lang = body.get("lang") if isinstance(body.get("lang"), str) else "en"
            allow_reserved = bool(body.get("allowReserved", False))

            with _hardware_lock:
                try:
                    result = write_tag(
                        channel=str(channel) if channel is not None else None,
                        text=str(text) if text is not None else None,
                        lang=lang,
                        allow_reserved=allow_reserved,
                        reader_name=reader,
                    )
                    self._send_json(HTTPStatus.OK, result)
                except ValueError as err:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(err), "code": "invalid_input"})
                except NoReaderError as err:
                    self._send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(err), "code": "no_reader"})
                except NoCardError as err:
                    self._send_json(HTTPStatus.NOT_FOUND, {"error": str(err), "code": "no_card"})
                except PcscError as err:
                    self._send_json(HTTPStatus.CONFLICT, {"error": str(err), "code": "write_failed"})
            return

        if parsed.path == "/erase":
            with _hardware_lock:
                try:
                    result = erase_tag(reader_name=reader)
                    self._send_json(HTTPStatus.OK, result)
                except NoReaderError as err:
                    self._send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(err), "code": "no_reader"})
                except NoCardError as err:
                    self._send_json(HTTPStatus.NOT_FOUND, {"error": str(err), "code": "no_card"})
                except PcscError as err:
                    self._send_json(HTTPStatus.CONFLICT, {"error": str(err), "code": "erase_failed"})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found."})


def main() -> None:
    port = DEFAULT_PORT
    if len(sys.argv) > 1 and sys.argv[1].isdigit():
        port = int(sys.argv[1])

    server = ThreadingHTTPServer(("127.0.0.1", port), NfcBridgeHandler)
    print(f"Recall NFC Bridge v{BRIDGE_VERSION} listening on http://127.0.0.1:{port}", flush=True)
    readers = list_readers()
    if readers:
        print(f"Detected PC/SC reader(s): {', '.join(readers)}", flush=True)
    else:
        print("Waiting for a USB PC/SC NFC reader (e.g. ACR122U / ACR1252U)...", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Recall NFC Bridge.", flush=True)
        server.server_close()


if __name__ == "__main__":
    main()
