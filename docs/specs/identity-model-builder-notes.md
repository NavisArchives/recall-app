# Advisor's notes to the builder — identity model

**Companion to** `identity-model.md` (the decision) and its normative
"Security and implementation rules" section. These are the places where the
spec and the code as it exists today will fight you. Found by reading, not
guessing — file references checked 2026-08-06.

## Build order that fixes the urgent thing first

1. **Server-side sessions + family password login.** The lockout problem
   (families with no way back in) is the emergency; everything else layers on
   this.
2. **Rework `requireRole` for remote sessions** (see trap 2 — do not skip).
3. **Invitation claims the existing profile** (spec already mandates it).
4. **Delete `archive_memberships` / repurpose `accounts` to one-per-family.**
5. **One-trusted-device exclusivity + real device revocation** (trap 3).

Acceptance gate is spec lines at the end of "Required tests": sign up, clear
every cookie, sign back in, pick a profile, revoke the session, verify the
next request fails — without touching the subject's kiosk.

## Trap 1 — the current sessions are stateless JWTs; the spec forbids that

`backend/src/middleware/auth.ts` signs `recall_device` and `recall_profile`
as JWTs. The spec's Sessions section requires remote sessions to be
**server-side, opaque, immediately revocable**, with rotation on login and
privilege change. This is an architecture change, not a field rename. Do not
bolt the family password onto the existing JWT cookies "for now" — that
builds the login flow twice. There is already a `device_sessions` table
(migration 009) and `backend/src/routes/sessions.ts` to grow from.

## Trap 2 — `requireRole` demands a device cookie; remote members won't have one

`auth.ts:201-202`: every protected request requires **both** the profile
cookie **and** the device cookie ("management happens from a trusted
machine"). Under the new model, a co-author on a phone in another city has
**no device cookie** — only a family session. If you only delete the device
check, you've silently weakened auth; if you keep it, nobody remote can do
anything. The replacement rule: **profile session + (family session OR
trusted-device session)**, all verified server-side per request. The
database-is-truth re-read of `people` (auth.ts:204-235) is correct — keep it.

## Trap 3 — device revocation currently does nothing for modern tokens

`auth.ts:109-132`: `installations.revoked_at` is only consulted for legacy
tokens that lack `archiveId`. A current device cookie is valid for 30 days
with **no revocation check at all**. The spec's one-trusted-device rule is
fiction until every `requireDevice` pass verifies the installation row (or
an opaque device session) is still active. Watch the offline-kiosk comment at
`auth.ts:34-40` — the display's resilience argument. Resolution: the display's
offline behavior is the frontend cache's job; the backend check fails closed
for writes and may serve cached reads per existing philosophy.

## Trap 4 — invitation acceptance inserts a duplicate person

`accept_invitation` RPC (called at `onboarding.ts:588`) always inserts a new
`people` row. The spec requires the invitation to **carry and claim the
existing shelf profile**. This needs a migration changing the RPC and the
`invitations` table (add the target profile reference), transactionally, and
a test proving inviting an existing face does not create a second one.

## Trap 5 — `accounts` and `archive_memberships` are write-only today

Verified: `archive_memberships` has zero backend references outside tests;
`accounts` is touched only during signup. Repurposing `accounts` to
one-row-per-family (email, argon2 password hash, future `platform_owner`)
and dropping `archive_memberships` is cheap **now** and surgery after M12.
Do the deletion in this milestone, not later.

## Reuse, don't reinvent

- **Argon2 + lockout discipline** already exists for PINs
  (`backend/src/services/pins.ts`, `accessCodes.ts`) — the family password
  uses the same primitives and the same 5-attempts/15-minute lockout shape,
  with counters in the database (the `invitation_attempt_pressure` /
  `record_invitation_attempt` RPCs from migration 021 are the pattern for
  shared, not process-local, rate limiting).
- **Purpose-bound hashed tokens** exist in `services/inviteCodes.ts`
  (domain-separated HMACs, TTLs, normalisation). Password-recovery tokens are
  a new domain in that file, not a new mechanism.
- **Single-transaction RPCs** are the house style (`create_household`,
  migration 020/022). Recovery consumption, invitation claiming, and
  device replacement each get one.

## Explicitly deferred (note in code, do not build now)

Per the advisor conversation with Andy: breached-password service lookup,
Redis-backed limiter (DB counters suffice at this scale), CI secret/dependency
scanning, staging-Supabase end-to-end suite, and the deletion/tombstone
workflow. Leave the seams the spec describes; do not block the login
milestone on them.
