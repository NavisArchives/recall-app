import { createHash, randomInt } from "node:crypto";

/**
 * The login codes that travel inside invitation emails.
 *
 * Six characters from an alphabet with no 0/O, 1/I or 5/S — a code someone
 * may read aloud over the phone to an aunt should not have lookalikes in it.
 * Possession of the code is what proves the email was received, so only its
 * hash is stored; the code itself exists in one inbox and nowhere else.
 *
 * Hashed with SHA-256 rather than argon2, deliberately: the row must be
 * found *by* the code, and at ~30 bits of entropy with single use, a short
 * life and a rate limit, a keyed lookup hash is the honest trade.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRTUVWXYZ2346789";

export const INVITE_CODE_LENGTH = 6;
export const INVITE_CODE_TTL_DAYS = 14;

export function generateInviteCode(): string {
  let code = "";
  for (let i = 0; i < INVITE_CODE_LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}

/** Uppercases and strips the separators people naturally type. */
export function normaliseInviteCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.toUpperCase().replace(/[\s-]/g, "");
  if (code.length !== INVITE_CODE_LENGTH) return null;
  if ([...code].some((c) => !ALPHABET.includes(c))) return null;
  return code;
}

export function hashInviteCode(code: string): string {
  return createHash("sha256").update(`recall-invite:${code}`).digest("hex");
}

export function inviteExpiry(): string {
  return new Date(Date.now() + INVITE_CODE_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

// ------------------------------------------------- email verification codes
// Same mechanics, separate domain: a verification code must never be usable
// as an invitation, so the two are hashed under different prefixes.

export const VERIFY_CODE_TTL_MINUTES = 15;

export function hashVerificationCode(code: string): string {
  return createHash("sha256").update(`recall-verify:${code}`).digest("hex");
}

export function verificationExpiry(): string {
  return new Date(Date.now() + VERIFY_CODE_TTL_MINUTES * 60 * 1000).toISOString();
}
