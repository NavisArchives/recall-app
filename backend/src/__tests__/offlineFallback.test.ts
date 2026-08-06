import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { recorder } from "./support/supabaseRecorder.js";

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => recorder.client,
}));

const { createApp } = await import("../app.js");
const { rememberMedia, forgetMedia } = await import("../services/mediaIndex.js");

const app = createApp();

/**
 * What the display may fall back to when Supabase cannot be reached.
 *
 * The online path checks the archive in the database. The offline path cannot
 * — that is the whole point of it — so the archive has to be recorded in the
 * index at the time the file was first served. Without it a family's
 * photograph can be fetched by any device that knows its id, and only during
 * an outage, when nobody is watching.
 */

const SECRET = "test-session-secret-that-is-long-enough-32";

const ARCHIVE_A = "aaaaaaaa-0000-0000-0000-00000000000a";
const ARCHIVE_B = "bbbbbbbb-0000-0000-0000-00000000000b";
// A distinct id per case, so the index needs no resetting between them.
const MEDIA_OF_B = "bbbbbbbb-1111-1111-1111-111111111111";
const MEDIA_OF_A = "aaaaaaaa-1111-1111-1111-111111111111";
const MEDIA_DELETED = "aaaaaaaa-2222-2222-2222-222222222222";

function deviceOf(archiveId: string) {
  const token = jwt.sign(
    { installationId: "11111111-1111-1111-1111-111111111111", archiveId },
    SECRET,
    { expiresIn: 3600 }
  );
  return `recall_device=${token}`;
}

describe("the offline fallback keeps families apart", () => {
  beforeEach(() => {
    recorder.reset({});
  });

  it("refuses another archive's media during an outage", async () => {
    await rememberMedia(MEDIA_OF_B, "channel-media", "b/secret.jpg", ARCHIVE_B);
    recorder.failure = { message: "connection refused" };

    const res = await request(app)
      .get(`/api/media/${MEDIA_OF_B}/file`)
      .set("Cookie", deviceOf(ARCHIVE_A));

    expect(res.status).toBe(404);
  });

  it("still serves the device's own media during an outage", async () => {
    await rememberMedia(MEDIA_OF_A, "channel-media", "a/holiday.jpg", ARCHIVE_A);
    recorder.failure = { message: "connection refused" };

    const res = await request(app)
      .get(`/api/media/${MEDIA_OF_A}/file`)
      .set("Cookie", deviceOf(ARCHIVE_A));

    // The bytes are not on this disk, so 503 — but the id resolved, which is
    // what the fallback is for. A 404 here would mean offline mode is broken.
    expect(res.status).toBe(503);
  });

  it("never serves a file that has been deleted", async () => {
    await rememberMedia(MEDIA_DELETED, "channel-media", "a/gone.jpg", ARCHIVE_A);
    await forgetMedia(MEDIA_DELETED);
    recorder.failure = { message: "connection refused" };

    const res = await request(app)
      .get(`/api/media/${MEDIA_DELETED}/file`)
      .set("Cookie", deviceOf(ARCHIVE_A));

    expect(res.status).toBe(404);
  });
});
