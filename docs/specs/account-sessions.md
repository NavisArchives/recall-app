# Spec — Account login and membership authorization

**Covers:** M20 (a real account login) and M12 (membership-based authorization)
**Status:** proposed, not agreed. Nothing here is built.
**Written because:** M20 says explicitly that it is a project, not a fix, and
must not be executed from its brief. M12 decides what a session may do; M20
decides how a session begins. They are one design.

---

## The failure this prevents

Signup authenticates a browser by turning it into a household installation: a
`web-<random>` row in `installations`, a device cookie, a profile cookie. It
works exactly once.

When those cookies expire — 30 days for the device, 8 hours for an admin
profile — or the person clears them, switches laptop, or opens their phone,
**the account cannot be used again.** There is nothing to log in *with*. And
they cannot sign up again: the address is taken.

The archive is real. Their memories are in it. They are locked out.

That is worse than a vulnerability, and it is the thing this spec exists to
make impossible.

## The constraint that shapes everything

**Christine's screen must not change.** It authenticates as an installation
with no account, and it must keep working untouched at every step of this
work — including the step where the web-installation shim is retired. Any
design that requires her display to log in is wrong, whatever else it gets
right.

Settle this before writing code: the display path has no account, and never
acquires one.

---

## Two session kinds, deliberately separate

| | Installation session | Account session |
|---|---|---|
| **Answers** | is this machine in the home? | who is at the keyboard, anywhere? |
| **Lifetime** | 30 days, renewed silently | short, with refresh |
| **Revocation** | delete the installation (M06) | server-side, immediate |
| **Cookie** | `recall_device` | new, separate |
| **Exists today** | yes, and is right | no |

They must not share a cookie or a lifetime. A browser in a café is not a
household installation; treating it as one is what makes a laptop left open a
trusted family device for thirty days.

Management accepts **either**, but knows which it has.

## The credential — decide this first

Three candidates. This is the decision that sets the size of the work.

**Passkeys.** Strongest, and the best fit for a family product: no password to
forget, no reset flow to attack, and the phone-as-authenticator model is one
that carers already understand from banking. Cost: a WebAuthn implementation,
a recovery path for a lost device, and browser support caveats worth checking
against the actual family devices.

**Magic link.** Least work, no password storage, and the mechanics already
exist here — `email_verifications` and the M14 receipt are 90% of it. Cost:
every login needs the inbox, which is slow and fails when mail does; and the
link is a bearer token in a mailbox.

**Password.** Familiar to everyone. Cost: `argon2` (already a dependency,
`pins.ts` shows the house pattern), a reset flow, breach handling, and the
knowledge that a family will reuse a password they used elsewhere.

**Recommendation:** magic link first, passkeys second, both eventually — the
link is the recovery path for a lost passkey, so building it first is not
throwaway work. A password is the option this product can most afford to skip.

## Sequence

1. **Credential decided** and written down here.
2. **`account_sessions` table** — server-side, so revocation is immediate. This
   is M06's principle for devices, extended to accounts. Row per session:
   account, issued, last seen, expires, revoked, user agent.
3. **Login, logout, sign out everywhere, recovery.**
4. **Archive selection** when an account has more than one membership — a
   carer helping two families is the normal case this must not fumble.
5. **Suspension enforced at session validation**, not at login only.
6. **Retire the web-installation shim** from signup, last, once there is a way
   back in without it.

## M12 — what the session is allowed to do

Authorization reads `people.role` today. It should read `archive_memberships`,
because that is the row that says *this account may act in this archive*, and
it is the row an admin can revoke.

The two are separate facts that currently share one column:

- **`people.role`** — who this person is on the family's shelf. Survives even
  when nobody can log in as them. Christine has a `people` row and will never
  have an account.
- **`archive_memberships.role`** — what this account may do here. Revocable
  without deleting the person from the family's history.

`requireRole()` re-reads the person on every protected request, which is the
right instinct; it should re-read the **membership** instead, joining to the
person for display. The device path keeps working because an installation
session carries an archive and no account.

Migration shape: memberships already exist and are written by signup and join.
The work is (a) backfilling memberships for archives that predate them,
(b) switching the middleware, (c) making `people.role` advisory for display.

**Known gap, now partly closed.** Christine's archive predated the accounts
table: no owner, no memberships. `backend/scripts/adopt-archive.mjs` has since
given it an owner account and an admin membership for Andy, so the founder
would survive the switch. Two contributors would not:

| Person | Role | Account | Membership |
|---|---|---|---|
| Andy | admin | yes | **yes** |
| Géraldine | co_author | no — no email on file | **no** |
| Suzanne | co_author | no — no email on file | **no** |
| Christine | user | no, by design | no, by design |

`archive_memberships.account_id` is `not null` and `accounts.email` is
`not null`, so neither co-author can have a membership until somebody supplies
a real address. **This is the decision M12 must make before it switches the
middleware**, and it is a product question, not a technical one:

- **(a) Invite them properly.** Andy sends each an invitation; joining creates
  the account and the membership. Correct, and it costs two emails — but it
  means a contributor cannot exist without an inbox, which is a real constraint
  for an elderly neighbour who helps at the kitchen screen.
- **(b) Allow profile-only members.** Make `account_id` nullable so a
  membership can describe someone who only ever appears at the family's
  screen, authenticated by device + PIN and never remotely. This keeps the
  kiosk model honest, and is the option that matches how Géraldine and Suzanne
  actually use Recall today.

**Recommendation: (b), with (a) available.** The product's whole premise is a
screen in a living room; requiring an email address to be a contributor
quietly excludes the people closest to the subject. Until this is decided, do
not switch `requireRole()` to read memberships.

## Acceptance

The minimum bar, and the one that matters:

> **Sign up, clear all cookies, and get back in.**

That is impossible today. Everything else here is in service of it.

Also required:
- Account sessions are server-side and revocable immediately.
- Recovery works without support intervention.
- Suspension takes effect on the next request.
- An account with several archives can choose between them.
- Signup no longer fabricates an installation for a browser.
- **The display path is unaffected** — verified on the real kiosk flow, not
  by reasoning.
- Cross-archive tests from M02 stay green throughout.

## Out of scope

Billing and plan tiers.

## Open questions

1. Which credential? Nothing below this line can be estimated until it is
   answered.
2. Does an account session alone grant management, or must a device also be
   trusted for destructive actions? (Deleting every memory from a café laptop
   is a real scenario.)
3. What happens to a `people` row when its membership is revoked — does the
   face stay on the shelf? (Recommendation: yes. The person was part of the
   family's history; revoking access is not erasing them.)
4. How does a founder who loses everything — device, inbox, phone — get back?
   Every recovery chain ends somewhere; write down where.
