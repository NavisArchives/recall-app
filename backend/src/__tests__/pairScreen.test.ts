import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { recorder } from "./support/supabaseRecorder.js";

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => recorder.client,
}));

const { createApp } = await import("../app.js");
const app = createApp();

/**
 * M111 — pairing the family screen with the family credential.
 *
 * One page, one credential: the family email and password pair the screen in
 * the living room, exactly as `docs/specs/identity-model.md` § "The one
 * trusted device" describes. The old door — an "installation username" and an
 * access code on a second credential system — retires as a user-facing
 * concept, so this route is now the only way a family turns a machine into
 * the family screen.
 *
 * The security weight sits on the spec's exclusivity: while a trusted device
 * exists, no other device can become one. The database referees the race with
 * a partial unique index (migration 027); these tests hold the route to the
 * same rule from the outside.
 */

const SECRET = "test-session-secret-that-is-long-enough-32";

const ARCHIVE_A = "aaaaaaaa-0000-0000-0000-00000000000a";
const ARCHIVE_B = "bbbbbbbb-0000-0000-0000-00000000000b";
const FAMILY_A = "aaaaaaaa-0000-0000-0000-0000000000fa";
const SUBJECT_A = "aaaaaaaa-0000-0000-0000-0000000000c1";

const PASSWORD = "a-long-family-passphrase";
const PASSWORD_HASH = await argon2.hash(PASSWORD, { type: argon2.argon2id });

function familyRow(over: Record<string, unknown> = {}) {
  return {
    id: FAMILY_A,
    archive_id: ARCHIVE_A,
    password_hash: PASSWORD_HASH,
    session_version: 1,
    status: "active",
    platform_owner: false,
    ...over,
  };
}

/** The subject — the one profile whose session pairing starts. */
function subjectRow(over: Record<string, unknown> = {}) {
  return {
    id: SUBJECT_A,
    name: "Christine",
    role: "user",
    status: "active",
    archive_id: ARCHIVE_A,
    archived_at: null,
    ...over,
  };
}

function world(over: { families?: unknown[]; installations?: unknown[]; people?: unknown[] } = {}) {
  recorder.reset({
    families: (over.families ?? [familyRow()]) as Record<string, unknown>[],
    installations: (over.installations ?? []) as Record<string, unknown>[],
    people: (over.people ?? [subjectRow()]) as Record<string, unknown>[],
  });
}

function pair(body: Record<string, unknown>) {
  return request(app).post("/api/family/pair-screen").send(body);
}

const GOOD = { email: "family@example.invalid", password: PASSWORD };

/** The set-cookie header, as the cookie strings a browser would send back. */
function cookiesOf(res: request.Response): string[] {
  const raw = (res.headers["set-cookie"] ?? []) as unknown as string[];
  return raw.map((line) => line.split(";")[0]);
}

beforeEach(() => world());

describe("pairing a screen on a family with none", () => {
  it("mints the device session and starts the subject's session", async () => {
    const res = await pair(GOOD);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ok: true, next: "/" });

    // The mechanism, not just the answer: one installation row, trusted,
    // in the family's own archive.
    const inserts = recorder.forTable("installations").filter((q) => q.op === "insert");
    expect(inserts).toHaveLength(1);
    const payload = inserts[0].payload as Record<string, unknown>;
    expect(payload.is_trusted).toBe(true);
    expect(payload.archive_id).toBe(ARCHIVE_A);

    // Both sessions left on the browser: the machine's, and hers.
    const cookies = cookiesOf(res);
    expect(cookies.some((c) => c.startsWith("recall_device="))).toBe(true);
    expect(cookies.some((c) => c.startsWith("recall_profile="))).toBe(true);

    // And /auth/session agrees: this is now a trusted machine with the
    // subject at the keyboard — the acceptance criterion's own probe.
    const session = await request(app).get("/api/auth/session").set("Cookie", cookiesOf(res));
    expect(session.body.device).toBe(true);
    expect(session.body.profile).toMatchObject({ name: "Christine", role: "user" });
  });

  it("still pairs the screen when the archive has no subject yet", async () => {
    world({ people: [] });
    const res = await pair(GOOD);

    expect(res.status).toBe(200);
    const cookies = cookiesOf(res);
    expect(cookies.some((c) => c.startsWith("recall_device="))).toBe(true);
    expect(cookies.some((c) => c.startsWith("recall_profile="))).toBe(false);
  });
});

describe("exclusivity — one screen per family", () => {
  it("refuses when a trusted screen already exists, pointing to the family email", async () => {
    world({
      installations: [
        { id: "existing", archive_id: ARCHIVE_A, is_trusted: true, revoked_at: null },
      ],
    });
    const res = await pair(GOOD);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/family email/i);

    // Verified by mechanism: no second recall_device is minted.
    expect(recorder.forTable("installations").filter((q) => q.op === "insert")).toHaveLength(0);
    expect(cookiesOf(res).some((c) => c.startsWith("recall_device="))).toBe(false);
  });

  it("translates a lost pairing race into the same refusal", async () => {
    // Two browsers pass the "no trusted screen yet" check together; the
    // database's unique index answers the loser with 23505.
    recorder.failNext = {
      table: "installations",
      op: "insert",
      error: { message: "duplicate key value violates unique constraint", code: "23505" },
    };
    const res = await pair(GOOD);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/family email/i);
    expect(cookiesOf(res).some((c) => c.startsWith("recall_device="))).toBe(false);
  });
});

describe("a screen that signs itself out frees the family's slot", () => {
  /*
   * The old way back after "Sign this screen out" was the access-code door,
   * which M111 retires. Without this, sign-out would strand the family: the
   * row would still hold the one trusted slot, so no screen — including this
   * same machine — could ever pair again until a replacement ceremony that
   * does not exist yet. Deliberate sign-out is the device relinquishing its
   * own slot; the ceremony remains the answer for a lost or stolen one.
   */
  const INSTALL = "aaaaaaaa-0000-0000-0000-0000000000f1";
  const deviceCookie = `recall_device=${jwt.sign(
    { installationId: INSTALL, archiveId: ARCHIVE_A },
    SECRET,
    { expiresIn: 3600 }
  )}`;

  it("untrusts and revokes the installation row on full sign-out", async () => {
    world({
      installations: [{ id: INSTALL, archive_id: ARCHIVE_A, is_trusted: true, revoked_at: null }],
    });
    const res = await request(app).post("/api/auth/sign-out").set("Cookie", [deviceCookie]);

    expect(res.status).toBe(200);
    const updates = recorder.forTable("installations").filter((q) => q.op === "update");
    expect(updates).toHaveLength(1);
    const payload = updates[0].payload as Record<string, unknown>;
    expect(payload.is_trusted).toBe(false);
    expect(payload.revoked_at).toBeTruthy();
    expect(updates[0].filters).toContainEqual({ method: "eq", column: "id", value: INSTALL });
  });

  it("lets the family pair again once the slot is freed", async () => {
    world({
      installations: [
        { id: INSTALL, archive_id: ARCHIVE_A, is_trusted: false, revoked_at: "2026-08-08" },
      ],
    });
    const res = await pair(GOOD);

    expect(res.status).toBe(200);
    expect(cookiesOf(res).some((c) => c.startsWith("recall_device="))).toBe(true);
  });

  it("still refuses while a revoked row holds the trusted flag", async () => {
    // Parity with the database: the partial unique index counts every row
    // where is_trusted, revoked or not. The check must refuse exactly where
    // the insert would fail, or the race answer and the kind answer diverge.
    world({
      installations: [
        { id: INSTALL, archive_id: ARCHIVE_A, is_trusted: true, revoked_at: "2026-08-08" },
      ],
    });
    const res = await pair(GOOD);

    expect(res.status).toBe(409);
  });
});

describe("the credential is refused without detail", () => {
  it("refuses a wrong password", async () => {
    const res = await pair({ ...GOOD, password: "not-the-password" });

    expect(res.status).toBe(401);
    expect(recorder.forTable("installations")).toHaveLength(0);
    expect(cookiesOf(res)).toHaveLength(0);
  });

  it("answers an unknown email identically to a wrong password", async () => {
    const wrongPassword = await pair({ ...GOOD, password: "not-the-password" });

    world({ families: [] });
    const unknownEmail = await pair(GOOD);

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it("refuses a family that has never set a password, without a server error", async () => {
    // Three real families predate the family password (pre-M20). However
    // good the page is, /pair-screen cannot work for them — but it must
    // refuse like a wrong password, not fall over.
    world({ families: [familyRow({ password_hash: null })] });
    const res = await pair(GOOD);

    expect(res.status).toBe(401);
    expect(recorder.forTable("installations")).toHaveLength(0);
  });

  it("refuses the platform owner, who has no family screen to set up", async () => {
    world({ families: [familyRow({ archive_id: null, platform_owner: true })] });
    const res = await pair(GOOD);

    expect(res.status).toBe(409);
    expect(recorder.forTable("installations").filter((q) => q.op === "insert")).toHaveLength(0);
  });
});

describe("adversarial — the archive comes from the verified row, never the request", () => {
  it("ignores an archive smuggled into the pairing body", async () => {
    const res = await pair({ ...GOOD, archive_id: ARCHIVE_B, is_trusted: false });

    expect(res.status).toBe(200);
    const inserts = recorder.forTable("installations").filter((q) => q.op === "insert");
    expect((inserts[0].payload as Record<string, unknown>).archive_id).toBe(ARCHIVE_A);

    // The cookie itself names the family's archive, not the smuggled one.
    const device = cookiesOf(res)
      .find((c) => c.startsWith("recall_device="))!
      .split("=")
      .slice(1)
      .join("=");
    const claims = jwt.verify(device, SECRET) as { archiveId?: string };
    expect(claims.archiveId).toBe(ARCHIVE_A);
  });

  it("ignores an archive smuggled into the remote sign-in body", async () => {
    const res = await request(app)
      .post("/api/family/login")
      .send({ ...GOOD, archive_id: ARCHIVE_B });

    expect(res.status).toBe(200);
    const inserts = recorder.forTable("family_sessions").filter((q) => q.op === "insert");
    expect(inserts).toHaveLength(1);
    expect((inserts[0].payload as Record<string, unknown>).archive_id).toBe(ARCHIVE_A);
  });
});
