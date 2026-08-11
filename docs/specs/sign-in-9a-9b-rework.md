# Rework brief — frames 9a (family sign-in) and 9b (password reset sent)

For the designer. Written against the build as it stands on 10 August 2026.

The two frames are a real improvement on what we have: the current sign-in page
is one column of black with everything stacked in the middle, and splitting it —
what Recall is on the left, the form in a card on the right — is the right move.
"Forgotten it?" sitting on the password label instead of floating under the field
is right. 9b's shape is right: headline, one-line result, the facts as chips, the
consequence in its own bordered block instead of a grey paragraph, and a resend
timer instead of a dead end.

What follows is only the parts that need changing, and why. Most of it is because
the screen is showing information it cannot actually have, or offering doors that
do not need to be on this screen.

---

## 1. Cut "Christine's archive · 8 contributors" and the three avatars

**This one is not a taste question — the screen cannot know this.**

The sign-in page is the public front door. Anyone on the internet can open it.
At the moment it draws, nobody has typed anything and nothing has identified the
visitor, so Recall does not know which family this is. It cannot know it is
Christine's archive, and it cannot know there are eight contributors.

There is a second reason, and it is the more important one. Recall is used by
families caring for someone with dementia. Whether a particular person has an
archive with us is exactly the kind of fact that must not be shown to a stranger.
The rest of the sign-in flow is already careful about this — the password reset
never says whether an address belongs to a family, which is why 9b reads "If that
address belongs to a family" rather than "we've sent it". Naming Christine and
counting her family on the public door contradicts that care.

**What we want instead:** the owner's suggestion is the right shape — a fact
about Recall rather than about a family. Something like:

> 18 families are keeping an archive.

One line, quiet, no faces. It does the same job the avatars were doing (this is
real, other people are here) without claiming to know who is at the keyboard.

**Two conditions on that number.**

- It has to be a real count, taken from the database at page load. We have a firm
  rule that we do not ship plausible-looking numbers; a hardcoded "18" is worse
  than no line at all. This count does not exist yet, so it is a small piece of
  work, not a copy change.
- It has to read well when the number is small. Early on it may say "3 families",
  which does not reassure anybody. Please draw the version where the line is
  simply absent, and treat the number as an enhancement rather than as part of
  the composition. If the layout falls apart without it, the layout is leaning on
  it too hard.

**Worth considering:** this kind of line may belong on the landing page, which is
where someone deciding about Recall is standing, rather than on the sign-in page,
where they have already decided and just want to get in.

---

## 2. Move "Moving Recall to this screen? Email the family a setup link" off this page

The idea is sound and the ceremony is real — it is how a family moves the display
to a new screen when the old one has broken or been replaced. It should keep
existing. It should not be on the public sign-in page.

Two reasons:

- We have a rule from earlier work that setup lives *behind* sign-in, never in
  front of it. Anything that changes which screen is the family's display is a
  decision for somebody the archive has already recognised.
- It is a once-in-a-few-years action sitting permanently on a screen people use
  every day. It costs a line of attention every single time, to serve a moment
  that almost never happens.

**What we want instead:** the family signs in as normal, and the option to make
*this* machine the family screen lives in the profile chooser, on the screen
after sign-in. Please draw it there.

**One thing to be careful about, because it caused a problem before.** This page
is currently the only place in the whole product that can *request* the setup
email. If it simply disappears from here without appearing somewhere else, the
ceremony becomes a page you can only reach if you are already holding a link to
it. So this is a move, not a deletion, and the destination has to be drawn before
the source is removed.

---

## 3. Cut "Invited by a family member? Use the code from your email"

The owner's instinct is right, and the reason is worth stating precisely, because
it is not that the flow is wrong — it is that this door is not a sign-in.

Here is what the invite code actually does today. A family member is invited. The
email carries a code. They enter the code once, choose a 6-digit PIN, confirm
their name, and the archive creates them as a person. That is the whole use of
the code — it is spent on first use and never works again.

From then on they sign in exactly like everybody else: the family email, the
family password, then they pick their own profile and enter their PIN. Which is
what the owner means by "even family members have to log in".

So the footer of the permanent front door is advertising a one-time ceremony that
each person performs once and never again. It also invites a misreading that we
should expect: someone who joined last month, faced with "sign in" and "use the
code from your email", may reasonably reach for the code, because that is the
thing they remember doing.

**What we want instead:** the invitation email carries the link. Someone who has
been invited arrives by clicking it and lands directly in the join flow. The
sign-in page does not need to mention it at all.

**Please keep in the drawing:** a short line on the join screen itself for the
person who has already joined and has come back to the link by mistake —
something that sends them to the ordinary sign-in rather than leaving them
staring at a code that no longer works.

---

## 4. What the footer of 9a should actually hold

Cutting both side doors leaves the footer nearly empty, which is correct. The
sign-in page should carry one action and nothing that competes with it.

What remains is:

- **"Need help? recall.family/help"** — already in the top right of both frames.
  Keep it.

Please draw 9a with the footer line gone entirely, so we can see whether the card
sits right without it, rather than leaving a rule and an empty band.

---

## 5. One correction in 9b, and it is a factual one

> **Updated 10 August 2026, after the build changed underneath this section.**
> When I first wrote this, the sentence below was false because the code did not
> do what it promised. That has since been fixed and verified. The sentence is
> still wrong, but for a *different and smaller* reason — so the remedy has
> changed too. The three paragraphs that follow replace what was here before.

The bordered warning currently reads:

> **A new password signs everyone out**
> Everywhere — including a device the family no longer has. The memories are
> untouched.

"The memories are untouched" is correct. "A new password signs everyone out" is
now correct too — as of two fixes that have both landed and been verified, a
password reset (`865304d`) and the "sign out everywhere" button (`d2f5760`) end
every phone, laptop and browser, not just the browser sessions they used to end.

**What is still not true is "a device the family no longer has" — and this part
will not be fixed, because it is deliberate.** The family's own screen, the one
in Christine's room, is exempt on purpose: a reset must never blank her display.
So if the device the family no longer has *is* that screen — left in a room she
has moved out of, or gone with the person who left — a reset does not reclaim
it. It can still show her memories. It can no longer change anything, because
the management side is not exempt. Reclaiming the screen is a different action
("replace the screen", in Settings).

**Correcting my earlier note, in case it was quoted anywhere:** I previously said
a departed member's phone would keep working "for a year". That was wrong. An
administrator's or contributor's session is **about eight hours**; the year-long
one is Christine's own on the trusted screen — the session we deliberately keep.

**So please draw the block like this.** Not the short version I asked for last
time, and not the original either — this one is true in both directions and it
tells the reader the one thing they need to do next:

> **A new password signs everyone out**
> Everyone signs in again — every phone, laptop and browser. Christine's screen
> keeps playing. If the family screen itself is gone, replace it in Settings.

Three reasons this wording rather than the shorter one. It keeps the reassurance
that matters most to a family whose situation has changed. It removes a real
fear — an administrator resetting the password in a panic currently has no way
to know whether they have just blanked Christine's television. And it points at
the action that actually solves the lost-screen case, which the original
sentence quietly implied was already handled.

The same wording should govern the shipped code, not only the frame. Two screens
carry this text today — the "check your inbox" screen and the "new password is
set" screen — and **the second one still carries the old sentence on `main`**.
That is the more important of the two, because it is read *after* the reset,
when the reader is deciding whether anything is left to do.

---

## 6. Small things, no rework needed

- **"One archive, one family key."** Keep exactly as it is. It explains the whole
  model in five words and it is the best thing on the page.
- **"Profiles and PINs come after this — the family key only opens the door."**
  Keep. It answers the question the headline raises, in the place the question
  occurs.
- **"Works once · expires in 30 minutes"** on 9b is accurate — 30 minutes is the
  real window in the code.
- **The resend timer** ("Nothing arrived? Send it again in 0:42") is right, and
  the countdown rather than a disabled button is the right call.
- **9b never says whether the address exists.** This is deliberate and important.
  Please keep it that way in any revision, however unhelpful it feels — it is the
  same care that item 1 above is asking for.

---

## Summary of what changes

| Frame | Change |
|---|---|
| 9a | Remove the avatar row and "Christine's archive · 8 contributors" |
| 9a | Add a quiet, real count of families — and a version of the page without it |
| 9a | Remove "Email the family a setup link"; draw it in the profile chooser instead |
| 9a | Remove "Use the code from your email" entirely |
| 9a | Draw the footer with no side doors at all |
| 9b | Reword the consequence block — see §5. The build is fixed; the clause is still wrong because her screen is deliberately exempt, so it needs new words, not deletion |

Everything else in both frames can go ahead as drawn.
