import { Router } from "express";
import rateLimit from "express-rate-limit";
import { timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";
import {
  clearSessionCookie,
  hasValidSession,
  issueSessionCookie,
} from "../middleware/auth.js";

export const adminRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de tentatives. Réessayez plus tard." },
});

function passwordMatches(candidate: unknown): boolean {
  if (typeof candidate !== "string") return false;

  const a = Buffer.from(candidate);
  const b = Buffer.from(env.adminPassword);
  // timingSafeEqual throws on length mismatch, so compare lengths separately.
  return a.length === b.length && timingSafeEqual(a, b);
}

adminRouter.post("/login", loginLimiter, (req, res) => {
  if (!passwordMatches(req.body?.password)) {
    return res.status(401).json({ error: "Mot de passe incorrect." });
  }

  issueSessionCookie(res);
  res.json({ authenticated: true });
});

adminRouter.get("/session", (req, res) => {
  res.json({ authenticated: hasValidSession(req) });
});

adminRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ authenticated: false });
});
