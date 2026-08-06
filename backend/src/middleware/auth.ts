import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { supabase } from "../config/supabase.js";

export type Role = "user" | "admin" | "co_author";

export const DEVICE_COOKIE = "recall_device";
export const PROFILE_COOKIE = "recall_profile";

/**
 * Two tiers.
 *
 * The device session answers "is this a trusted machine?" and lasts long
 * enough that Christine's display is never interrupted. The profile session
 * answers "who is at the keyboard right now?" and is short, so a laptop left
 * open in a cafe does not stay signed in as an admin.
 *
 * Switching profiles replaces only the profile session, which is what lets
 * someone walk up to her PC, add a memory, and leave without signing the
 * whole installation out.
 */
const DEVICE_TTL_SECONDS = 60 * 60 * 24 * 30;

const PROFILE_TTL_SECONDS: Record<Role, number> = {
  user: 60 * 60 * 24 * 365,
  co_author: 60 * 60 * 8,
  admin: 60 * 60 * 8,
};

export interface DeviceSession {
  installationId: string;
}

export interface ProfileSession {
  personId: string;
  name: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      device?: DeviceSession;
      profile?: ProfileSession;
    }
  }
}

function sign(payload: object, ttl: number): string {
  return jwt.sign(payload, env.sessionSecret, { expiresIn: ttl });
}

function read<T>(req: Request, cookie: string, keys: (keyof T)[]): T | null {
  const token = req.cookies?.[cookie];
  if (!token) return null;

  try {
    const payload = jwt.verify(token, env.sessionSecret);
    if (typeof payload !== "object" || !payload) return null;
    if (keys.some((k) => (payload as T)[k] === undefined)) return null;
    return payload as T;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- device

export function issueDeviceCookie(res: Response, session: DeviceSession) {
  res.cookie(DEVICE_COOKIE, sign(session, DEVICE_TTL_SECONDS), {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProduction,
    maxAge: DEVICE_TTL_SECONDS * 1000,
    path: "/",
  });
}

export function readDevice(req: Request): DeviceSession | null {
  return read<DeviceSession>(req, DEVICE_COOKIE, ["installationId"]);
}

export function requireDevice(req: Request, res: Response, next: NextFunction) {
  const device = readDevice(req);
  if (!device) return res.status(401).json({ error: "Appareil non autorisé." });
  req.device = device;
  next();
}

// ---------------------------------------------------------------- profile

export function issueProfileCookie(res: Response, session: ProfileSession) {
  const ttl = PROFILE_TTL_SECONDS[session.role];
  res.cookie(PROFILE_COOKIE, sign(session, ttl), {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProduction,
    maxAge: ttl * 1000,
    path: "/",
  });
}

export function readProfile(req: Request): ProfileSession | null {
  return read<ProfileSession>(req, PROFILE_COOKIE, ["personId", "name", "role"]);
}

export function clearSessions(res: Response, { device = true } = {}) {
  res.clearCookie(PROFILE_COOKIE, { path: "/" });
  if (device) res.clearCookie(DEVICE_COOKIE, { path: "/" });
}

/**
 * Requires a signed-in profile whose role is allowed. The frontend also hides
 * what a role cannot do, but this is the check that actually decides.
 *
 * The cookie says who someone was when it was issued, which is not the same
 * as who they are now: it is signed for hours, and in that time an admin can
 * be demoted, a contributor deactivated, a person removed. So the role in the
 * token is treated as a claim and the database as the truth — one read per
 * protected request buys immediate revocation.
 *
 * The installation cookie is required too. Management is something people do
 * from a machine the family has trusted; a profile cookie on its own, lifted
 * from somewhere else, should not be enough.
 */
export function requireRole(allowed: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const claim = readProfile(req);
    if (!claim) return res.status(401).json({ error: "Authentification requise." });

    const device = readDevice(req);
    if (!device) return res.status(401).json({ error: "Appareil non autorisé." });

    const { data, error } = await supabase
      .from("people")
      .select("id, name, role, status, archived_at")
      .eq("id", claim.personId)
      .maybeSingle();

    // Management fails closed when the database cannot be reached. Christine's
    // display does not come through here, so her screen is unaffected.
    if (error) {
      console.error("[auth] could not verify session:", error.message);
      return res.status(503).json({ error: "Vérification impossible pour le moment." });
    }

    if (!data || data.archived_at) {
      clearSessions(res, { device: false });
      return res.status(401).json({ error: "Session expirée." });
    }
    if (data.status === "deactivated") {
      clearSessions(res, { device: false });
      return res.status(403).json({ error: "Ce profil est désactivé." });
    }
    if (!allowed.includes(data.role as Role)) {
      return res.status(403).json({ error: "Vous n'avez pas les droits pour cette action." });
    }

    req.device = device;
    req.profile = { personId: data.id, name: data.name as string, role: data.role as Role };
    next();
  };
}
