"""
Pure-Python NDEF + NFC Forum Type 2 (NTAG213 / 215 / 216 / Ultralight) codec
and Recall channel payload helpers.

Zero external dependencies so it runs out of the box with macOS Python 3.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, asdict
from typing import Any

# Recall's reserved kiosk channel numbers (mirrors backend/src/lib/channelNumbers.ts)
RESERVED_CHANNELS: dict[str, str] = {
    "00": "Overview",
    "10": "Social",
    "98": "Home",
    "99": "Admin (unreachable by scan)",
}

# Standard NFC Forum URI identifier code table (RFC / RTD-URI)
URI_PREFIXES: tuple[str, ...] = (
    "",
    "http://www.",
    "https://www.",
    "http://",
    "https://",
    "tel:",
    "mailto:",
    "ftp://anonymous:anonymous@",
    "ftp://ftp.",
    "ftps://",
    "sftp://",
    "smb://",
    "nfs://",
    "ftp://",
    "dav://",
    "news:",
    "telnet://",
    "imap:",
    "rtsp://",
    "urn:",
    "pop:",
    "sip:",
    "sips:",
    "tftp:",
    "btspp://",
    "btl2cap://",
    "btgoep://",
    "tcpobex://",
    "irdaobex://",
    "file://",
    "urn:epc:id:",
    "urn:epc:tag:",
    "urn:epc:pat:",
    "urn:epc:raw:",
    "urn:epc:",
    "urn:nfc:",
)

TWO_DIGIT_RE = re.compile(r"^\d{2}$")


@dataclass
class NdefRecord:
    kind: str  # "text" | "uri" | "raw"
    tnf: int
    record_type: str
    value: str
    lang: str | None = None
    raw_hex: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def normalize_channel(raw: str | int) -> str:
    """Normalize '7' or '07' into a 2-digit channel string, or raise ValueError."""
    text = str(raw).strip()
    if re.fullmatch(r"\d{1,2}", text):
        return text.zfill(2)
    raise ValueError("Channel must be a 2-digit number between 00 and 99.")


def validate_recall_channel(channel: str, *, allow_reserved: bool = False) -> str:
    """Validate a Recall channel number for NFC writing."""
    ch = normalize_channel(channel)
    if ch == "99":
        raise ValueError("Channel 99 (Admin) is intentionally unreachable by NFC scan.")
    if ch in RESERVED_CHANNELS and not allow_reserved:
        raise ValueError(
            f"Channel {ch} is reserved for {RESERVED_CHANNELS[ch]}. "
            "Enable system cards if you intentionally want to write a navigation card."
        )
    return ch


def encode_ndef_text(text: str, lang: str = "en") -> bytes:
    """Build a single-record NFC Forum Well-Known Text NDEF message."""
    lang_bytes = lang.encode("ascii", errors="strict")
    if not (1 <= len(lang_bytes) <= 63):
        raise ValueError("Language code must be 1..63 ASCII bytes.")
    text_bytes = text.encode("utf-8")
    payload = bytes([len(lang_bytes) & 0x3F]) + lang_bytes + text_bytes
    type_bytes = b"T"

    # MB=1 (0x80) | ME=1 (0x40) | CF=0 | SR=(len<256) | IL=0 | TNF=1 (Well-Known)
    if len(payload) < 256:
        header = 0xD1  # MB|ME|SR|TNF=1
        return bytes([header, len(type_bytes), len(payload)]) + type_bytes + payload
    header = 0xC1  # MB|ME|TNF=1 (32-bit payload length)
    return (
        bytes([header, len(type_bytes)])
        + len(payload).to_bytes(4, "big")
        + type_bytes
        + payload
    )


def wrap_type2_tlv(ndef_message: bytes) -> bytes:
    """Wrap an NDEF message in NFC Forum Type 2 TLV (0x03 <len> <ndef> 0xFE) padded to 4-byte pages."""
    length = len(ndef_message)
    if length < 0xFF:
        tlv = bytes([0x03, length]) + ndef_message + bytes([0xFE])
    elif length <= 0xFFFF:
        tlv = bytes([0x03, 0xFF, (length >> 8) & 0xFF, length & 0xFF]) + ndef_message + bytes([0xFE])
    else:
        raise ValueError("NDEF payload is too large for a Type 2 NFC tag.")

    rem = len(tlv) % 4
    if rem:
        tlv += bytes(4 - rem)
    return tlv


def empty_type2_tlv() -> bytes:
    """An empty NDEF TLV (1 page = 4 bytes) that clears the tag's NDEF content."""
    return bytes([0x03, 0x00, 0xFE, 0x00])


def slice_pages(data: bytes, start_page: int = 4) -> list[tuple[int, bytes]]:
    """Split 4-byte-aligned data into (page_number, 4-byte block) tuples."""
    if len(data) % 4 != 0:
        data = data + bytes(4 - (len(data) % 4))
    return [(start_page + i // 4, data[i : i + 4]) for i in range(0, len(data), 4)]


def extract_ndef_from_tlv(user_memory: bytes) -> bytes | None:
    """Extract the first NDEF Message TLV (0x03) payload from Type 2 user memory."""
    i = 0
    n = len(user_memory)
    while i < n:
        tag = user_memory[i]
        if tag == 0x00:  # NULL TLV
            i += 1
            continue
        if tag == 0xFE:  # Terminator TLV
            return None
        if i + 1 >= n:
            return None
        length = user_memory[i + 1]
        if length == 0xFF:
            if i + 3 >= n:
                return None
            length = (user_memory[i + 2] << 8) | user_memory[i + 3]
            val_start = i + 4
        else:
            val_start = i + 2
        val_end = val_start + length
        if val_end > n:
            return None
        if tag == 0x03:
            return user_memory[val_start:val_end]
        i = val_end
    return None


def parse_ndef_message(ndef: bytes) -> list[NdefRecord]:
    """Parse an NDEF message byte stream into structured records."""
    records: list[NdefRecord] = []
    i = 0
    n = len(ndef)
    while i < n:
        flags = ndef[i]
        i += 1
        tnf = flags & 0x07
        sr = bool(flags & 0x10)
        il = bool(flags & 0x08)
        me = bool(flags & 0x40)

        if i >= n:
            break
        type_len = ndef[i]
        i += 1

        if sr:
            if i >= n:
                break
            payload_len = ndef[i]
            i += 1
        else:
            if i + 4 > n:
                break
            payload_len = int.from_bytes(ndef[i : i + 4], "big")
            i += 4

        id_len = 0
        if il:
            if i >= n:
                break
            id_len = ndef[i]
            i += 1

        if i + type_len + id_len + payload_len > n:
            break

        rec_type = ndef[i : i + type_len]
        i += type_len
        i += id_len  # skip optional ID
        payload = ndef[i : i + payload_len]
        i += payload_len

        type_str = rec_type.decode("ascii", errors="replace")
        if tnf == 0x01 and rec_type == b"T" and len(payload) >= 1:
            status = payload[0]
            is_utf16 = bool(status & 0x80)
            lang_len = status & 0x3F
            lang = payload[1 : 1 + lang_len].decode("ascii", errors="replace")
            raw_text = payload[1 + lang_len :]
            text = raw_text.decode("utf-16" if is_utf16 else "utf-8", errors="replace")
            records.append(
                NdefRecord(
                    kind="text",
                    tnf=tnf,
                    record_type="T",
                    value=text,
                    lang=lang,
                    raw_hex=payload.hex(),
                )
            )
        elif tnf == 0x01 and rec_type == b"U" and len(payload) >= 1:
            prefix_idx = payload[0]
            prefix = URI_PREFIXES[prefix_idx] if prefix_idx < len(URI_PREFIXES) else ""
            uri = prefix + payload[1:].decode("utf-8", errors="replace")
            records.append(
                NdefRecord(
                    kind="uri",
                    tnf=tnf,
                    record_type="U",
                    value=uri,
                    raw_hex=payload.hex(),
                )
            )
        else:
            records.append(
                NdefRecord(
                    kind="raw",
                    tnf=tnf,
                    record_type=type_str or f"tnf:{tnf}",
                    value=payload.decode("utf-8", errors="replace"),
                    raw_hex=payload.hex(),
                )
            )

        if me:
            break
    return records


def extract_recall_channel(records: list[NdefRecord]) -> dict[str, Any] | None:
    """Return Recall channel metadata if the tag carries a 2-digit channel number."""
    for rec in records:
        if rec.kind == "text":
            trimmed = rec.value.strip()
            if TWO_DIGIT_RE.fullmatch(trimmed):
                reserved_label = RESERVED_CHANNELS.get(trimmed)
                return {
                    "channel": trimmed,
                    "number": int(trimmed, 10),
                    "reserved": reserved_label is not None,
                    "reservedLabel": reserved_label,
                }
    return None


def describe_type2_chip(cc: bytes) -> dict[str, Any]:
    """Inspect NFC Forum Type 2 Capability Container (page 3, 4 bytes)."""
    if len(cc) < 4 or cc[0] != 0xE1:
        return {
            "chip": "Unknown / Unformatted Type 2",
            "capacityBytes": 144,
            "lastUserPage": 39,
            "formatted": False,
            "readOnly": False,
        }
    size_bytes = cc[2] * 8
    read_only = (cc[3] & 0x0F) != 0x00
    if cc[2] == 0x12:
        chip = "NTAG213"
        last_page = 39
    elif cc[2] == 0x3E:
        chip = "NTAG215"
        last_page = 129
    elif cc[2] == 0x6D:
        chip = "NTAG216"
        last_page = 225
    elif cc[2] == 0x06:
        chip = "MIFARE Ultralight"
        last_page = 15
    else:
        chip = f"NFC Type 2 ({size_bytes} B)"
        last_page = max(15, min(225, 4 + (size_bytes // 4) - 1))

    return {
        "chip": chip,
        "capacityBytes": size_bytes,
        "lastUserPage": last_page,
        "formatted": True,
        "readOnly": read_only,
    }
