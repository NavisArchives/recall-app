import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { recorder } from "./support/supabaseRecorder.js";

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => recorder.client,
}));

const { createApp } = await import("../app.js");
const app = createApp();

/**
 * M108 — the remote chooser's tiles say who a face is.
 *
 * Frame 2a puts "name · relationship · role" on every tile, so the route
 * gains `relationship` — a fact about the family, like the role, not a
 * contact detail. The recorder answers with the whole fixture row whatever
 * the select said, which makes these tests the leak detector too: the row
 * offers an email and a phone number, and the response must not.
 */

const ARCHIVE_A = "aaaaaaaa-0000-0000-0000-00000000000a";
const FAMILY_A = "aaaaaaaa-0000-0000-0000-0000000000fa";
const ADMIN_A = "aaaaaaaa-0000-0000-0000-0000000000ad";

beforeEach(() => {
  recorder.reset({
    family_sessions: [
      {
        id: "sess-1",
        family_id: FAMILY_A,
        archive_id: ARCHIVE_A,
        person_id: null,
        role: null,
        session_version: 1,
        expires_at: new Date(Date.now() + 3_600_000).toISOString(),
        revoked_at: null,
      },
    ],
    families: [{ id: FAMILY_A, archive_id: ARCHIVE_A, session_version: 1, status: "active" }],
    archives: [{ id: ARCHIVE_A }],
    people: [
      {
        id: ADMIN_A,
        name: "Claire Fournier",
        relationship: "Daughter",
        role: "admin",
        status: "active",
        archived_at: null,
        archive_id: ARCHIVE_A,
        pin_hash: "some-hash",
        locked_until: null,
        profile_picture_path: "profiles/claire.jpg",
        email: "claire@example.invalid",
        contact_number: "+3222222222",
      },
    ],
  });
});

describe("the family chooser's tiles", () => {
  /*
   * The spec's own words for this screen: "a password alone gets you this
   * list and no further, so it says as little as a front door does — a
   * first name and a face." The face was the half never delivered: the
   * route reported `has_photo` — that a photograph exists — and then kept
   * it, so every tile drew initials for people who had uploaded a picture
   * of themselves. The URL is the stable backend one, never the storage
   * path.
   */
  it("carry the face people actually uploaded", async () => {
    const res = await request(app)
      .get("/api/family/profiles")
      .set("Cookie", ["recall_family=any-opaque-token"]);

    expect(res.status).toBe(200);
    expect(res.body.profiles[0].photo_url).toBe(
      `http://localhost:4000/api/media/person/${ADMIN_A}/photo`
    );
    // The private storage path never leaves the server.
    expect(JSON.stringify(res.body)).not.toContain("profiles/claire.jpg");
  });

  it("says null rather than a broken image when there is no photograph", async () => {
    recorder.responses.people = [
      {
        id: ADMIN_A,
        name: "Claire Fournier",
        relationship: "Daughter",
        role: "admin",
        status: "active",
        archived_at: null,
        archive_id: ARCHIVE_A,
        pin_hash: "some-hash",
        locked_until: null,
        profile_picture_path: null,
      },
    ];

    const res = await request(app)
      .get("/api/family/profiles")
      .set("Cookie", ["recall_family=any-opaque-token"]);

    expect(res.body.profiles[0].photo_url).toBe(null);
  });

  it("carry the relationship, and never a contact detail", async () => {
    const res = await request(app)
      .get("/api/family/profiles")
      .set("Cookie", ["recall_family=any-opaque-token"]);

    expect(res.status).toBe(200);
    expect(res.body.profiles[0]).toMatchObject({
      name: "Claire Fournier",
      relationship: "Daughter",
      role: "admin",
    });

    const text = JSON.stringify(res.body);
    expect(text).not.toContain("example.invalid");
    expect(text).not.toContain("+32");
    expect(text).not.toContain("hash");
  });
});
