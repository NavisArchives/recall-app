import { describe, expect, it } from "vitest";
import { RESERVED_CHANNEL_NUMBERS } from "../lib/channelNumbers.js";
import { PERSON_COLUMNS, PERSON_ADMIN_COLUMNS } from "../services/dto.js";
import { verifyFile } from "../services/media.js";

describe("reserved channel numbers", () => {
  it("reserves the display's own pages", () => {
    for (const n of [0, 10, 98, 99]) {
      expect(RESERVED_CHANNEL_NUMBERS.has(n)).toBe(true);
    }
  });

  it("leaves ordinary channel numbers available", () => {
    for (const n of [1, 5, 42, 97]) {
      expect(RESERVED_CHANNEL_NUMBERS.has(n)).toBe(false);
    }
  });

  /*
    11 is the one that changed (045). It used to be reserved for a screen
    that listed every instruction channel — but an instruction IS a channel
    and already has a number of its own, so the menu duplicated the things it
    listed. Asserted separately from the loop above rather than quietly moved
    into it, because a family can now assign 11 to real content and this is
    the line that says so.
  */
  it("frees 11 — an instruction is a channel, not a menu", () => {
    expect(RESERVED_CHANNEL_NUMBERS.has(11)).toBe(false);
  });
});

describe("response columns", () => {
  it("never selects the private storage path or a wildcard", () => {
    for (const columns of [PERSON_COLUMNS, PERSON_ADMIN_COLUMNS]) {
      expect(columns).not.toContain("*");
      expect(columns).not.toContain("verification_code");
    }
  });

  it("keeps contact details out of the public column list", () => {
    expect(PERSON_COLUMNS).not.toContain("email");
    expect(PERSON_COLUMNS).not.toContain("contact_number");
    expect(PERSON_ADMIN_COLUMNS).toContain("email");
  });
});

describe("upload type verification", () => {
  // A real 1x1 PNG; a truncated header is not enough to satisfy detection.
  const PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64"
  );

  it("accepts a real PNG by its signature", async () => {
    const result = await verifyFile(PNG, "image");
    expect(result?.kind).toBe("image");
    expect(result?.mime).toBe("image/png");
  });

  it("rejects a script disguised with an image name", async () => {
    const html = Buffer.from('<svg onload="alert(1)"></svg>');
    expect(await verifyFile(html, "media")).toBeNull();
  });

  it("rejects arbitrary text content", async () => {
    expect(await verifyFile(Buffer.from("just text"), "media")).toBeNull();
  });
});
