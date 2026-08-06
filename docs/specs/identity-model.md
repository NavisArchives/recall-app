# Identity model — the Family, its members, and the one trusted device

**Status:** decided 2026-08-06 (Andy). Supersedes the open question in
`identity-model-question.md`.
**Not yet implemented.** This document says what is true when the work is done.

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

- **One-time setup:** signing in with the family password on that machine and
  electing it as the family screen mints the long-lived `recall_device`
  credential and starts the subject's year-long profile session. A family
  member does this once, entering her PIN on her behalf.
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

## Deferred / open

- **Profile cap:** around five, and the cap is the pricing tier — the code
  carries a constant now; the tiers arrive with billing.
- **Destructive actions remotely:** no special device classes. Destruction
  requires an admin profile and PIN re-entry, from anywhere, same as the
  living room.
- **Carer serving two families:** out of scope; if the market demands it,
  it returns as a person known to two families, not as per-person accounts.
- Pricing itself — parked until the incubator conversation.
