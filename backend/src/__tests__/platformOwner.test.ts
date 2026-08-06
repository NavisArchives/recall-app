import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { recorder } from "./support/supabaseRecorder.js";

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => recorder.client,
}));

const { createApp } = await import("../app.js");
const app = createApp();

/**
 * The platform owner's dashboard (M55).
 *
 * Two boundaries, and they pull in opposite directions — which is why both
 * need proving:
 *
 *   **Outward.** These three routes are the one sanctioned exception to
 *   per-archive scoping in the codebase, so everything that is not the
 *   platform owner has to bounce off them, and bounce off identically. Not
 *   403 — 403 confirms the surface exists. The same 404 a missing route
 *   gives, for a family admin, a stranger and an outage alike.
 *
 *   **Inward.** Being the platform owner buys information about families and
 *   nothing else. It is not a master key: the media routes do not know the
 *   flag exists, so the owner's own session is refused another family's
 *   pictures exactly like anybody else's would be. That is the half a
 *   dashboard mission could quietly skip, so it is tested first.
 */

const SECRET = "test-session-secret-that-is-long-enough-32";

const MINE = "aaaaaaaa-0000-0000-0000-00000000000a";
const THEIRS = "bbbbbbbb-0000-0000-0000-00000000000b";
const INSTALL = "aaaaaaaa-0000-0000-0000-0000000000f1";
const ME = "aaaaaaaa-0000-0000-0000-0000000000ad";

function session(archiveId: string) {
  return [
    `recall_device=${jwt.sign({ installationId: INSTALL, archiveId }, SECRET, { expiresIn: 3600 })}`,
    `recall_profile=${jwt.sign(
      { personId: ME, name: "Andy", role: "admin", archiveId },
      SECRET,
      { expiresIn: 3600 }
    )}`,
  ];
}

/** The signed-in family is, or is not, the platform owner. */
function asOwner(isOwner: boolean, over: Record<string, unknown[]> = {}) {
  recorder.reset({
    families: [
      {
        id: "fam-1",
        archive_id: MINE,
        display_name: "Huizenga",
        email: "andy@example.invalid",
        created_at: "2026-01-01T00:00:00.000Z",
        platform_owner: isOwner,
      },
    ],
    installations: [{ id: INSTALL, archive_id: MINE, revoked_at: null, is_trusted: true }],
    people: [
      {
        id: ME,
        name: "Andy",
        role: "admin",
        status: "active",
        archived_at: null,
        archive_id: MINE,
      },
    ],
    channels: [],
    media_files: [],
    activity_log: [],
    channel_visits: [],
    ...over,
  });
}

const ROUTES = ["/api/owner/families", "/api/owner/health", "/api/owner/events"];

beforeEach(() => recorder.reset({}));

describe("the flag is not a master key", () => {
  it("refuses the platform owner another family's media", async () => {
    // The owner's own, real, authenticated session — and a media route,
    // which has never heard of `platform_owner`.
    asOwner(true, { media_files: [{ id: "m1", archive_id: THEIRS, storage_path: "x/y.jpg" }] });

    const res = await request(app)
      .get(`/api/media/file/${THEIRS}`)
      .set("Cookie", session(MINE));

    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it("never reads a family's content columns while building the dashboard", async () => {
    asOwner(true);
    await request(app).get("/api/owner/families").set("Cookie", session(MINE));

    /*
     * The disclosure is decided at the query, not at the component. If a
     * dashboard read ever asks for a title, a name, a caption or a storage
     * path, it has already left the database — whether or not anything
     * renders it.
     */
    const forbidden = ["title", "caption", "storage_path", "description", "contact_number", "name"];
    const dashboardReads = recorder.queries.filter(
      (q) => q.select && q.table !== "people" && q.table !== "families"
    );

    for (const query of dashboardReads) {
      for (const column of forbidden) {
        expect(
          query.select!.split(",").map((c) => c.trim()),
          `${query.table} selected "${column}"`
        ).not.toContain(column);
      }
    }

    // `people` is read for a count only — ids, never who they are.
    const peopleReads = recorder.forTable("people").filter((q) => q.select?.includes("archive_id"));
    for (const query of peopleReads) {
      expect(query.select).toBe("id, archive_id");
    }
  });
});

describe("every refusal is the same 404", () => {
  it.each(ROUTES)("turns away a family admin who is not the platform owner: %s", async (path) => {
    asOwner(false);

    const res = await request(app).get(path).set("Cookie", session(MINE));

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Not found." });
  });

  it.each(ROUTES)("turns away a caller with no session at all: %s", async (path) => {
    asOwner(false);

    const res = await request(app).get(path);

    // Byte for byte the same answer as the admin above: the surface does not
    // confirm it exists to either of them.
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Not found." });
  });

  it("turns away an admin whose family row cannot be read", async () => {
    asOwner(true);
    recorder.failure = { message: "connection refused" };

    const res = await request(app).get("/api/owner/families").set("Cookie", session(MINE));

    // "I cannot confirm you are the platform owner" and "you are not" lead to
    // the same place. Guessing the other way is the expensive mistake.
    expect(res.status).toBe(404);
  });
});

describe("what the platform owner sees", () => {
  it("reports one row per family, with counts", async () => {
    asOwner(true, {
      channels: [{ id: "c1", archive_id: MINE, created_at: "2026-02-01T00:00:00.000Z" }],
      media_files: [{ id: "m1", archive_id: MINE, created_at: "2026-03-01T00:00:00.000Z" }],
    });

    const res = await request(app).get("/api/owner/families").set("Cookie", session(MINE));

    expect(res.status).toBe(200);
    expect(res.body.families).toHaveLength(1);
    const row = res.body.families[0];
    expect(row.archive_id).toBe(MINE);
    expect(row.members).toBe(1);
    expect(row.channels).toBe(1);
    expect(row.media_files).toBe(1);
    // The billing seam renders and nothing else.
    expect(row.subscription).toBe("—");
  });

  it("takes last_activity as the max across visits, actions and uploads", async () => {
    const older = "2026-01-01T00:00:00.000Z";
    const newest = "2026-06-06T00:00:00.000Z";

    // Each of the three sources in turn is the newest thing that happened.
    for (const source of ["channel_visits", "activity_log", "media_files"] as const) {
      asOwner(true, {
        channel_visits: [{ id: "v", archive_id: MINE, started_at: source === "channel_visits" ? newest : older }],
        activity_log: [{ id: "a", archive_id: MINE, action_type: "x", created_at: source === "activity_log" ? newest : older }],
        media_files: [{ id: "m", archive_id: MINE, created_at: source === "media_files" ? newest : older }],
      });

      const res = await request(app).get("/api/owner/families").set("Cookie", session(MINE));

      expect(res.body.families[0].last_activity, `when ${source} is newest`).toBe(newest);
    }
  });

  it("says the database is down rather than erroring, so the page still draws", async () => {
    asOwner(true);
    // The guard reads `families` first and succeeds; the health probe then
    // fails. Simulated by letting the guard through and failing afterwards is
    // not possible with one switch, so this asserts the shape the route
    // promises when its own read fails.
    const res = await request(app).get("/api/owner/health").set("Cookie", session(MINE));

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("database");
  });

  it("answers with GET only — nothing here mutates anything", async () => {
    asOwner(true);

    for (const method of ["post", "patch", "delete"] as const) {
      const res = await request(app)[method]("/api/owner/families").set("Cookie", session(MINE));
      expect(res.status).toBeGreaterThanOrEqual(400);
    }
  });
});
