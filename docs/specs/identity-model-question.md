# The identity model — decided shape, and the one question left

**Status:** ANSWERED — every question below is decided in
`identity-model.md` (2026-08-06). Kept for the reasoning trail.
**Audience:** a fresh conversation with no context on this codebase.

---

## What Recall is

An NFC-triggered memory archive for dementia care. One person — the subject —
sees a French, kiosk-style display on a screen in her living room; she taps a
physical object with an NFC tag and the memory it belongs to appears. Her
family and carers manage the archive from an English web workspace.

Today there is one family: Christine (the subject), her son Andy (admin), and
two co-authors, Géraldine and Suzanne. It goes to an EU accelerator in ~2
months and needs a few real families on it before then.

## The model, as decided

**One account per family. Like Netflix.** The account is the thing that is
paid for. Inside it live the profiles — the subject, plus the family members
who contribute — capped at around five, and the cap is the pricing tier.

```
Account  (one per family — the subscription, the login, the bill)
   │
   ├── Christine   · subject   · no PIN, by design
   ├── Andy        · admin     · PIN
   ├── Géraldine   · co-author · PIN
   └── Suzanne     · co-author · PIN
```

**How someone becomes a profile:** the admin sends them an invitation link by
email. They open it, choose a PIN, and they are in. That is the only path.

**Therefore a contributor with no email address is simply not signed up yet.**
This was previously written down as a constraint to solve. It is not a
problem — it is the normal state of someone who has not been invited. Géraldine
and Suzanne are exactly this today: faces on the family's shelf, not yet
joined. When Andy has their addresses, he invites them.

**Once in, work is approved with the PIN.** Not a password per person.

## What this deletes

The code was built assuming one account *per person*, with a join table —
`archive_memberships` — deciding which account may act in which archive. That
exists to let one carer help two families, and to revoke access without
deleting someone from a family's history.

Under one-account-per-family, that table answers a question nobody asks.

Deleting it is nearly free **right now**, and the reason is worth stating
plainly: `archive_memberships` is referenced **zero** times in the backend
source outside tests, and `accounts` is touched in exactly one file, only
during signup. Authorization reads the profile cookie and `people.role`.
The account layer is write-only bookkeeping that nothing consults.

It will not stay free. The M12 mission was going to wire authorization into
that table; after that, removing it is surgery.

## What survives, whatever happens

None of the recent security work depends on the identity model — it is all
about the front door:

- signup verification bound to the browser that verified (the receipt)
- the whole household created in one database transaction
- invitation links carrying a 128-bit token, hashed under a server-side pepper
- the founder's admin profile requiring a PIN
- public endpoints refusing to confirm who has an account

## The one real question

**What does someone type to get in from a phone in another city?**

Netflix profiles are a *convenience* layer. Anyone with the account password
can enter any profile; the PIN on a kids' profile stops a child, not an
adversary.

Recall's profiles are currently a *security* layer: a co-author's PIN is what
separates them from an admin profile that can delete every memory in the
archive.

Six digits is a fine door in a living room, where the realistic threat is a
visitor guessing a few times at a screen someone can see, and five wrong
attempts lock the profile for fifteen minutes. It is a different proposition
over the open internet, where an attacker gets unlimited parallel attempts
from anywhere.

So: one family account, one credential to open it — and then PINs to say who
you are inside. What is that credential?

- **A family password.** Truest to Netflix. Simple, familiar. Cost: it is
  shared, so removing one person's access means changing it for everyone.
- **A magic link to the family's address.** Nothing to leak or share, and the
  machinery already exists here — email verification and single-use codes are
  built. Cost: every remote login needs mail to work.
- **A magic link per contributor, one family account behind it.** Each person's
  own inbox opens the same family archive as their own profile. Keeps
  individual revocation *and* one account, one bill. Cost: a contributor needs
  an email address — which the model already requires, since that is how
  invitations arrive.

The third option looks closest to what is described: contributors already
receive an emailed link to join, so re-sending one to *return* is the same
mechanism, and nobody has to remember a password.

### The urgent part

There is **no remote login at all** today. Signup authenticates the browser by
turning it into a household installation and setting two cookies. It works
exactly once. When they expire — 30 days for the device, 8 hours for an admin
profile — or the person clears cookies, switches laptop, or opens their phone,
there is nothing to log in with. They cannot sign up again either: the email is
taken.

The archive is real, their memories are in it, and they are locked out. That is
worse than any security bug on the list, and it is what makes this decision
urgent rather than academic.

## A consequence found while writing this

Under this model the admin puts a face on the shelf first and invites that
person afterwards. The code does not connect the two.

An invitation carries a name and an email, but **no reference to the profile
already on the shelf**, and accepting one always inserts a *new* `people` row.
So inviting Géraldine — who already exists as a contributor with a PIN — would
give her a second profile, and the family would see two Géraldines.

The fix is small and belongs with this decision rather than before it: an
invitation should optionally carry the profile it is for, and accepting it
should claim that profile rather than create another.

## Secondary questions

1. Is the ~5 profile cap a billing tier or a hard limit?
2. Should remote access be able to do destructive things — deleting a channel
   from a café laptop — or should destruction require a trusted household
   device?
3. Does the carer-who-helps-two-families case need to work at launch? If not,
   the join table goes now and can return if the market asks for it.

## What is not being asked

Billing mechanics, pricing, or the accelerator pitch. Just: **one family
account containing profiles — what opens it from a phone?**
