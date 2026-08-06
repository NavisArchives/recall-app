# Question for the advisor — what is an "account" in Recall?

**Status:** open question, nothing decided. No code has been written for this.
**Audience:** a fresh conversation with no context on this codebase.
**Asked by:** Andy, who owns the product decision.

---

## What Recall is

An NFC-triggered memory archive for dementia care. One person — the subject —
sees a French, kiosk-style display on a screen in her living room; she taps a
physical object with an NFC tag and the memory it belongs to appears. Her
family and carers manage the archive from an English web workspace.

Concretely, today, there is one family: Christine (the subject), her son Andy
(admin), and two co-authors, Géraldine and Suzanne.

The product is going to an EU accelerator in ~2 months and needs to onboard a
few real families before then. It should run online — "like Netflix", log in
from anywhere.

## The question in one line

**Should one family share a single account with a handful of profiles inside
it (the Netflix model), or should every contributor have their own account?**

The code currently assumes the second. The product owner wants the first.

## What Andy wants

In his words, cleaned up:

> I don't want people to have a thousand different accounts. One profile, like
> Netflix — you sign up, you have one account, and then you have different
> segments. The account is what's paid for. We can cap them at, say, five.
> Those are the contributors, the creators. They accept, and then they do
> what's needed just by approving with their PIN code.

So:

- **One account per family.** One signup, one thing that gets billed.
- **Up to ~5 profiles inside it** — the subject plus the family members who
  contribute.
- **A profile is entered with a 6-digit PIN**, not a password.
- **The profile count is the pricing tier.**

## What is actually running today (this matters)

This is the part worth reading carefully, because the gap is smaller than it
looks.

Authentication is already two cookies and a PIN:

| | What it proves | Lifetime |
|---|---|---|
| `recall_device` | this machine is a trusted installation of one archive | 30 days |
| `recall_profile` | which person at that machine, and their role | 8h admin/co-author, 1 year subject |

A person picks their face from a profile chooser and types a 6-digit PIN
(argon2-hashed, 5 attempts then a 15-minute lockout). The subject's profile is
deliberately passwordless — the app exists because she cannot reliably recall
things.

**That is already the Netflix model.** One trusted household, profiles inside
it, a PIN per profile.

On top of that sits an account layer added when public signup was built:

- `accounts` — one row per email address
- `archives` — one per family
- `archive_memberships` — a join table: *which account may act in which
  archive, with what role*

**Nothing reads them.** Verified by grep: `archive_memberships` has **zero**
references in the backend source outside tests, and `accounts` is touched in
exactly one file, only during signup. Authorization reads `people.role` and
the two cookies. The account layer is write-only bookkeeping.

So the question is not "should we migrate from one model to another". It is
**"should we finish building the account layer, or delete it?"**

## Why the account layer was built that way

Not arbitrarily. It buys three things:

1. **A carer who helps two families.** A professional carer, or a daughter
   caring for both parents in separate archives, is one human with one login
   and two memberships. Under one-account-per-family she needs two separate
   family passwords.
2. **Revocation without erasure.** Removing someone's *access* without
   deleting them from the family's history — their face stays on the shelf,
   their contributions keep their name, but they cannot sign in.
3. **A way back in.** This is the sharp one, below.

## The problem that forced the question

There is **no remote login at all** today. Signup authenticates the browser by
turning it into a household installation and setting the two cookies. It works
exactly once. When they expire — 30 days for the device, 8 hours for an admin
profile — or the person clears cookies, switches laptop, or opens their phone,
**there is nothing to log in with.** They also cannot sign up again, because
the email is taken.

The archive is real, their memories are in it, and they are locked out. That
is worse than any security bug on the list.

Whatever identity model is chosen has to answer this.

## The genuine tension with the Netflix model

Netflix profiles are a **convenience** layer, not a security boundary. Anyone
holding the account password can enter any profile; the PIN on a kids' profile
stops a child, not an adversary.

Recall's profiles are currently a **security** boundary: a co-author's PIN is
what separates them from an admin profile that can delete every memory in the
archive.

That is fine in a living room, where the realistic threat is a visitor
guessing a few times at a screen you can see. It is a different proposition
over the open internet, where an attacker gets unlimited parallel attempts
against a 6-digit space from anywhere in the world.

**So the real question underneath is:** what is the credential for getting
into the family's archive *from a phone in another city*? If the answer is
"the same 6-digit PIN", that is a meaningfully weaker door than the one on the
living-room device, protecting the same data.

Options, roughly:

- **One family password + PIN per profile.** True Netflix. The password is the
  internet-facing credential; the PIN picks who you are once inside. Cost: the
  password is shared, so removing one person means changing it for everyone.
- **Magic link to the family address + PIN per profile.** No password to
  share or leak; the family's inbox is the door. Cost: every remote login
  needs mail to work.
- **Per-person magic link, one family account behind it.** Each contributor's
  own email opens the same family archive as their own profile. Keeps
  individual revocation *and* one account, one bill. Cost: contributors need
  an email address — which is exactly the constraint that just bit us
  (Géraldine and Suzanne have no email on file, so they currently cannot have
  accounts at all).

## The concrete decisions needed

1. **One account per family, or one per person?** Everything else follows.
2. **Can a contributor exist without an email address?** Géraldine and Suzanne
   do today. They use the kitchen screen and have PINs. Requiring an inbox to
   be a contributor quietly excludes the people closest to the subject.
3. **What is the remote credential** — family password, magic link, passkey,
   or PIN-only? Given the 6-digit answer above.
4. **Does the carer-with-two-families case need to work at launch?** If not,
   the join table can go and come back later if the market demands it.
5. **Is the profile cap (~5) a billing tier or a hard limit?**
6. **Should remote access be allowed to do destructive things at all** —
   deleting a channel from a café laptop — or should destruction require being
   on a trusted household device?

## What we would delete if the Netflix model wins

Cheap, because nothing depends on it yet:

- `archive_memberships` — the join table, and the M12 mission that was going
  to make authorization read it
- the per-person `accounts` notion; one account row per *archive* instead
- the M20 spec's "archive selection" step (an account would have exactly one)

What survives regardless, because it is about the front door and not the
identity model: the signup verification receipt, the single-transaction
household creation, the invitation token hardening, the admin PIN requirement,
and the anti-enumeration work. None of that is wasted.

## What we are not asking

Billing mechanics, plan pricing, or the accelerator pitch. Just: **what is an
account, who holds one, and what do they type to get in from a phone?**
