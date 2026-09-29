# Identity model — the Family, its members, and the one trusted device

**Status:** decided 2026-08-06 (Andy). Supersedes the open question in
`identity-model-question.md`.
**Partially implemented** (as of 2026-08-10). The core corridor is live:
family password → chooser → PIN (`backend/src/routes/family.ts`, M111), the
two-stage session with elevation enforced at every archive route, password
recovery as one transaction (037), the trusted-device replacement ceremony
(M117), and sign-in key eviction (M116). Still open on the mission board:
the F44 finishing set (M133–M141 — final one-login page, screen-password
credential, 30/60/90-day device sessions, renewal, claim flow, join deep
links) and platform-owner rescue (M130). Where this document and the code
disagree, read the mission board before trusting either.

## The decision in one line

One **Family** account (email + password + subscription), **member profiles**
inside it entered by PIN — everyone has a PIN, including the subject — and
**exactly one trusted device per family**, which is the only place the
subject's profile exists.

Per-person accounts are rejected. The unused account-membership layer is
deleted.

## Level 1 — the Family

One row per family (the existing `accounts` table, repurposed: one per
archive, not one per person):

- one **email** — the recovery root: it owns the subscription, can reset the
  family password and any member's PIN, and can re-run the trusted-device
  setup. If everyone forgets everything, this inbox saves the day.
- one **password** — the internet-facing credential. Argon2-hashed like the
  PINs, with the same server-side attempt limiting and lockout discipline.
  Logging in with it from anywhere opens the **profile chooser**, nothing
  more.
- one **subscription** (future — the billing seam from the front-door spec
  attaches here).

The word "account" never appears in the UI. It is **Family** everywhere:
*Family Settings*, *Family Members*, *Family Plan*. Recall reads as a home,
not software.

## Level 2 — Members (profiles)

Faces on a chooser, a role per person (`user` / `admin` / `co_author` /
viewer). A profile exists in one of three states:

- **The subject** — lives only on the trusted device (below).
- **A shelf member** — a face the admin put on the shelf, with a PIN that
  works on the family screen, exactly like Géraldine and Suzanne today. Not
  signed up yet; cannot log in remotely.
- **A joined member** — accepted an **email invitation**. That is the only
  path to remote access: open the link, claim your profile, confirm or choose
  your PIN. From then on the family password + their PIN works from anywhere.

**An invitation claims the existing shelf profile — it never creates a
second one.** (Bug found while deciding this: today an invitation always
inserts a new `people` row, so inviting Géraldine would produce two
Géraldines. The invitation must carry the profile it is for.)

Removing a member deletes their profile — no account deletion, no email
recovery, no transfer; their name stays on their past contributions. The
removal confirmation offers **"Change the family password now?"** — one
click — because a departed member still knows the shared password.

## Level 3 — PINs

Every member has a 6-digit PIN, **including the subject**. Hers is not a
memory burden — she never types it day to day (see the trusted device below);
it exists so that nobody else can enter her profile and act as her. Activity
attribution stays honest: if it happened as Christine, it was Christine.

A PIN only ever works *after* the family password (or on the trusted device).
It is never an internet-facing credential on its own. Existing hashing,
5-attempts-then-lockout, and admin-PIN-for-destructive-actions rules all
survive unchanged.

## The one trusted device

Each family has **exactly one** trusted device — the subject's screen in the
living room.

- **One-time setup:** on that machine, the family password **plus an admin's
  PIN** (an admin of this family chooses their face and types it) elects it
  as the family screen, mints the long-lived `recall_device` credential and
  starts the subject's year-long profile session. The password alone no
  longer pairs a screen (29 Sep 2026 review, access-2), and the family email
  is told each time a screen is paired. A family whose admins have no PIN
  yet uses the emailed replacement ceremony instead.
- **Exclusive:** while a trusted device exists, no other device can become
  one. Replacing it (new TV, lost tablet) is an explicit ceremony gated by
  the family email, and minting the new credential revokes the old one.
- **The subject's profile exists only there.** From any other browser, her
  face is not on the chooser and her PIN opens nothing. Her whole world is
  one physical place; everyone else's world is anywhere.
- The kiosk display, NFC behavior, reserved channels, and the no-scroll rule
  are untouched — this is the same `recall_device` cookie the display already
  runs on, given a sharper meaning: **one per family**.

## Signing in, concretely

The aunt wants to add a photo:

1. Andy invites her once: she opens the emailed link, claims her face,
   chooses her PIN. (First time only.)
2. From then on: **Sign in**, family password, tap her face, her PIN. Done.

No per-person account, no password of her own to manage. An admin or
co-author session from an unknown browser is the same 8-hour
`recall_profile` it is today; the 1-year session remains exclusive to the
subject on the trusted device.

## Revocation & recovery, concretely

| Situation | Answer |
|---|---|
| Member leaves the family | Delete their profile; accept the offered password change |
| Member forgot their PIN | Family email resets it |
| Family password forgotten | Family email resets it |
| Trusted device lost/replaced | Family-email ceremony mints a new one, revoking the old |
| Someone holds an old password | Profile chooser + PINs stop them; rotation closes the door |

## What gets deleted

Cheap, verified unused (see the question doc):

- `archive_memberships` and the plan to make authorization read it (M12)
- per-person `accounts` — the table becomes one row per family
- the M20 "archive selection" step (a family login has exactly one archive)

What survives untouched: signup receipt, single-transaction household
creation, invitation-token hardening, anti-enumeration discipline, and
`requireRole()`'s database-is-truth pattern — the family session is a claim,
the rows are the truth.

## Interaction with the front-door spec

`front-door-and-founding-invitations.md` is amended by this decision:

- A founding invitation now leads to creating a **Family**: email, password,
  first member profile, archive — one transaction, as before.
- The `platform_owner` flag sits on Andy's *family* account row.
- The landing page's **Sign in** is the family-password login.
- `/` still routes by device session: the one trusted device sees the kiosk;
  everyone else sees the landing page.

## Security and implementation rules

This section is normative. A coder implementing this model **must** follow
these rules. If a requested feature conflicts with them, stop and resolve the
conflict in the specification before writing code. Do not weaken a rule merely
to make an existing screen or API easier to reuse.

### Default-deny and family isolation

- Every endpoint is private by default. Only health checks, signup, password
  recovery and invitation redemption may be public, and those public routes
  return the minimum information required for their purpose.
- Frontend route guards are user experience only. Every API route independently
  authenticates the request and authorizes the exact action on the exact row.
- Every family-owned `select`, `insert`, `update` and `delete` includes the
  authenticated family's `archive_id`. Looking up a row by UUID alone is never
  sufficient authorization.
- The database enforces the same boundary with non-null `archive_id` columns,
  per-family uniqueness and composite foreign keys. A channel, person, media
  file, mission, invitation or NFC card must not reference a row belonging to
  another family, even if application validation fails.
- A cross-family identifier returns `404` or a generic refusal. It must never
  confirm that the other family's row exists.
- The Supabase service-role key remains server-only. It must never appear in
  frontend code, browser storage, logs, URLs or generated artifacts. RLS stays
  enabled as defense in depth even though the backend normally uses the service
  role.

### Family password

- The family password is handled only over HTTPS and stored only as an
  Argon2id hash using reviewed memory/time parameters. Never store, email,
  log or return the plaintext password.
- Password length is measured after sensible Unicode normalization. Permit
  password managers and long passphrases; do not impose composition rules that
  encourage predictable substitutions. Check new passwords against a breached-
  password service without disclosing the full password.
- Login, recovery and password-change responses do not reveal whether a family
  email exists. Apply shared, server-side rate limits by IP and by normalized
  email/family—not process-local counters alone.
- Password recovery uses a high-entropy, single-use, purpose-bound, short-lived
  token stored only as a keyed hash. Consuming it and changing the credential
  is atomic. A successful reset revokes every existing remote family session.
- Changing the family password rotates the session version and invalidates old
  credentials immediately. Knowing an old password must never remain useful
  until a cookie naturally expires.

### Member PINs

- PINs are six digits, generated or chosen through a cryptographically secure
  path and stored only as Argon2id hashes. Plaintext PINs are shown once and
  never recoverable.
- A PIN is accepted only after a valid family session or on the one trusted
  device. There is no public “PIN login” endpoint.
- Five failed attempts trigger the defined lockout. Attempt counters and
  lockouts are updated atomically and scoped to the family and profile.
  Distributed attempts must be limited through shared database/Redis state.
- PIN reset is restricted to an authenticated family administrator and should
  require recent re-authentication with the family password. Resetting a PIN
  revokes active sessions for that profile.
- Destructive actions require an admin role plus recent PIN re-entry. The
  re-authentication proof is short-lived, single-purpose and server-validated;
  a boolean sent by the browser is not proof.

### Sessions and cookies

- Remote family and profile sessions are server-side, opaque and immediately
  revocable. Cookies contain a random session identifier, not the authoritative
  role, family or authorization state.
- On every protected request the server checks that the family, member,
  session and role are still active. Deletion, suspension, role changes,
  password changes and explicit sign-out take effect on the next request.
- Cookies use `HttpOnly`, `Secure` in production, the narrowest practical
  `Path`, and an intentional `SameSite` policy. State-changing requests also
  enforce trusted origins and CSRF protection; CORS is not CSRF protection.
- Rotate the session identifier after login, profile selection, privilege
  elevation and recovery to prevent session fixation. Do not place session or
  invitation secrets in `localStorage`.
- Remote admin/co-author sessions expire after the specified eight hours and
  may have a shorter idle timeout. The subject's long session is allowed only
  on the trusted device.
- “Sign out everywhere” and family-password rotation revoke all remote
  sessions. Security events record creation, use and revocation without
  recording credentials.

### The trusted device

- Pairing needs the family password and the PIN of an active admin of that
  family (a wrong PIN counts against that admin's lockout), and mails the
  family's stored address afterwards (`/api/family/pair-screen`, 064).
- The one-device rule is enforced by a database constraint/transaction, not by
  checking in the UI. Concurrent pairing attempts must result in exactly one
  active trusted device.
- The device credential is high entropy, stored server-side as a hash or opaque
  revocable session, scoped to one family and one device, and rotated during
  replacement. A signed token that remains valid after the installation is
  revoked is not acceptable.
- Replacing the device is a deliberate recovery ceremony requiring proof sent
  to the family email and recent family authentication. Creating the new
  device and revoking the old one is atomic.
- The trusted device may cache only its own family's media. Offline indexes and
  snapshots include `archive_id`; deletion creates a tombstone and purges the
  browser cache, local media cache and lookup index. An outage must never make
  authorization less strict or expose another family's media.
- A normal cloud API process never prefetches customer media. Prefetch is
  enabled only in an explicitly configured kiosk process bound to one archive.

### Invitations and joined profiles

- An invitation references the existing shelf profile it claims. Acceptance
  updates that profile; it must never insert a duplicate person.
- Email links use at least 128 bits of randomness. Manual short codes are a
  fallback with a much shorter expiry, strict shared attempt limits and
  temporary lockout. All lookup secrets are stored as purpose-separated HMACs
  under a server-side pepper.
- Invitation lookup returns only the minimum recognition information. It does
  not disclose a legal name, birth date, residence, diagnosis, contact data or
  whether an unrelated email has a Recall family.
- Acceptance is a single database transaction that rechecks expiry,
  revocation, intended family, intended email and intended profile while
  consuming the invitation. It is idempotent and safe under concurrent use.
- Sending, resending, revoking and accepting invitations produces security
  audit events. Logs contain invitation IDs/fingerprints, never raw tokens or
  codes.

### Authorization and data exposure

- Roles are read from current database state on every protected request; a
  role copied into a long-lived cookie is never the source of truth.
- Central policy functions define permissions such as `canViewChannel`,
  `canEditChannel`, `canManageMembers`, `canDeleteArchive` and
  `canAccessMedia`. Routes do not invent slightly different role checks.
- Contact details, recovery state, lockout state and security metadata are
  selected only for authorized administrators. The subject display never
  receives them.
- The platform owner sees information, never content (owner decision,
  2026-08-06): platform-level surfaces select counts, sizes, statuses and
  timestamps only, and the platform-owner role has no route to any family's
  media, channel titles, member names or memories anywhere in the product.
  Support access beyond that, if ever wanted, is a separate deliberate
  decision with consent language.
- Media delivery authenticates the device/session and checks the media's family
  and channel visibility before serving bytes. Personal media uses private
  caching; shared/public immutable cache headers are forbidden.
- Permanent deletion is a tracked, retryable workflow covering database rows,
  object storage, derivatives, local kiosk caches, lookup indexes and retained
  backups according to the published retention policy. Do not report deletion
  complete while a required store failed.

### Transactions, validation and secrets

- Signup, recovery, trusted-device replacement, invitation acceptance,
  channel-access replacement and other multi-row security operations are
  transactional. Hand-written best-effort rollback is not a transaction.
- Public/database RPC functions use `SECURITY DEFINER` only when necessary,
  set a safe fixed `search_path`, revoke execution from `PUBLIC`, `anon` and
  ordinary authenticated roles, and explicitly grant execution only to the
  backend role that needs it. Migrations test both the denial and the required
  service-role grant.
- Validate request bodies with shared schemas: types, length limits, UUIDs,
  dates, enums and unexpected fields. Validate authorization after loading the
  resource inside the family boundary.
- Secrets come from a managed secret store in production, never defaults in
  source. `SESSION_SECRET`, code pepper, email credentials and service-role
  keys are independent and rotatable. CI performs secret and dependency
  scanning.
- Do not log passwords, PINs, raw recovery/invitation tokens, cookies, full
  authorization headers or private media URLs. Production logs are structured,
  correlated and redacted.

### Required tests and release gate

- Maintain adversarial tests with two families. For every resource and HTTP
  verb, prove that a fully authenticated Family A caller cannot read or mutate
  Family B data, including through joins, media fallback and background jobs.
- Test password/PIN lockout, session fixation, immediate revocation, CSRF,
  invitation replay and races, recovery replay, device-replacement races,
  deletion tombstones and offline behavior.
- Route mocks are not enough for security-critical database behavior. Run
  migrations and end-to-end signup, recovery, invitation, login and device
  replacement against an isolated Supabase staging project.
- A release requires clean TypeScript builds, all tests passing, no unresolved
  migration checks, reviewed dependency advisories, backup/restore evidence
  and a documented rollback plan.
- Never mark this identity model complete merely because the happy-path UI
  works. The acceptance test is: sign up, clear every cookie, sign back in,
  select only an allowed profile, revoke that session/device, and verify the
  very next request is refused—without affecting the subject's real kiosk.

## Deferred / open

- **Profile cap:** around five, and the cap is the pricing tier — the code
  carries a constant now; the tiers arrive with billing.
- **Destructive actions remotely:** no special device classes. Destruction
  requires an admin profile and PIN re-entry, from anywhere, same as the
  living room.
- **Carer serving two families:** out of scope; if the market demands it,
  it returns as a person known to two families, not as per-person accounts.
- Pricing itself — parked until the incubator conversation.
