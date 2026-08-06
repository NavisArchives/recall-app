# Front door and founding invitations

**Status:** approved design, not yet planned
**Date:** 2026-08-06
**Amended** the same day by `identity-model.md`: "account" means the
per-family account (email + password + subscription); sign-up creates a
Family, and `platform_owner` sits on the owner's family account row.

## Why

Recall is becoming multi-tenant: `POST /sign-up` already creates a whole
household (archive, shelf, installation, membership, session) in one
transaction, and members join through invitations. But the product has no
front door. `/` renders Christine's kiosk display to anyone, sign-up is open
to anyone who finds the URL, and there is no way for the owner to invite a
new family without them stumbling into the raw sign-up page.

The goal: Recall feels **invitation-only and premium** — every new family
arrives because someone invited them — while the owner can invite 100
families without pre-creating anything, from a phone, at a doorstep.

## What we are building

Five pieces, in one coherent flow:

1. A **landing page** at `/` for visitors without a device session.
2. **Founding invitations** — single-use tokens that permit creating a new
   family, minted by the platform owner.
3. An **invitation page** at `/invite/<token>` — the premium moment.
4. A **request-an-invitation** form on the landing page.
5. A minimal **owner page** at `/owner` to approve requests and mint invites.

And one piece of deliberate restraint: the system is shaped so a paywall can
attach later, but no billing is built now.

## 1. The front door: `/` routes by device session

- A browser holding a valid `recall_device` cookie sees the kiosk display at
  `/` exactly as today. Christine's machine never notices this change.
- A browser with **no** device session sees the landing page instead.
- The cookie is httpOnly, so the frontend asks the backend whether the
  request carries a device session (reuse the existing session-status
  mechanism if one fits; otherwise a tiny read-only endpoint). While the
  answer is in flight, render nothing rather than flashing the wrong page.
- The landing page is **English** (management side); the display remains
  **French**. All existing display routes, reserved channels, and the kiosk
  no-scroll rule are untouched.

The landing page is a doorway, not a marketing site: the product name, a
two-to-three-sentence description, one image, and three actions —
**Sign in** (→ `/login`), **I have an invitation** (code entry, for expired
or lost email links), and **Request an invitation** (email field). There is
deliberately **no open sign-up button**; that absence is the invitation-only
feel. The page stays silent about price — no "free", no plans.

## 2. Founding invitations

A new table, `founding_invitations` (migration `024_...`), separate from the
existing archive-scoped `invitations` table because a founding invite has no
archive yet:

- `id`, `email` (who was invited), `token_hash`, `code_hash` (short code
  shown as fallback, same shape as member invites), `created_by`
  (the owner's account id), `created_at`, `expires_at`, `consumed_at`,
  `consumed_by_account` (nullable), `revoked_at` (nullable).
- RLS enabled, **no policies** — service-role only, like every table.
- Token generation, hashing, normalisation, and TTLs reuse
  `backend/src/services/inviteCodes.ts`, adding a new hash domain
  (e.g. `"founder-token"` / `"founder-code"`) so founding tokens can never
  collide with member-invite tokens. Same TTL discipline: long-lived link
  token (14 days), short-lived typed code (reissued on lookup, like member
  invites).
- Single-use: consumption happens **inside the sign-up transaction** — the
  same atomicity rule migration 020 established. A consumed, expired, or
  revoked token fails sign-up with the same generic error as an unknown one
  (no oracle for guessing valid tokens).

## 3. The invitation page: `/invite/<token>`

Full-screen, warm, personal — this is the first thing a new family ever sees.
"You've been invited to create a memory archive for someone you love."
One primary action: **Begin**, which enters the existing sign-up flow with
the token attached (kept in memory/state, never in a query string beyond the
initial link). An invalid or expired token shows a gentle dead-end with the
code-entry fallback — it never reveals whether the token ever existed.

## 4. Sign-up is gated

`POST /sign-up` gains a required founding token (or normalised code). The
transaction that creates the household also validates and consumes the
invitation; either everything happens or nothing does. Everything downstream
— member invites (`POST /invites`), the join flow, roles, the display — is
untouched.

Tests to add alongside the existing onboarding tests:
- sign-up without a token → rejected, no household created
- sign-up with a consumed/expired/revoked token → same generic rejection
- successful sign-up marks the invitation consumed atomically
- a founding token cannot be used on the member-join endpoints and vice versa

## 5. Requesting an invitation

- New table `invite_requests` (same migration): `id`, `email`,
  `created_at`, `status` (`pending` / `invited` / `dismissed`),
  `handled_at`. RLS enabled, no policies.
- New public endpoint `POST /onboarding/request-invite`, behind the existing
  `publicLimiter`. It always answers the same success message whether the
  email is new, duplicate, or already a member — the same anti-enumeration
  discipline as `verify-email/send` (M19). Duplicates are silently collapsed.
- No promises in the confirmation copy beyond "we'll be in touch."

## 6. The owner page: `/owner`

A platform-level surface, above installations — Recall's first.

- **Who:** `accounts.platform_owner boolean not null default false`, added in
  the same migration. Set manually via SQL; there is no UI to grant it. A new
  `requirePlatformOwner` guard follows the `requireRole` pattern: the cookie
  is a claim, the account row re-read per request is the truth.
- **What:** one page, two lists and one field:
  - pending invite requests, each with **Invite** and **Dismiss**;
  - outstanding founding invitations with state (sent / consumed / expired)
    and a **Revoke** action;
  - a free email field to invite someone directly — the door-to-door path:
    open `/owner` on a phone, type an email, the invitation is sent before
    you leave the doorstep.
- **Invite** mints a founding invitation and sends the email through the
  existing mail service (`backend/src/services/email.ts`), then marks the
  request `invited`.
- Not linked from any navigation, same as `/admin`. All `/owner` API routes
  live under a new `backend/src/routes/owner.ts` and return 404-shaped
  denials for non-owners.

## 7. Paid eventually, free today — the seams

Nothing billable is built. The design leaves exactly three seams so a
paywall (order of ~15 €/month, price undecided, pending the incubator
conversation) can attach later without rework:

- **The household is the billing unit.** A future `subscriptions` concern
  references the archive/installation that sign-up creates; roles, member
  invites, and the display never touch it.
- **The founding invitation is the trial-start point.** An invite can later
  carry terms ("first three months included") without changing the flow,
  because it already gates entry.
- **Public copy is price-silent**, so nothing is walked back when pricing
  appears, and "request an invitation" reads naturally as a waitlist later.

## Out of scope

- Any billing, pricing, or plan code.
- Marketing content beyond the landing page's short introduction.
- The domain / product-name decision — everything here is domain-agnostic.
- Changes to the display, reserved channels, or member-invitation flow.
- Emailing invite requesters anything other than the owner-triggered
  invitation.

## Invariants check

Every new table: RLS on, no policies. Every new endpoint: explicit column
lists (extend `dto.ts`), archive-scoping not applicable (these are
pre-archive or platform-level, which is why `/owner` gets its own explicit
guard rather than falling back to "all archives"). Public endpoints are
rate-limited and enumeration-safe. No Supabase credentials or contact
details reach the browser: the owner page sees requester emails only behind
`requirePlatformOwner`.
