import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

const app = createApp();
const PASSWORD = "test-admin-password";

async function loginCookie(): Promise<string> {
  const res = await request(app).post("/api/admin/login").send({ password: PASSWORD });
  return res.headers["set-cookie"][0];
}

describe("health", () => {
  it("responds ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe("admin login", () => {
  it("rejects a wrong password without issuing a cookie", async () => {
    const res = await request(app).post("/api/admin/login").send({ password: "wrong" });
    expect(res.status).toBe(401);
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects a missing password", async () => {
    const res = await request(app).post("/api/admin/login").send({});
    expect(res.status).toBe(401);
  });

  it("issues an httpOnly session cookie on success", async () => {
    const res = await request(app).post("/api/admin/login").send({ password: PASSWORD });
    expect(res.status).toBe(200);

    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toContain("recall_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Strict");
  });
});

describe("session state", () => {
  it("reports unauthenticated without a cookie", async () => {
    const res = await request(app).get("/api/admin/session");
    expect(res.body).toEqual({ authenticated: false });
  });

  it("reports authenticated with a valid cookie", async () => {
    const res = await request(app)
      .get("/api/admin/session")
      .set("Cookie", await loginCookie());
    expect(res.body).toEqual({ authenticated: true });
  });

  it("rejects a forged session cookie", async () => {
    const res = await request(app)
      .get("/api/admin/session")
      .set("Cookie", "recall_session=not-a-real-token");
    expect(res.body).toEqual({ authenticated: false });
  });
});

describe("write endpoints reject anonymous callers", () => {
  const writes: Array<[string, "post" | "delete", string]> = [
    ["create channel", "post", "/api/channels"],
    ["delete channel", "delete", "/api/channels/some-id"],
    ["create author", "post", "/api/authors"],
    ["upload media", "post", "/api/media-files"],
    ["delete media", "delete", "/api/media-files/some-id"],
    ["create step", "post", "/api/steps"],
    ["delete step", "delete", "/api/steps/some-id"],
  ];

  it.each(writes)("%s returns 401", async (_label, method, path) => {
    const res = await request(app)[method](path).send({});
    expect(res.status).toBe(401);
  });
});
