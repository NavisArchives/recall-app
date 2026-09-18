import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import argon2 from "argon2";
import type { Response } from "express";
import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";

/**
 * The Family session — one household, signed in from anywhere.
 *
 * Implements `docs/specs/identity-model.md`. Two things make this different
 * from the device and profile cookies it sits beside:
 *
 * The cookie is **opaque**. It carries a random identifier and nothing else —
 * no role, no archive, no family. Those are read from the row on every
 * protected request, so deleting a member, changing a role, rotating the
 * password or signing out takes effect on the next request rather than
 * whenever a signed token happens to expire.
 *
 * The session is **two-stage**. The family password opens the profile
 * chooser and nothing more; the PIN is what says who you are. A password
 * alone can look at a list of first names, which is what the front door of a
 * house shows you too.
 */

export const FAMILY_COOKIE = "recall_family";

/** How long a signed-in browser stays signed in, before and after choosing. */
const CHOOSER_MINUTES = 20;
const REMOTE_HOURS = 8;

/** Six digits deserve a small door. Argon2id, and the same lockout as PINs. */
const PASSWORD_MIN = 10;

export interface FamilySession {
  id: string;
  familyId: string;
  archiveId: string;
  personId: string | null;
  role: "admin" | "co_author" | "user" | null;
}

/**
 * Session tokens are found by hash, so they cannot be salted per row; the
 * pepper is what makes a stolen `family_sessions` table useless on its own.
 * Same reasoning as the invitation codes, same key, separate domain.
 */
function hashToken(token: string): string {
  return createHmac("sha256", env.codePepper).update(`family-session:${token}`).digest("hex");
}

export function hashRecoveryToken(token: string): string {
  return createHmac("sha256", env.codePepper).update(`family-recovery:${token}`).digest("hex");
}

export function mintSecret(): string {
  return randomBytes(32).toString("base64url");
}

// ─────────────────────────────────────────────────────────── the password

export function passwordProblem(value: unknown): string | null {
  if (typeof value !== "string") return "A password is required.";
  // Normalised before measuring, so an accented passphrase is not quietly
  // shorter than it looks.
  const password = value.normalize("NFKC");
  if (password.length < PASSWORD_MIN) {
    return `Use at least ${PASSWORD_MIN} characters — a phrase you will remember beats a puzzle you will not.`;
  }
  if (password.length > 512) return "That password is too long.";
  return null;
}

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password.normalize("NFKC"), { type: argon2.argon2id });
}

/**
 * What gets verified when there is nothing to verify.
 *
 * When a login names no family, the route still runs a full verification so
 * "no such family" costs the same as "wrong password" — otherwise the timing
 * answers the question the response refuses to. This used to be a
 * hand-assembled string of x's and y's in argon2's format; if the library ever
 * rejected that shape during parsing it would return early, and the timing
 * side-channel this exists to close would quietly reopen. So it is a genuine
 * Argon2id digest of a random 32-byte secret that was generated once and
 * discarded — it parses like every real hash, runs the full computation, and
 * matches nothing.
 */
export const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,p=4,t=3$QZNbzlIEjS7dXGdQD/3Fsw$y2KTrHIx8bxC2SjynD5e+XQEsC5G66U6wBMVxWeBprs";

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password.normalize("NFKC"));
  } catch {
    return false;
  }
}

/**
 * Constant-time compare for the places two secrets meet in memory.
 */
export function sameSecret(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

// ─────────────────────────────────────────────────────────────── sessions

function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "strict" as const,
    path: "/",
    maxAge: maxAgeMs,
  };
}

/**
 * Opens a session for a family, before any profile is chosen.
 *
 * The identifier is rotated at every step that changes what the session can
 * do — logging in, choosing a profile, recovering — so a fixed identifier
 * planted before login is worthless after it.
 */
export async function openFamilySession(
  res: Response,
  family: { id: string; archive_id: string; session_version: number },
  meta: { userAgent?: string } = {}
): Promise<string | null> {
  const token = mintSecret();
  const expires = new Date(Date.now() + CHOOSER_MINUTES * 60_000);

  const { error } = await supabase.from("family_sessions").insert({
    family_id: family.id,
    archive_id: family.archive_id,
    token_hash: hashToken(token),
    session_version: family.session_version,
    expires_at: expires.toISOString(),
    user_agent: meta.userAgent?.slice(0, 200) ?? null,
  });
  if (error) {
    console.error("[family] could not open a session:", error.message);
    return null;
  }

  res.cookie(FAMILY_COOKIE, token, cookieOptions(CHOOSER_MINUTES * 60_000));
  return token;
}

/**
 * A profile was chosen and its PIN accepted: the session grows into one that
 * can do things, and gets a fresh identifier for the privilege.
 */
export async function elevateSession(
  res: Response,
  session: FamilySession,
  person: { id: string; role: "admin" | "co_author" | "user" }
): Promise<boolean> {
  const token = mintSecret();
  const expires = new Date(Date.now() + REMOTE_HOURS * 3_600_000);

  const { error } = await supabase
    .from("family_sessions")
    .update({
      token_hash: hashToken(token),
      person_id: person.id,
      role: person.role,
      expires_at: expires.toISOString(),
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", session.id)
    .eq("archive_id", session.archiveId)
    .is("revoked_at", null);

  if (error) {
    console.error("[family] could not elevate a session:", error.message);
    return false;
  }
  res.cookie(FAMILY_COOKIE, token, cookieOptions(REMOTE_HOURS * 3_600_000));
  return true;
}

/**
 * The inverse of `elevateSession`: whoever was chosen steps back out.
 *
 * On a remote session the identity *is* the stamp on this row — `/session`
 * reads the person from here when there is no profile cookie, which is the
 * only thing that names a family member signed in from their own phone. So
 * clearing the profile cookie alone left the server still answering with the
 * person you had just switched away from (M90).
 *
 * The session returns to exactly the state `openFamilySession` leaves it in:
 * the family is still signed in, nobody is chosen, and the clock is back to
 * the chooser's short scope rather than the eight hours a chosen person
 * earns. The identifier rotates, because it rotates at every step that
 * changes what the session can do, and this step subtracts.
 */
export async function demoteSession(res: Response, session: FamilySession): Promise<boolean> {
  const token = mintSecret();
  const expires = new Date(Date.now() + CHOOSER_MINUTES * 60_000);

  const { error } = await supabase
    .from("family_sessions")
    .update({
      token_hash: hashToken(token),
      person_id: null,
      role: null,
      expires_at: expires.toISOString(),
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", session.id)
    .eq("archive_id", session.archiveId)
    .is("revoked_at", null);

  if (error) {
    console.error("[family] could not step a session back to the chooser:", error.message);
    return false;
  }
  res.cookie(FAMILY_COOKIE, token, cookieOptions(CHOOSER_MINUTES * 60_000));
  return true;
}

/**
 * Reads the session behind a cookie, or null.
 *
 * Everything is re-checked here: the row is live, the family still exists,
 * the password has not been rotated underneath it, and — when a profile has
 * been chosen — that person is still active with the role the session claims.
 * The cookie is a claim; these rows are the truth.
 */
export async function readFamilySession(token: string | undefined): Promise<FamilySession | null> {
  if (!token) return null;

  const { data: row } = await supabase
    .from("family_sessions")
    .select("id, family_id, archive_id, person_id, role, session_version, expires_at, revoked_at")
    .eq("token_hash", hashToken(token))
    .maybeSingle();

  if (!row || row.revoked_at) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;

  const { data: family } = await supabase
    .from("families")
    .select("id, archive_id, session_version, status")
    .eq("id", row.family_id)
    .maybeSingle();

  // A rotated password, a suspended family, or a family that no longer
  // exists all end the session here rather than at its natural expiry.
  if (!family || family.status !== "active") return null;
  if (family.session_version !== row.session_version) return null;
  if (family.archive_id !== row.archive_id) return null;

  let role = row.role as FamilySession["role"];
  if (row.person_id) {
    const { data: person } = await supabase
      .from("people")
      .select("id, role, status, archive_id, archived_at")
      .eq("id", row.person_id)
      .maybeSingle();

    if (!person || person.archived_at || person.status !== "active") return null;
    // The person must still belong to this family. A profile moved or
    // deleted must not keep answering for the session that named it.
    if (person.archive_id !== row.archive_id) return null;
    role = person.role as FamilySession["role"];
  }

  void supabase
    .from("family_sessions")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("id", row.id)
    .then(() => undefined);

  return {
    id: row.id,
    familyId: row.family_id,
    archiveId: row.archive_id,
    personId: row.person_id,
    role,
  };
}

/**
 * Ends whichever session row the presented cookie names — valid, expired,
 * version-bumped or suspended alike. The doors that re-decide what a browser
 * is (pairing, installation sign-in) use this instead of resolving first:
 * a stale key is evicted for being presented, not for being believable.
 */
export async function revokeSessionByToken(token: string): Promise<boolean> {
  const { error } = await supabase
    .from("family_sessions")
    .update({ revoked_at: new Date().toISOString() })
    .eq("token_hash", hashToken(token))
    .is("revoked_at", null);
  if (error) {
    console.error("[family] could not revoke presented session:", error.message);
    return false;
  }
  return true;
}

export async function revokeSession(sessionId: string): Promise<boolean> {
  const { error } = await supabase
    .from("family_sessions")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", sessionId)
    .is("revoked_at", null);
  if (error) {
    console.error("[family] could not revoke session:", error.message);
    return false;
  }
  return true;
}

/** Sign out everywhere: every remote session for this family, at once. */
export async function revokeAllSessions(familyId: string): Promise<boolean> {
  const { error } = await supabase
    .from("family_sessions")
    .update({ revoked_at: new Date().toISOString() })
    .eq("family_id", familyId)
    .is("revoked_at", null);
  // Its siblings (elevate/demote) log their errors; this one swallowed them,
  // so a timeout on this multi-row write vanished (F62). It is a belt to the
  // session_version suspenders now, so a failure is logged, not silent.
  if (error) {
    console.error("[family] could not revoke every session:", error.message);
    return false;
  }
  return true;
}

export function clearFamilyCookie(res: Response): void {
  res.clearCookie(FAMILY_COOKIE, { ...cookieOptions(0), maxAge: undefined });
}
