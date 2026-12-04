import type { NextFunction, Request, Response } from "express";
import { FAMILY_COOKIE, readFamilySession } from "../services/familyAuth.js";
import { readDevice, readProfile } from "./auth.js";
import { demoEnabled, demoFamily, demoUploadLimitBytes, isDemoEmail } from "../services/demo.js";

/**
 * What the public demo family may change, and nothing else.
 *
 * The demo's password is in a README, so the backend — not the sign-in page,
 * not a hidden button — decides what it can do. This is an allowlist on
 * purpose: a route added next month is refused in the demo until somebody
 * decides it is harmless, instead of being open until somebody notices.
 *
 * Allowed: moving around (sign in, choose the profile, sign out), and the
 * everyday work a family does on its own shelf — make or edit a channel, add
 * a small photograph, reorder, caption, missions, cards, put a channel on her
 * screen. Everything the nightly reset puts back.
 *
 * Refused: deleting anything, inviting or adding people, anything that sends
 * mail or post, passwords, PINs, emails and roles, pairing or retiring a
 * screen, consent, billing and hardware requests, settings, and the whole
 * owner console.
 */
const ALLOWED_WRITES: ReadonlyArray<[string, RegExp]> = [
  ["POST", /^\/api\/family\/(login|logout|demo)$/],
  ["POST", /^\/api\/family\/profiles\/[^/]+\/enter$/],
  ["POST", /^\/api\/auth\/(sign-out|profiles\/sign-out)$/],
  ["POST", /^\/api\/auth\/profiles\/[^/]+\/unlock$/],

  ["POST", /^\/api\/channels$/],
  ["PATCH", /^\/api\/channels\/[^/]+$/],
  ["POST", /^\/api\/channels\/[^/]+\/restore$/],

  ["POST", /^\/api\/media-files$/],
  ["PATCH", /^\/api\/media-files\/reorder$/],
  ["PATCH", /^\/api\/media-files\/[^/]+$/],
  ["POST", /^\/api\/media-files\/[^/]+\/restore$/],

  ["POST", /^\/api\/missions$/],
  ["PATCH", /^\/api\/missions\/[^/]+$/],

  ["POST", /^\/api\/nfc-cards$/],
  ["PATCH", /^\/api\/nfc-cards\/[^/]+$/],

  ["PATCH", /^\/api\/people\/[^/]+\/theme$/],

  ["POST", /^\/api\/screen-state$/],
  ["POST", /^\/api\/sessions$/],
  ["POST", /^\/api\/sessions\/[^/]+\/end$/],
  ["POST", /^\/api\/sessions\/visits$/],
  ["POST", /^\/api\/sessions\/visits\/[^/]+\/end$/],
];

/**
 * Routes that act on an email typed into a form rather than on a session:
 * recovering the family password and moving the family screen both mail the
 * family inbox. For the demo address they are refused before anyone is
 * signed in.
 */
const BY_EMAIL = /^\/api\/family\/(recover|recover\/complete|replace-screen|replace-screen\/complete|pair-screen|pair-screen\/admins|password)$/;

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const DEMO_REFUSAL = { error: "Disabled in the demo.", code: "demo_disabled" } as const;

function refuse(res: Response, status = 403, error: string = DEMO_REFUSAL.error) {
  return res.status(status).json({ error, code: DEMO_REFUSAL.code });
}

function pathOf(req: Request): string {
  // originalUrl keeps the mount prefix; the query string is not part of the match.
  const path = (req.originalUrl || req.url).split("?")[0];
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

/** Every credential this request carries, and the archive each one names. */
async function requestArchives(req: Request): Promise<string[]> {
  const archives: string[] = [];
  const device = readDevice(req);
  if (device?.archiveId) archives.push(device.archiveId);
  const profile = readProfile(req);
  if (profile?.archiveId) archives.push(profile.archiveId);

  const token = req.cookies?.[FAMILY_COOKIE];
  if (token) {
    const session = req._familySessionLoaded ? req._familySession ?? null : await readFamilySession(token);
    // Shared with the auth guards, so the family session is read once per request.
    req._familySessionLoaded = true;
    req._familySession = session;
    if (session?.archiveId) archives.push(session.archiveId);
  }
  return archives;
}

export async function demoGuard(req: Request, res: Response, next: NextFunction) {
  if (!demoEnabled()) return next();

  const path = pathOf(req);
  if (!path.startsWith("/api/")) return next();

  try {
    if (WRITE_METHODS.has(req.method) && BY_EMAIL.test(path) && isDemoEmail(req.body?.email)) {
      return refuse(res);
    }

    const demo = await demoFamily();
    if (!demo) return next();

    const archives = await requestArchives(req);
    if (!archives.includes(demo.archiveId)) return next();

    // The owner console is not part of the demo, read or write.
    if (path === "/api/owner" || path.startsWith("/api/owner/")) return refuse(res);

    if (!WRITE_METHODS.has(req.method)) return next();

    const allowed = ALLOWED_WRITES.some(([method, pattern]) => method === req.method && pattern.test(path));
    if (!allowed) return refuse(res);

    if (req.method === "POST" && path === "/api/media-files") {
      const limit = demoUploadLimitBytes();
      const length = Number(req.get("content-length"));
      // No declared length (a chunked body) cannot be measured up front: refused.
      if (!Number.isFinite(length) || length <= 0 || length > limit) {
        const mb = Math.round((limit / (1024 * 1024)) * 10) / 10;
        return refuse(res, 413, `Uploads in the demo are limited to ${mb} MB.`);
      }
    }

    return next();
  } catch (err) {
    // The guard could not tell whether this is the demo: a write fails closed,
    // a read goes on to the route's own checks.
    console.error("[demo] guard could not decide:", err);
    if (WRITE_METHODS.has(req.method)) {
      return res.status(503).json({ error: "Please try again in a moment." });
    }
    return next();
  }
}
