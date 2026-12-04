#!/usr/bin/env python3
"""
Quick terminal CLI for reading, writing, and erasing Recall NFC tags on macOS.

Examples:
  python3 tools/nfc-bridge/cli.py readers
  python3 tools/nfc-bridge/cli.py read
  python3 tools/nfc-bridge/cli.py write 07
  python3 tools/nfc-bridge/cli.py write 98 --allow-reserved
  python3 tools/nfc-bridge/cli.py erase
"""

from __future__ import annotations

import argparse
import json
import sys

from pcsc_nfc import PcscError, erase_tag, list_readers, read_tag, write_tag


def main() -> int:
    parser = argparse.ArgumentParser(description="Recall NFC tag reader/writer (macOS PC/SC)")
    parser.add_argument("--reader", help="Specific PC/SC reader name", default=None)
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("readers", help="List connected USB PC/SC NFC readers")
    sub.add_parser("read", help="Read and decode the NFC tag currently on the reader")

    p_write = sub.add_parser("write", help="Write/rewrite a 2-digit Recall channel number (NDEF Text)")
    p_write.add_argument("channel", help="2-digit channel number, e.g. 07")
    p_write.add_argument(
        "--allow-reserved",
        action="store_true",
        help="Allow system navigation channels (00 Overview, 10 Social, 98 Home)",
    )

    p_text = sub.add_parser("write-text", help="Write custom UTF-8 NDEF Text to a tag")
    p_text.add_argument("text", help="Text payload to write")

    sub.add_parser("erase", help="Erase the NDEF area on the tag")

    args = parser.parse_args()

    try:
        if args.cmd == "readers":
            print(json.dumps({"readers": list_readers()}, indent=2))
            return 0
        if args.cmd == "read":
            print(json.dumps(read_tag(args.reader), indent=2))
            return 0
        if args.cmd == "write":
            res = write_tag(
                channel=args.channel,
                allow_reserved=args.allow_reserved,
                reader_name=args.reader,
            )
            print(json.dumps(res, indent=2))
            return 0
        if args.cmd == "write-text":
            res = write_tag(text=args.text, reader_name=args.reader)
            print(json.dumps(res, indent=2))
            return 0
        if args.cmd == "erase":
            print(json.dumps(erase_tag(args.reader), indent=2))
            return 0
    except (PcscError, ValueError) as err:
        print(f"Error: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
