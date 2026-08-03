import argon2 from "argon2";
import { randomInt } from "node:crypto";

/**
 * Profile PINs (level 2).
 *
 * Six digits is a small space, so the protection comes from lockout rather
 * than length: a handful of wrong entries locks the profile for a while. That
 * suits a device sitting in a living room, where the realistic threat is
 * someone guessing a few times, not an offline attack.
 */
export const PIN_LENGTH = 6;
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;

export function generatePin(): string {
  let pin = "";
  for (let i = 0; i < PIN_LENGTH; i++) pin += randomInt(10).toString();
  return pin;
}

export function isValidPinFormat(value: unknown): value is string {
  return typeof value === "string" && new RegExp(`^\\d{${PIN_LENGTH}}$`).test(value);
}

export function hashPin(pin: string): Promise<string> {
  return argon2.hash(pin, { type: argon2.argon2id });
}

export async function verifyPin(hash: string, pin: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, pin);
  } catch {
    return false;
  }
}

export function lockoutUntil(): string {
  return new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString();
}

export function isLocked(lockedUntil: string | null): boolean {
  return !!lockedUntil && new Date(lockedUntil).getTime() > Date.now();
}
