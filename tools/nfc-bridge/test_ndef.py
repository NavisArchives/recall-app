"""Unit tests for Recall's NDEF / Type 2 NFC codec."""

import unittest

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


class TestNdefCodec(unittest.TestCase):
    def test_channel_round_trip(self) -> None:
        ndef = encode_ndef_text("07", lang="en")
        tlv = wrap_type2_tlv(ndef)
        self.assertEqual(len(tlv) % 4, 0)

        extracted = extract_ndef_from_tlv(tlv)
        self.assertEqual(extracted, ndef)

        records = parse_ndef_message(extracted or b"")
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0].kind, "text")
        self.assertEqual(records[0].lang, "en")
        self.assertEqual(records[0].value, "07")

        recall = extract_recall_channel(records)
        self.assertEqual(
            recall,
            {"channel": "07", "number": 7, "reserved": False, "reservedLabel": None},
        )

    def test_reserved_channel_validation(self) -> None:
        self.assertEqual(validate_recall_channel("7"), "07")
        with self.assertRaises(ValueError):
            validate_recall_channel("98")
        self.assertEqual(validate_recall_channel("98", allow_reserved=True), "98")
        # Channel 99 (Admin) is always refused, even with allow_reserved=True
        with self.assertRaises(ValueError):
            validate_recall_channel("99", allow_reserved=True)

    def test_empty_tlv_clears_records(self) -> None:
        empty = empty_type2_tlv()
        self.assertEqual(len(empty), 4)
        extracted = extract_ndef_from_tlv(empty)
        self.assertEqual(extracted, b"")
        self.assertEqual(parse_ndef_message(extracted or b""), [])

    def test_slice_pages(self) -> None:
        tlv = wrap_type2_tlv(encode_ndef_text("12"))
        pages = slice_pages(tlv, start_page=4)
        self.assertEqual(pages[0][0], 4)
        self.assertTrue(all(len(block) == 4 for _, block in pages))

    def test_describe_ntag_chips(self) -> None:
        self.assertEqual(describe_type2_chip(bytes([0xE1, 0x10, 0x12, 0x00]))["chip"], "NTAG213")
        self.assertEqual(describe_type2_chip(bytes([0xE1, 0x10, 0x3E, 0x00]))["chip"], "NTAG215")
        self.assertEqual(describe_type2_chip(bytes([0xE1, 0x10, 0x6D, 0x0F]))["readOnly"], True)


if __name__ == "__main__":
    unittest.main()
