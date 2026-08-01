import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const SESSION_COOKIE = "recall_session";

const SESSION_TTL_SECONDS = 60 * 60 * 8;

export function issueSessionCookie(res: Response) {
  const token = jwt.sign({ role: "admin" }, env.sessionSecret, {
    expiresIn: SESSION_TTL_SECONDS,
  });

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProduction,
    maxAge: SESSION_TTL_SECONDS * 1000,
    path: "/",
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export function hasValidSession(req: Request): boolean {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return false;

  try {
    const payload = jwt.verify(token, env.sessionSecret);
    return typeof payload === "object" && payload.role === "admin";
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!hasValidSession(req)) {
    return res.status(401).json({ error: "Authentification requise." });
  }
  next();
}
