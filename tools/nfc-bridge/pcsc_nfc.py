"""
macOS PC/SC NFC reader & writer built directly on /System/Library/Frameworks/PCSC.framework.

Supports standard CCID USB NFC reader/writers (ACS ACR122U, ACR1252U, Identiv uTrust, etc.)
with zero external pip or native npm dependencies.
"""

from __future__ import annotations

import ctypes
from dataclasses import dataclass, asdict
from typing import Any

from ndef_codec import (
    describe_type2_chip,
    empty_type2_tlv,
    encode_ndef_text,
    extract_ndef_from_tlv,
    extract_recall_channel,
    parse_ndef_message,
    slice_pages,
    validate_recall_channel,
    wrap_type2_tlv,
)

# PC/SC constants (macOS PCSC.framework)
SCARD_SCOPE_SYSTEM = 2
SCARD_SHARE_SHARED = 2
SCARD_PROTOCOL_T0 = 0x0001
SCARD_PROTOCOL_T1 = 0x0002
SCARD_PROTOCOL_ANY = SCARD_PROTOCOL_T0 | SCARD_PROTOCOL_T1
SCARD_LEAVE_CARD = 0

SCARD_S_SUCCESS = 0x00000000
SCARD_E_NO_READERS_AVAILABLE = 0x8010002E
SCARD_E_NO_SMARTCARD = 0x8010000C
SCARD_W_REMOVED_CARD = 0x80100069
SCARD_W_UNRESPONSIVE_CARD = 0x80100066


class SCARD_IO_REQUEST(ctypes.Structure):
    _fields_ = [
        ("dwProtocol", ctypes.c_uint32),
        ("cbPciLength", ctypes.c_uint32),
    ]


class PcscError(RuntimeError):
    def __init__(self, message: str, code: int | None = None):
        super().__init__(message)
        self.code = code


class NoCardError(PcscError):
    pass


class NoReaderError(PcscError):
    pass


class _PcscLib:
    """Thin ctypes wrapper around macOS PCSC.framework."""

    def __init__(self) -> None:
        self.lib = ctypes.CDLL("/System/Library/Frameworks/PCSC.framework/PCSC")
        self.pio_t0 = SCARD_IO_REQUEST(SCARD_PROTOCOL_T0, ctypes.sizeof(SCARD_IO_REQUEST))
        self.pio_t1 = SCARD_IO_REQUEST(SCARD_PROTOCOL_T1, ctypes.sizeof(SCARD_IO_REQUEST))

        self.lib.SCardEstablishContext.argtypes = [
            ctypes.c_uint32,
            ctypes.c_void_p,
            ctypes.c_void_p,
            ctypes.POINTER(ctypes.c_uint32),
        ]
        self.lib.SCardEstablishContext.restype = ctypes.c_uint32

        self.lib.SCardReleaseContext.argtypes = [ctypes.c_uint32]
        self.lib.SCardReleaseContext.restype = ctypes.c_uint32

        self.lib.SCardListReaders.argtypes = [
            ctypes.c_uint32,
            ctypes.c_char_p,
            ctypes.c_char_p,
            ctypes.POINTER(ctypes.c_uint32),
        ]
        self.lib.SCardListReaders.restype = ctypes.c_uint32

        self.lib.SCardConnect.argtypes = [
            ctypes.c_uint32,
            ctypes.c_char_p,
            ctypes.c_uint32,
            ctypes.c_uint32,
            ctypes.POINTER(ctypes.c_uint32),
            ctypes.POINTER(ctypes.c_uint32),
        ]
        self.lib.SCardConnect.restype = ctypes.c_uint32

        self.lib.SCardDisconnect.argtypes = [ctypes.c_uint32, ctypes.c_uint32]
        self.lib.SCardDisconnect.restype = ctypes.c_uint32

        self.lib.SCardTransmit.argtypes = [
            ctypes.c_uint32,
            ctypes.POINTER(SCARD_IO_REQUEST),
            ctypes.c_void_p,
            ctypes.c_uint32,
            ctypes.POINTER(SCARD_IO_REQUEST),
            ctypes.c_void_p,
            ctypes.POINTER(ctypes.c_uint32),
        ]
        self.lib.SCardTransmit.restype = ctypes.c_uint32

        self.lib.SCardStatus.argtypes = [
            ctypes.c_uint32,
            ctypes.c_char_p,
            ctypes.POINTER(ctypes.c_uint32),
            ctypes.POINTER(ctypes.c_uint32),
            ctypes.POINTER(ctypes.c_uint32),
            ctypes.c_void_p,
            ctypes.POINTER(ctypes.c_uint32),
        ]
        self.lib.SCardStatus.restype = ctypes.c_uint32


_pcsc_singleton: _PcscLib | None = None


def _get_pcsc() -> _PcscLib:
    global _pcsc_singleton
    if _pcsc_singleton is None:
        _pcsc_singleton = _PcscLib()
    return _pcsc_singleton


def _format_uid(raw: bytes) -> str:
    return ":".join(f"{b:02X}" for b in raw)


class _CardSession:
    """Context manager for a single PC/SC card transaction."""

    def __init__(self, reader_name: str | None = None) -> None:
        self.pcsc = _get_pcsc()
        self.requested_reader = reader_name
        self.ctx = ctypes.c_uint32(0)
        self.card = ctypes.c_uint32(0)
        self.protocol = ctypes.c_uint32(0)
        self.reader_name = ""

    def __enter__(self) -> "_CardSession":
        rv = self.pcsc.lib.SCardEstablishContext(
            SCARD_SCOPE_SYSTEM, None, None, ctypes.byref(self.ctx)
        )
        if rv != SCARD_S_SUCCESS:
            raise PcscError(f"Could not open macOS PC/SC service (0x{rv:08X}).", rv)

        readers = list_readers()
        if not readers:
            self._close()
            raise NoReaderError("No USB PC/SC NFC reader detected. Plug in your reader (e.g. ACR122U / ACR1252U).")

        if self.requested_reader:
            if self.requested_reader not in readers:
                self._close()
                raise NoReaderError(f"Reader '{self.requested_reader}' is not connected.")
            self.reader_name = self.requested_reader
        else:
            self.reader_name = readers[0]

        rv = self.pcsc.lib.SCardConnect(
            self.ctx,
            self.reader_name.encode("utf-8"),
            SCARD_SHARE_SHARED,
            SCARD_PROTOCOL_ANY,
            ctypes.byref(self.card),
            ctypes.byref(self.protocol),
        )
        if rv in (SCARD_E_NO_SMARTCARD, SCARD_W_REMOVED_CARD):
            self._close()
            raise NoCardError("No NFC tag detected on the reader. Place a tag flat on the pad.", rv)
        if rv == SCARD_W_UNRESPONSIVE_CARD:
            self._close()
            raise PcscError("The tag did not respond. Lift it and place it centered on the reader.", rv)
        if rv != SCARD_S_SUCCESS:
            self._close()
            raise PcscError(f"Could not connect to tag (0x{rv:08X}).", rv)
        return self

    def __exit__(self, *_exc: object) -> None:
        self._close()

    def _close(self) -> None:
        if self.card.value:
            self.pcsc.lib.SCardDisconnect(self.card, SCARD_LEAVE_CARD)
            self.card = ctypes.c_uint32(0)
        if self.ctx.value:
            self.pcsc.lib.SCardReleaseContext(self.ctx)
            self.ctx = ctypes.c_uint32(0)

    def get_atr(self) -> bytes:
        name_buf = ctypes.create_string_buffer(256)
        name_len = ctypes.c_uint32(256)
        state = ctypes.c_uint32(0)
        proto = ctypes.c_uint32(0)
        atr_buf = (ctypes.c_ubyte * 64)()
        atr_len = ctypes.c_uint32(64)
        rv = self.pcsc.lib.SCardStatus(
            self.card,
            name_buf,
            ctypes.byref(name_len),
            ctypes.byref(state),
            ctypes.byref(proto),
            atr_buf,
            ctypes.byref(atr_len),
        )
        if rv != SCARD_S_SUCCESS:
            return b""
        return bytes(atr_buf[: atr_len.value])

    def transmit(self, apdu: bytes) -> tuple[bytes, int, int]:
        send_buf = (ctypes.c_ubyte * len(apdu))(*apdu)
        recv_buf = (ctypes.c_ubyte * 260)()
        recv_len = ctypes.c_uint32(260)
        pio = self.pcsc.pio_t1 if self.protocol.value == SCARD_PROTOCOL_T1 else self.pcsc.pio_t0
        rv = self.pcsc.lib.SCardTransmit(
            self.card,
            ctypes.byref(pio),
            send_buf,
            len(apdu),
            None,
            recv_buf,
            ctypes.byref(recv_len),
        )
        if rv in (SCARD_E_NO_SMARTCARD, SCARD_W_REMOVED_CARD):
            raise NoCardError("Tag was removed during operation.", rv)
        if rv != SCARD_S_SUCCESS:
            raise PcscError(f"APDU transmit failed (0x{rv:08X}).", rv)
        raw = bytes(recv_buf[: recv_len.value])
        if len(raw) < 2:
            raise PcscError("Incomplete APDU response from reader.")
        return raw[:-2], raw[-2], raw[-1]

    def read_uid(self) -> bytes:
        data, sw1, sw2 = self.transmit(bytes([0xFF, 0xCA, 0x00, 0x00, 0x00]))
        if (sw1, sw2) != (0x90, 0x00):
            raise PcscError(f"Could not read tag UID (SW={sw1:02X}{sw2:02X}).")
        return data

    def read_pages(self, start_page: int, count_bytes: int = 16) -> bytes:
        """Read 4..16 bytes starting at `start_page` via PC/SC READ BINARY."""
        data, sw1, sw2 = self.transmit(bytes([0xFF, 0xB0, 0x00, start_page & 0xFF, count_bytes & 0xFF]))
        if (sw1, sw2) != (0x90, 0x00):
            raise PcscError(f"Could not read page {start_page} (SW={sw1:02X}{sw2:02X}).")
        return data

    def write_page(self, page: int, four_bytes: bytes) -> None:
        """Write a single 4-byte page via PC/SC UPDATE BINARY."""
        if len(four_bytes) != 4:
            raise ValueError("Type 2 write requires exactly 4 bytes per page.")
        _, sw1, sw2 = self.transmit(bytes([0xFF, 0xD6, 0x00, page & 0xFF, 0x04]) + four_bytes)
        if (sw1, sw2) != (0x90, 0x00):
            raise PcscError(
                f"Write refused at page {page} (SW={sw1:02X}{sw2:02X}). "
                "The tag may be read-only locked or moved off the reader."
            )


def list_readers() -> list[str]:
    """Return all currently attached PC/SC smartcard/NFC reader names."""
    pcsc = _get_pcsc()
    ctx = ctypes.c_uint32(0)
    rv = pcsc.lib.SCardEstablishContext(SCARD_SCOPE_SYSTEM, None, None, ctypes.byref(ctx))
    if rv != SCARD_S_SUCCESS:
        return []
    try:
        msz_len = ctypes.c_uint32(0)
        rv = pcsc.lib.SCardListReaders(ctx, None, None, ctypes.byref(msz_len))
        if rv == SCARD_E_NO_READERS_AVAILABLE or rv != SCARD_S_SUCCESS or msz_len.value <= 1:
            return []
        buf = ctypes.create_string_buffer(msz_len.value)
        rv = pcsc.lib.SCardListReaders(ctx, None, buf, ctypes.byref(msz_len))
        if rv != SCARD_S_SUCCESS:
            return []
        raw = buf.raw[: msz_len.value].decode("utf-8", errors="replace")
        return [name for name in raw.split("\x00") if name]
    finally:
        pcsc.lib.SCardReleaseContext(ctx)


def _read_user_memory(session: _CardSession, last_user_page: int, max_pages: int = 36) -> bytes:
    """Read Type 2 user memory starting at page 4 until TLV terminator 0xFE or max_pages."""
    out = bytearray()
    page = 4
    limit_page = min(last_user_page, 4 + max_pages - 1)
    while page <= limit_page:
        # Read 16 bytes (4 pages) at a time when possible, otherwise 4 bytes
        remaining_pages = limit_page - page + 1
        chunk_bytes = 16 if remaining_pages >= 4 else 4
        try:
            chunk = session.read_pages(page, chunk_bytes)
        except PcscError:
            if chunk_bytes == 16:
                chunk = session.read_pages(page, 4)
                chunk_bytes = 4
            else:
                break
        out.extend(chunk)
        page += chunk_bytes // 4
        # Stop early once we have seen a complete TLV terminator after the NDEF header
        if 0xFE in chunk and len(out) >= 16:
            break
    return bytes(out)


def read_tag(reader_name: str | None = None) -> dict[str, Any]:
    """Read and decode the NFC tag currently placed on the reader."""
    with _CardSession(reader_name) as session:
        uid = session.read_uid()
        atr = session.get_atr()

        # Read pages 0..3 (header, lock bytes, capability container)
        header = session.read_pages(0, 16)
        lock_bytes = header[10:12] if len(header) >= 12 else b"\x00\x00"
        cc = header[12:16] if len(header) >= 16 else b""
        chip_info = describe_type2_chip(cc)

        static_locked = lock_bytes != b"\x00\x00"
        locked = bool(chip_info["readOnly"] or static_locked)

        user_mem = _read_user_memory(session, chip_info["lastUserPage"])
        ndef_bytes = extract_ndef_from_tlv(user_mem)
        records = parse_ndef_message(ndef_bytes) if ndef_bytes else []
        recall = extract_recall_channel(records)

        return {
            "present": True,
            "reader": session.reader_name,
            "uid": _format_uid(uid),
            "atr": atr.hex().upper(),
            "chip": chip_info["chip"],
            "formatted": chip_info["formatted"],
            "locked": locked,
            "capacityBytes": chip_info["capacityBytes"],
            "usedBytes": len(ndef_bytes) if ndef_bytes else 0,
            "records": [r.to_dict() for r in records],
            "recall": recall,
            "rawUserHex": user_mem[:64].hex().upper(),
        }


def write_tag(
    *,
    channel: str | None = None,
    text: str | None = None,
    lang: str = "en",
    allow_reserved: bool = False,
    reader_name: str | None = None,
) -> dict[str, Any]:
    """
    Write (or rewrite) an NDEF Text record onto the NFC tag and verify byte-for-byte read-back.
    """
    if channel is not None:
        payload_text = validate_recall_channel(channel, allow_reserved=allow_reserved)
    elif text is not None:
        payload_text = text.strip()
        if not payload_text:
            raise ValueError("Text payload cannot be empty.")
    else:
        raise ValueError("Provide either 'channel' or 'text' to write.")

    ndef_bytes = encode_ndef_text(payload_text, lang=lang)
    tlv_bytes = wrap_type2_tlv(ndef_bytes)
    pages = slice_pages(tlv_bytes, start_page=4)

    with _CardSession(reader_name) as session:
        uid_before = _format_uid(session.read_uid())
        header = session.read_pages(0, 16)
        cc = header[12:16] if len(header) >= 16 else b""
        chip_info = describe_type2_chip(cc)

        if chip_info["readOnly"]:
            raise PcscError("This tag is permanently locked (read-only) and cannot be rewritten.")

        if len(tlv_bytes) > chip_info["capacityBytes"]:
            raise ValueError(
                f"Payload ({len(tlv_bytes)} bytes) exceeds tag capacity ({chip_info['capacityBytes']} bytes)."
            )

        # If CC is blank (factory unformatted NTAG), initialize a standard Type 2 CC at page 3
        if not chip_info["formatted"] and cc == b"\x00\x00\x00\x00":
            session.write_page(3, bytes([0xE1, 0x10, 0x12, 0x00]))

        for page_num, block in pages:
            session.write_page(page_num, block)

        # Immediately read back every written page and verify exact match
        verified_bytes = bytearray()
        for page_num, expected_block in pages:
            actual_block = session.read_pages(page_num, 4)
            if actual_block != expected_block:
                raise PcscError(
                    f"Verification failed at page {page_num}: "
                    f"expected {expected_block.hex().upper()}, read {actual_block.hex().upper()}."
                )
            verified_bytes.extend(actual_block)

    # Full fresh read after write so UI gets exact decoded truth
    tag = read_tag(reader_name)
    tag["verified"] = True
    tag["writtenText"] = payload_text
    tag["uidBefore"] = uid_before
    tag["pagesWritten"] = len(pages)
    return tag


def erase_tag(reader_name: str | None = None) -> dict[str, Any]:
    """Erase the NDEF area on a Type 2 tag by writing an empty NDEF TLV and clearing stale pages."""
    with _CardSession(reader_name) as session:
        header = session.read_pages(0, 16)
        cc = header[12:16] if len(header) >= 16 else b""
        chip_info = describe_type2_chip(cc)
        if chip_info["readOnly"]:
            raise PcscError("This tag is permanently locked (read-only) and cannot be erased.")

        empty_block = empty_type2_tlv()
        session.write_page(4, empty_block)
        # Clear pages 5..7 so any short previous payload leaves no trailing bytes
        zero_block = bytes(4)
        for p in (5, 6, 7):
            if p <= chip_info["lastUserPage"]:
                session.write_page(p, zero_block)

        verify = session.read_pages(4, 4)
        if verify != empty_block:
            raise PcscError("Erase verification failed at page 4.")

    tag = read_tag(reader_name)
    tag["verified"] = True
    tag["erased"] = True
    return tag
