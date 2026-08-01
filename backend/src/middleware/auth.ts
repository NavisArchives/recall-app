import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { Role } from "../services/accessCodes.js";

export const SESSION_COOKIE = "recall_session";

/**
 * The display runs unattended in Christine's home, so a viewer session lasts
 * long enough that she is never asked for a code again. Sessions that can
 * change content expire the same day.
 */
const SESSION_TTL_SECONDS: Record<Role, number> = {
  viewer: 60 * 60 * 24 * 365,
  contributor: 60 * 60 * 8,
  admin: 60 * 60 * 8,
};

export interface Session {
  personId: string;
  name: string;
  role: Role;
  codeId: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      session?: Session;
    }
  }
}

export function issueSessionCookie(res: Response, session: Session) {
  const ttl = SESSION_TTL_SECONDS[session.role];
  const token = jwt.sign(session, env.sessionSecret, { expiresIn: ttl });

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProduction,
    maxAge: ttl * 1000,
    path: "/",
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export function readSession(req: Request): Session | null {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;

  try {
    const payload = jwt.verify(token, env.sessionSecret);
    if (typeof payload !== "object" || !payload) return null;

    const { personId, name, role, codeId } = payload as Partial<Session>;
    if (!personId || !name || !role || !codeId) return null;

    return { personId, name, role, codeId };
  } catch {
    return null;
  }
}

/**
 * Requires a signed-in person whose role is in `allowed`. Attaches the session
 * to the request so routes can record who performed the action.
 */
export function requireRole(allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const session = readSession(req);

    if (!session) {
      return res.status(401).json({ error: "Authentification requise." });
    }
    if (!allowed.includes(session.role)) {
      return res.status(403).json({ error: "Vous n'avez pas les droits pour cette action." });
    }

    req.session = session;
    next();
  };
}
