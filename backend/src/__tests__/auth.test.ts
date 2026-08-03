import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import {
  CAN_READ,
  CAN_WRITE_CONTENT,
  CAN_DELETE,
  CAN_MANAGE_PEOPLE,
  parseAccessCode,
} from "../services/accessCodes.js";

const app = createApp();

describe("health", () => {
  it("responds ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe("sign-in", () => {
  it("rejects a malformed code without revealing why", async () => {
    const res = await request(app).post("/api/auth/sign-in").send({ code: "nope" });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Code invalide.");
  });

  it("rejects a missing code", async () => {
    const res = await request(app).post("/api/auth/sign-in").send({});
    expect(res.status).toBe(401);
  });
});

describe("session", () => {
  it("reports unauthenticated without a cookie", async () => {
    const res = await request(app).get("/api/auth/session");
    expect(res.body).toEqual({ authenticated: false });
  });

  it("rejects a forged session cookie", async () => {
    const res = await request(app)
      .get("/api/auth/session")
      .set("Cookie", "recall_session=not-a-real-token");
    expect(res.body).toEqual({ authenticated: false });
  });
});

describe("every write endpoint rejects anonymous callers", () => {
  const routes: Array<[string, "get" | "post" | "delete" | "patch" | "put", string]> = [
    ["create channel", "post", "/api/channels"],
    ["archive channel", "delete", "/api/channels/some-id"],
    ["create person", "post", "/api/people"],
    ["upload media", "post", "/api/media-files"],
    ["create step", "post", "/api/steps"],
    ["list codes", "get", "/api/auth/codes"],
    ["change role", "patch", "/api/people/some-id/role"],
    ["change status", "patch", "/api/people/some-id/status"],
    ["update settings", "put", "/api/settings"],
    ["create code", "post", "/api/auth/codes"],
  ];

  it.each(routes)("%s returns 401", async (_label, method, path) => {
    const res = await request(app)[method](path).send({});
    expect(res.status).toBe(401);
  });
});

describe("role permissions", () => {
  it("lets every role read", () => {
    expect(CAN_READ).toEqual(expect.arrayContaining(["viewer", "contributor", "admin"]));
  });

  it("keeps the viewer out of every write path", () => {
    expect(CAN_WRITE_CONTENT).not.toContain("viewer");
    expect(CAN_DELETE).not.toContain("viewer");
    expect(CAN_MANAGE_PEOPLE).not.toContain("viewer");
  });

  it("lets a contributor add but never delete or manage people", () => {
    expect(CAN_WRITE_CONTENT).toContain("contributor");
    expect(CAN_DELETE).not.toContain("contributor");
    expect(CAN_MANAGE_PEOPLE).not.toContain("contributor");
  });

  it("reserves deleting and managing people for admins", () => {
    expect(CAN_DELETE).toEqual(["admin"]);
    expect(CAN_MANAGE_PEOPLE).toEqual(["admin"]);
  });
});

describe("access code parsing", () => {
  it("accepts a well-formed code, ignoring case and spacing", () => {
    expect(parseAccessCode(" k7p2-9f2qx8jk ")).toEqual({ lookup: "K7P2", secret: "9F2QX8JK" });
  });

  it("accepts a code typed without the dash", () => {
    expect(parseAccessCode("K7P29F2QX8JK")).toEqual({ lookup: "K7P2", secret: "9F2QX8JK" });
  });

  it("rejects wrong lengths and non-strings", () => {
    expect(parseAccessCode("K7P2-9F2")).toBeNull();
    expect(parseAccessCode(12345678)).toBeNull();
    expect(parseAccessCode(null)).toBeNull();
  });
});
