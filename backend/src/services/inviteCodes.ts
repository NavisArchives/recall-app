import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";

/**
 * The secrets that travel in onboarding emails.
 *
 * Three kinds, all found by hash and therefore all hashed the same way — a
 * keyed HMAC under a server-side pepper. A lookup hash cannot be salted per
 * row (the row is found *by* the code), so without a key a stolen table could
 * be matched against a precomputed dictionary of the whole code space. The
 * pepper makes that table worthless on its own, and the domain prefix keeps a
 * secret minted for one purpose from ever being spent on another.
 *
 *   invite token   128 bits, in a link — the primary path
 *   invite code     30 bits, six characters — a fallback to read aloud
 *   receipt        128 bits, returned once to whoever answered a code
 */

const ALPHABET = "ABCDEFGHJKLMNPQRTUVWXYZ2346789";

export const INVITE_CODE_LENGTH = 6;

/**
 * The emailed link is the primary path and can live a fortnight: guessing a
 * 128-bit token is not a thing that happens. The spoken code is 30 bits, so
 * its life is measured in days and its window is the thing protecting it.
 */
export const INVITE_TOKEN_TTL_DAYS = 14;
export const INVITE_CODE_TTL_DAYS = 2;

/** Domain separation: one secret, one purpose, enforced by the key itself. */
type Domain = "invite-token" | "invite-code" | "verify" | "receipt";

function digest(domain: Domain, secret: string): string {
  return createHmac("sha256", env.codePepper).update(`${domain}:${secret}`).digest("hex");
}

/** A 128-bit secret, url-safe, for links and receipts. */
function highEntropySecret(): string {
  return randomBytes(32).toString("base64url");
}

// ------------------------------------------------------------- invitations

export function generateInviteToken(): string {
  return highEntropySecret();
}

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

/** A token arrives from a link, so it is taken as sent or not at all. */
export function normaliseInviteToken(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const token = raw.trim();
  if (token.length < 32 || token.length > 128) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return null;
  return token;
}

export function hashInviteToken(token: string): string {
  return digest("invite-token", token);
}

export function hashInviteCode(code: string): string {
  return digest("invite-code", code);
}

export function inviteTokenExpiry(): string {
  return new Date(Date.now() + INVITE_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

export function inviteCodeExpiry(): string {
  return new Date(Date.now() + INVITE_CODE_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

// ------------------------------------------------- email verification codes

export const VERIFY_CODE_TTL_MINUTES = 15;

export function hashVerificationCode(code: string): string {
  return digest("verify", code);
}

export function verificationExpiry(): string {
  return new Date(Date.now() + VERIFY_CODE_TTL_MINUTES * 60 * 1000).toISOString();
}

// --------------------------------------------------------- signup receipts

/**
 * The proof that *this* caller answered the code.
 *
 * A verified address alone proved only that somebody, somewhere, held that
 * inbox — which anyone could then spend. The receipt is returned once, to the
 * browser that answered, and signup will not proceed without it. Five minutes
 * is enough to finish a form and short enough that a leaked one is stale.
 */
export const RECEIPT_TTL_MINUTES = 20;

export function generateReceipt(): string {
  return highEntropySecret();
}

export function hashReceipt(receipt: string): string {
  return digest("receipt", receipt);
}

export function receiptExpiry(): string {
  return new Date(Date.now() + RECEIPT_TTL_MINUTES * 60 * 1000).toISOString();
}

export function normaliseReceipt(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const receipt = raw.trim();
  if (receipt.length < 32 || receipt.length > 128) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(receipt)) return null;
  return receipt;
}

/** Constant-time compare, for the places a secret is checked in memory. */
export function sameSecret(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
