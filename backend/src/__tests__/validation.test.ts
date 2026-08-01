import { describe, expect, it } from "vitest";
import { RESERVED_CHANNEL_NUMBERS } from "../lib/channelNumbers.js";
import { AUTHOR_COLUMNS, AUTHOR_ADMIN_COLUMNS } from "../services/dto.js";
import { verifyFile } from "../services/media.js";

describe("reserved channel numbers", () => {
  it("reserves the display's own pages", () => {
    for (const n of [0, 10, 11, 98, 99]) {
      expect(RESERVED_CHANNEL_NUMBERS.has(n)).toBe(true);
    }
  });

  it("leaves ordinary channel numbers available", () => {
    for (const n of [1, 5, 42, 97]) {
      expect(RESERVED_CHANNEL_NUMBERS.has(n)).toBe(false);
    }
  });
});

describe("response columns", () => {
  it("never selects the private storage path or a wildcard", () => {
    for (const columns of [AUTHOR_COLUMNS, AUTHOR_ADMIN_COLUMNS]) {
      expect(columns).not.toContain("*");
      expect(columns).not.toContain("verification_code");
    }
  });

  it("keeps contact details out of the public column list", () => {
    expect(AUTHOR_COLUMNS).not.toContain("email");
    expect(AUTHOR_COLUMNS).not.toContain("contact_number");
    expect(AUTHOR_ADMIN_COLUMNS).toContain("email");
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
