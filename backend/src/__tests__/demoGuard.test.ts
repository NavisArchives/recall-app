import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { vi } from "vitest";
import request from "supertest";
import { recorder } from "./support/supabaseRecorder.js";

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => recorder.client,
}));

const { createApp } = await import("../app.js");
const { forgetDemoFamily } = await import("../services/demo.js");
const { sendTestEmail } = await import("../services/email.js");
const app = createApp();

/**
 * The public demo family: its password is in a README, so the server — not
 * the sign-in page — decides what it may change.
 *
 * Every refusal is the same small sentence with a code the frontend turns
 * into a toast ("Disabled in the demo."), never an error page. And nothing
 * here may reach a family that is not the demo.
 */

const DEMO_EMAIL = "demo@recall.family";
const DEMO_ARCHIVE = "dddddddd-0000-0000-0000-00000000000d";
const DEMO_FAMILY = "dddddddd-0000-0000-0000-0000000000fa";
const DEMO_ADMIN = "dddddddd-0000-0000-0000-0000000000ad";
const OTHER_ARCHIVE = "bbbbbbbb-0000-0000-0000-00000000000b";
const OTHER_FAMILY = "bbbbbbbb-0000-0000-0000-0000000000fa";
const OTHER_ADMIN = "bbbbbbbb-0000-0000-0000-0000000000ad";

const DEMO_LOOKUP = "families:select:id, email, archive_id, session_version, status";
const COOKIE = ["recall_family=any-opaque-token"];

function demoRow() {
  return { id: DEMO_FAMILY, email: DEMO_EMAIL, archive_id: DEMO_ARCHIVE, session_version: 1, status: "active" };
}

/** A signed-in, elevated session in `archive`, with the demo family standing. */
function signedIn(archive: string) {
  const family = archive === DEMO_ARCHIVE ? DEMO_FAMILY : OTHER_FAMILY;
  const person = archive === DEMO_ARCHIVE ? DEMO_ADMIN : OTHER_ADMIN;
  recorder.reset(
    {
      family_sessions: [
        {
          id: "sess-1",
          family_id: family,
          archive_id: archive,
          person_id: person,
          role: "admin",
          session_version: 1,
          expires_at: new Date(Date.now() + 3_600_000).toISOString(),
          revoked_at: null,
        },
      ],
      families: [{ id: family, archive_id: archive, session_version: 1, status: "active" }],
      people: [
        { id: person, name: "Guest", role: "admin", status: "active", archive_id: archive, archived_at: null, pin_hash: "x" },
      ],
      channels: [],
    },
    { [DEMO_LOOKUP]: [demoRow()] }
  );
}

const previous = process.env.DEMO_FAMILY_EMAIL;
beforeEach(() => {
  process.env.DEMO_FAMILY_EMAIL = DEMO_EMAIL;
  forgetDemoFamily();
});
afterAll(() => {
  if (previous === undefined) delete process.env.DEMO_FAMILY_EMAIL;
  else process.env.DEMO_FAMILY_EMAIL = previous;
  forgetDemoFamily();
});

function expectDemoRefusal(res: request.Response, status = 403) {
  expect(res.status).toBe(status);
  expect(res.body.code).toBe("demo_disabled");
}

describe("the demo family cannot do anything destructive or outbound", () => {
  const refused: Array<[string, string, Record<string, unknown>?]> = [
    ["delete", "/api/channels/c1"],
    ["delete", "/api/channels/c1/permanent"],
    ["delete", "/api/media-files/m1"],
    ["delete", "/api/missions/x1"],
    ["delete", "/api/nfc-cards/n1"],
    ["delete", "/api/people/p1"],
    ["post", "/api/people", { name: "Someone", email: "someone@example.com" }],
    ["patch", "/api/people/p1/role", { role: "admin" }],
    ["post", "/api/people/p1/reset-pin"],
    ["post", "/api/people/me/pin", { pin: "999999" }],
    ["post", "/api/people/test-email"],
    ["post", "/api/family/password", { password: "x" }],
    ["post", "/api/family/logout-everywhere"],
    ["post", "/api/family/pair-screen", { email: "x" }],
    ["post", "/api/nfc-cards/postcards"],
    ["post", "/api/nfc-cards/n1/send"],
    ["put", "/api/settings", { display_name: "Changed" }],
    ["post", "/api/settings/consent"],
    ["post", "/api/settings/device-requests"],
    ["post", "/api/settings/screens/s1/retire"],
    ["put", "/api/channels/c1/access", {}],
  ];

  it.each(refused)("%s %s", async (method, path, body) => {
    signedIn(DEMO_ARCHIVE);
    const call = (request(app) as unknown as Record<string, (p: string) => request.Test>)[method](path).set("Cookie", COOKIE);
    const res = await (body ? call.send(body) : call);
    expectDemoRefusal(res);
    // Refused before the route ran: nothing was written anywhere.
    // (The session reader's throttled last_seen_at touch is not the route.)
    expect(recorder.queries.filter((q) => q.op !== "select" && q.table !== "family_sessions")).toHaveLength(0);
  });

  it("keeps the owner console closed, reads included", async () => {
    signedIn(DEMO_ARCHIVE);
    expectDemoRefusal(await request(app).get("/api/owner/families").set("Cookie", COOKIE));
  });

  it("caps uploads, and refuses one whose size it cannot know", async () => {
    signedIn(DEMO_ARCHIVE);
    const big = await request(app)
      .post("/api/media-files")
      .set("Cookie", COOKIE)
      .set("Content-Type", "multipart/form-data; boundary=x")
      .set("Content-Length", String(6 * 1024 * 1024));
    expectDemoRefusal(big, 413);
    expect(big.body.error).toMatch(/5 MB/);
  });

  it("refuses password recovery and screen moves for the demo address before anyone signs in", async () => {
    recorder.reset({}, { [DEMO_LOOKUP]: [demoRow()] });
    for (const path of ["/api/family/recover", "/api/family/replace-screen", "/api/family/pair-screen/admins"]) {
      expectDemoRefusal(await request(app).post(path).send({ email: " Demo@Recall.family " }));
    }
  });

  it("never mails the demo address, whatever asks", async () => {
    const result = await sendTestEmail(DEMO_EMAIL);
    expect(result).toEqual({ success: false, reason: "Disabled in the demo." });
  });
});

describe("the demo family can still look around and do the everyday work", () => {
  it("reads", async () => {
    signedIn(DEMO_ARCHIVE);
    const res = await request(app).get("/api/channels").set("Cookie", COOKIE);
    expect(res.status).toBe(200);
  });

  it.each([
    ["patch", "/api/channels/c1"],
    ["post", "/api/channels"],
    ["post", "/api/missions"],
    ["post", "/api/screen-state"],
    ["patch", "/api/people/p1/theme"],
  ])("%s %s reaches the route", async (method, path) => {
    signedIn(DEMO_ARCHIVE);
    const res = await (request(app) as unknown as Record<string, (p: string) => request.Test>)[method](path)
      .set("Cookie", COOKIE)
      .send({});
    // Whatever the route answers (a 400 for an empty body is fine), it is not the demo refusal.
    expect(res.body.code).not.toBe("demo_disabled");
  });
});

describe("no other family is touched", () => {
  it("lets a real family delete, invite and change its password as before", async () => {
    signedIn(OTHER_ARCHIVE);
    for (const [method, path] of [
      ["delete", "/api/channels/c1"],
      ["post", "/api/people"],
      ["post", "/api/family/password"],
    ] as const) {
      const res = await (request(app) as unknown as Record<string, (p: string) => request.Test>)[method](path)
        .set("Cookie", COOKIE)
        .send({});
      expect(res.body.code).not.toBe("demo_disabled");
    }
  });

  it("does nothing at all when DEMO_FAMILY_EMAIL is not set", async () => {
    delete process.env.DEMO_FAMILY_EMAIL;
    signedIn(DEMO_ARCHIVE);
    const res = await request(app).delete("/api/channels/c1").set("Cookie", COOKIE);
    expect(res.body.code).not.toBe("demo_disabled");
    expect(recorder.queries.some((q) => q.select === "id, email, archive_id, session_version, status")).toBe(false);
  });
});

describe("one-click demo sign-in", () => {
  it("is off, and says so, without DEMO_FAMILY_EMAIL", async () => {
    delete process.env.DEMO_FAMILY_EMAIL;
    recorder.reset({});
    expect((await request(app).get("/api/family/demo")).body).toEqual({ enabled: false });
    expect((await request(app).post("/api/family/demo")).status).toBe(404);
  });

  it("is off when the demo family does not exist", async () => {
    recorder.reset({}, { [DEMO_LOOKUP]: [] });
    expect((await request(app).get("/api/family/demo")).body).toEqual({ enabled: false });
    expect((await request(app).post("/api/family/demo")).status).toBe(404);
  });

  it("opens the demo family's administrator without a password or PIN", async () => {
    signedIn(DEMO_ARCHIVE);
    expect((await request(app).get("/api/family/demo")).body).toEqual({ enabled: true });

    const res = await request(app).post("/api/family/demo");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, next: "/admin" });

    const opened = recorder.forTable("family_sessions").find((q) => q.op === "insert");
    expect(opened?.payload).toMatchObject({ family_id: DEMO_FAMILY, archive_id: DEMO_ARCHIVE });
    const elevated = recorder.forTable("family_sessions").find((q) => q.op === "update" && (q.payload as Record<string, unknown>)?.person_id);
    expect(elevated?.payload).toMatchObject({ person_id: DEMO_ADMIN, role: "admin" });
    expect(String(res.headers["set-cookie"])).toMatch(/recall_family=/);
  });
});
