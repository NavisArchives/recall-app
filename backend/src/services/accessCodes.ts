import argon2 from "argon2";
import { randomInt } from "node:crypto";

export type Role = "admin" | "contributor" | "viewer";

export const ROLES: Role[] = ["admin", "contributor", "viewer"];

/**
 * Codes are presented as "<lookup>-<secret>", e.g. K7P2-9F2QX8.
 *
 * Only `lookup` is stored in the clear, so a sign-in finds the row in one
 * indexed read instead of testing the secret against every code in the
 * household. The secret itself is only ever stored as an argon2 hash.
 *
 * The alphabet omits characters that are easy to confuse when reading a code
 * off a screen or a slip of paper (0/O, 1/I/L, etc).
 */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const LOOKUP_LENGTH = 4;
const SECRET_LENGTH = 8;

function randomString(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[randomInt(ALPHABET.length)];
  }
  return out;
}

export interface GeneratedCode {
  /** Shown to the person once, never stored and never recoverable. */
  plaintext: string;
  lookup: string;
  secretHash: string;
}

export async function generateAccessCode(): Promise<GeneratedCode> {
  const lookup = randomString(LOOKUP_LENGTH);
  const secret = randomString(SECRET_LENGTH);

  return {
    plaintext: `${lookup}-${secret}`,
    lookup,
    secretHash: await argon2.hash(secret, { type: argon2.argon2id }),
  };
}

/** Splits user input into its lookup and secret halves, tolerating spacing/case. */
export function parseAccessCode(input: unknown): { lookup: string; secret: string } | null {
  if (typeof input !== "string") return null;

  const cleaned = input.trim().toUpperCase().replace(/\s+/g, "");
  const match = cleaned.match(/^([A-Z0-9]{4})-?([A-Z0-9]{8})$/);
  if (!match) return null;

  return { lookup: match[1], secret: match[2] };
}

export async function verifySecret(hash: string, secret: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, secret);
  } catch {
    return false;
  }
}

/**
 * Roles that may perform each kind of action.
 *
 * `viewer` is the person the archive is for — she signs in on the display and
 * can only look. A contributor may add memories but never remove them, so a
 * mistake or a falling-out cannot erase someone's photos; only an admin can
 * archive content, and even then it is recoverable.
 */
export const CAN_READ: Role[] = ["viewer", "contributor", "admin"];
export const CAN_WRITE_CONTENT: Role[] = ["contributor", "admin"];
export const CAN_DELETE: Role[] = ["admin"];
export const CAN_MANAGE_PEOPLE: Role[] = ["admin"];

/** Where each role lands after signing in. */
export const LANDING_PATH: Record<Role, string> = {
  viewer: "/",
  contributor: "/admin",
  admin: "/admin",
};
