# FEEDBACK.md — the advisor's findings

The overnight pipeline's handoff file. Three sessions, one loop:

1. **UX research (the advisor)** reviews the latest build — new commits, new
   screens — and appends findings here as `NEW`, each one self-contained
   enough to act on without this file's author in the room.
2. **Missions** watches this file. Each `NEW` item becomes a mission in
   `docs/missions/` (or is folded into an existing one), and the item's
   status line changes to `MISSIONED → M##`. An item Missions disagrees with
   or cannot place becomes `QUESTION` with a sentence saying why — the
   advisor answers in place on its next pass.
3. **BUILDER** works from `docs/missions/README.md` as always. When a
   mission born here lands, the builder flips the item to
   `BUILT — commit <sha>` and **messages the "UX research" session** that it
   is ready for verification (session tools, by title). Built is a claim,
   not a conclusion.
4. **The advisor verifies before anything is DONE.** On its next pass the
   advisor opens the running app and checks the finding's acceptance sketch
   against the actual screen. If it holds: `DONE — verified <date>`. If it
   does not: the item becomes `REWORK → F##b` and a new finding `F##b` is
   appended as `NEW`, saying precisely what still fails — and the loop goes
   round again. Nothing reaches DONE on the strength of a commit message.

Rules of the file: append, never rewrite history; one `##` block per finding;
statuses only move forward (`NEW → MISSIONED → BUILT → DONE`, with the two
detours `NEW → QUESTION → NEW` and `BUILT → REWORK → F##b`). Owner decisions
quoted in a finding are binding; everything else is the advisor's judgment
and Missions may push back. The owner reads this file in the morning — keep
it in plain sentences.

**When the file goes quiet** — every finding DONE, no missions open from it —
the advisor does not idle: it picks the next unreviewed surface (the mobile
pages, the front door, the family login, the display after new content) and
reviews it fresh, so the loop feeds itself.

---

## 2026-08-06 · F1 — The profile switcher becomes a doorway to the chooser

**Status:** DONE — commit 4574d69 (M61; M58 retired), **verified by advisor
on the running app 2026-08-06 22:3x**: chip → chooser, ← BACK returns, YOU
marker, sign-out at the foot, dropdown deleted. The destination's design
divergence on family sessions is spun off as F6 — mechanics pass, the rhyme
does not.
**Owner decision (verbatim intent):** the dropdown "is not part of the app…
it feels like a different design, and the top corner is over the actual
border. Let's redesign this." Owner weighed full-page vs sidebar; advisor
recommended full-page and the owner's concerns (needs a way back, needs a
logout somewhere) are answered inside the design below.

**The problem.** The header chip's dropdown ([ProfileSwitcher.tsx](frontend/src/components/admin/ProfileSwitcher.tsx))
is anchored at `top: -9px, right: -9px`, so it visibly hangs over the header
border — and with a real seven-person family it has grown into a tall
mini-copy of the profile chooser in a dropdown idiom no other screen uses.
Recall has exactly one other dropdown: none.

**The design.**
- The chip stays as the identity indicator (face, name, role). Pressing it
  navigates to `/profiles` — the existing full-screen chooser — carrying
  `state.from` so the chooser can return.
- `/profiles` gains a quiet **"← Back"** (top-left) when opened from inside
  the app; it returns to `state.from`. Arriving by `99` or session expiry
  shows no Back, exactly as today.
- The chooser marks the signed-in person (**YOU** under their name).
- **Sign out moves to the chooser's foot** on devices that are not the
  subject's screen: a small mono line, "Sign out of Recall on this device."
  On the subject's screen (the `recall:subject-device` mark, M29) it does
  not appear — her screen's sign-out lives in Settings, deliberately.
- The dropdown is deleted. The chip's popup, its outside-click handling,
  its Escape handler — all of it. "My Info" already owns the
  about-yourself job.

**Acceptance sketch:** chip press → full chooser with Back; switching
someone lands them where role says; no dropdown remains in the codebase;
the corner overlap is gone by construction.

---

## 2026-08-06 · F2 — The activity feed repeats itself

**Status:** DONE — commit 03bc39b (M62), **verified in code 2026-08-06**
(`activityLog.ts` skips identical entries inside a window, scoped per
archive). The scratch family has no history to check visually — a screen
spot-check is owed on the next pass over a family with activity.

Seen on the live overview (seeded family): "Anne updated Anne Fournier's
profile" three times in a row, filling all three visible slots of RECENT
ACTIVITY. Three saves of one form are one fact. Either collapse consecutive
identical entries at render time ("… · 3×") or, better, have the backend
skip logging an activity identical to the archive's latest within a short
window. Small, but this is the sidebar every visit starts with — and it is
currently the least informative thing on the page.

---

## 2026-08-06 · F3 — Archive health reads as a grade

**Status:** DONE — commit 765a5e7 (M63), **verified by advisor on the
running app 2026-08-06 22:3x**: no percentage, no bar — only the factual
NEEDS ATTENTION lines. (Framing choice logged for the owner in
docs/missions/QUESTIONS.md Q1.)

"ARCHIVE HEALTH 32%" with an amber bar, above "10 channels without an NFC
card · 7 channels with fewer than 10 photos". For a family two days in, a
red-tinted 32% is a verdict, not a welcome — and the product's own stated
ethos is observations, never scores. Consider: drop the percentage entirely
and keep the two factual lines; or reframe as progress-positive ("3 of 10
channels ready for her screen"). The number invites optimizing the archive
instead of filling it with what matters. Missions may fold this into M30's
territory (the same rule engine feeds both).

---

## 2026-08-06 · F4 — The mobile Missions page is the desktop board in a phone-sized box

**Status:** DONE — commit 9b24abb (M60), **verified by advisor on the running
app, 2026-08-06 22:0x**: screenshots at 375×812 confirm gutters everywhere,
all 10 open missions reachable by scrolling the page itself, comfortable
clearance above the bottom nav, and "+ New" opening a proper Sheet (WHAT /
KIND / WHO / Save / Cancel). One minor note for a future sweep, not rework:
the phone DOM now has two `<main>` landmarks (shell + page) — screen readers
prefer one.
**Owner report (verbatim intent):** "the mobile version mission page looks
kind of fucked up — really messy, elements all over the place."
**Verified:** yes — screenshot at 375×812, signed in as Anne Fournier
(co-author, seeded family), plus the code that explains each symptom.

The mobile shell renders `<Outlet />`, so `/admin/missions` on a phone is
the unmodified desktop `MissionsPage` — a page designed for a fixed-height
workspace with the layout's `px-14` around it. Neither assumption holds in
the shell, and every visible problem follows from that:

1. **No horizontal padding anywhere.** The desktop page inherits its
   gutters from `AdminLayout` (`main … px-14`); the mobile shell provides
   none and the page has none of its own. The "Missions" title, the scope
   chips, every card and the "DONE · 5" label sit flush against x=0, and
   the **"+ New mission" button is clipped off the right edge** — a primary
   action that cannot be fully pressed.
2. **Ten open missions, one visible.** The board's open column is an inner
   `overflow-y-auto` region sized for a fixed-height page. Inside the
   shell's scrolling page its height collapses: "ALL OPEN · 10" shows a
   single card with its own trapped scrollbar, while the DONE list flows
   freely down the page below it. Two scroll systems fight; the actual
   work is hidden.
3. **Content runs under the bottom nav.** The last cards disappear behind
   the raised amber + button; the page needs bottom clearance
   (`padding-bottom` ≥ nav height + safe area).
4. **The creation form is five desktop columns** (`md:grid-cols-
   [2fr_1fr_1fr_1fr_auto]`) that merely stack below `md` — five full-width
   fields and a Save with no grouping, on a page already missing gutters.

**Direction, not prescription:** the phone wants a `MobileMissions` sibling
to `MobileShelf`/`MobileOverview` in `frontend/src/mobile/` — one scrolling
list (scope chips, open cards, then Done), no nested scroll regions, the
shell's `px-[22px]` gutters, bottom clearance for the nav, and "+ New
mission" as a Sheet (the mobile idiom that already exists) rather than an
inline five-field grid. The desktop board stays exactly as it is.

**Acceptance sketch:** at 375×812 every open mission is reachable by
scrolling the page itself; nothing sits flush to a screen edge; the New
mission action is fully visible and opens a usable form; nothing hides
behind the bottom nav.

---

## 2026-08-06 · F5 — The halo ring travels: PIN entry wears the chooser's warmth

**Status:** REWORK → F5b — verified on screen 2026-08-06 23:1x. The avatar
wears the halo beautifully and the builder's judgment calls (solid fills for
error/success, no motion) are approved — but the entered-dot halo cannot be
seen after any mistake: see F5b.
**Owner decision (verbatim intent):** "the low-opacity orange circle around
the profile is really nice. You can also have it for the pin that is
inserted. Maybe we can have also a nice transition — but transitions will be
for tomorrow."

The profile chooser's subject halo (`--accent-tint` at low alpha, the double
ring) is the design the owner wants echoed at PIN entry: as digits are
typed, the filled dots (or the selected avatar during PIN entry) carry the
same low-opacity accent ring language instead of the current plain
accent-filled dots. Design intent, not a bug report — the builder has taste
latitude within the token (`--accent-tint`, never a new orange).
**Explicitly deferred by the owner: animated transitions. Do not add them in
this mission; they are tomorrow's decision.**

**Acceptance sketch:** the PIN screen visually rhymes with the chooser —
same tint family on the entered state; no new colors; no transitions yet.

---

## 2026-08-06 · The owner's production charter (standing review lens, not a finding)

Spoken before sleep, binding on every future finding: the product must carry
**a way back, a way forward, a cancel and a confirm at every step; wrong
uploads must be recoverable; design consistent everywhere; mobile genuinely
working; security production-grade.** The advisor reviews against this lens
from now on; findings cite it. Transitions/animations are explicitly
**deferred to tomorrow** — no mission may add them yet.

---

## 2026-08-06 · F6 — Two profile choosers, one soul: the remote chooser doesn't rhyme

**Status:** DONE — commit 5098ae6 (M67), **verified by advisor on the running
app 2026-08-06 23:1x** with the fresh scratch family: centred column, tint
ring on every face, sign-out anchored at the foot behind a divider, and the
"Invited — not joined yet · Invite again →" row rendering exactly right —
the state the builder could not see. The scaled single ring is approved:
same vocabulary at row scale, a literal double ring would smudge. Residue
filed in F5b's notes: the three profile-row buttons have no accessible
names, and the subtitle says "Your code says which of you is here" on a
password login.

M61's doorway works (verified: chip → chooser, ← BACK, YOU marker, sign-out
at the foot, dropdown gone). But the page it opens on a signed-in family
session is `FamilyProfilesPage` — a flat, left-leaning list ("Who is this?")
that shares nothing with the kiosk chooser's halo design the owner
explicitly loves. Also on screen: the column sits off-centre; "SIGN OUT OF
RECALL ON THIS DEVICE" floats in dead space mid-page; and a member who has
not joined yet ("Marie Scratch — Has not joined yet") renders as a dimmed
dead row — reading as broken, where the truth is "not yet invited/joined".

**Direction:** one composition language. Centre the column; give the
chooser rows the halo/`--accent-tint` treatment (the same ring language as
the kiosk chooser and the admin ring); make the unjoined member row either
quietly informative or an affordance ("Send the invitation again"), never a
disabled-looking button; anchor sign-out to the page's foot as a footer,
not floating. No new colors, no transitions (deferred).

**Acceptance sketch:** the remote chooser and the kiosk chooser read as the
same product; nothing looks disabled unless it is; sign-out sits at the
foot.

---

## 2026-08-06 · F7 — The owner dashboard says the database is unreachable, and misses the numbers the owner asked for

**Status:** DONE — commit bb98ecf (M68), **verified by advisor as a real
platform owner on the running app 2026-08-06 23:2x**: DATABASE shows green
"Reachable"; the band carries FAMILIES / MEMORIES / SUBSCRIPTIONS (0, "No
plans yet") with ERRORS quieter; "Leave the platform view" is the exit; the
page even stacks acceptably at 375px. Residual, accepted: the amber
"answering with errors" state is verified only in code — photographing it
would mean breaking the database. Nit for a later polish pass, not rework:
on mobile the intro paragraph wraps one word per line beside the exit
button. Subscription *contents* stay with the owner (Q4), as the ⛔ demanded.
**Owner asks (verbatim intent):** "I want the dashboard for the owner to be
actually working and logic. I want to see the active families, how many
memories are created, how many subscriptions."

Seen at `/owner`: **DATABASE · Unreachable** (red) with FAMILIES and ERRORS
showing "—", while the very same backend serves the whole app perfectly.
Either the stats query is genuinely broken (different client/key path than
the app's), or a permissions refusal is being reported as unreachability —
both wrong: a dashboard that cries outage while the product is healthy
teaches the owner to ignore it.

The structure below is right (invite form, asking list, invitations out,
family table with FAMILY/SINCE/MEMBERS/CHANNELS/FILES/SCREEN/LAST
ACTIVITY/PLAN, and the honest footer "storage size and plan are not
recorded yet"). What the owner asked for and is missing:

- **The stat band** should carry the three numbers the owner named: active
  families, memories created (files across the platform), subscriptions —
  today it has families (empty), errors, and a broken database light.
- **Subscriptions/PLAN need to become real data** — the identity spec names
  a subscription per family; nothing records one yet. If the business model
  is undecided, the mission should be PARTLY BLOCKED with the ⛔ on plan
  *contents*, not on wiring the column.
- **No way in or out**: the page has no navigation affordance at all — how
  the owner reaches it and leaves it should be explicit (it is fine that it
  is unlinked for others; it must not be a dead end for its one user).

**Acceptance sketch:** with the app healthy, the database light is green;
families/memories/subscriptions counts are real numbers against the seeded
data; the page has an exit.

---

## 2026-08-06 · F8 — The landing page promises "no password" while the family login is a password

**Status:** DONE — commit c77bee5 (M69), **verified 2026-08-06 23:2x**: the
"FAMILY PASSWORD" label is what the login screen actually shows, and "no
password" survives in the codebase only inside comments explaining its
removal — landing, signup invite step, and the invitation email all fixed
(the builder rightly went past the mission's scope to the siblings).

The `/welcome` footer says "Use the code from your email — **no password,
no sign-up form**." The identity spec and the shipped `signInFamily` are
**email + password** (M40, `familyAuth.ts`). One of these is wrong, and it
is the first sentence a stranger reads. Align them: if members enter by
one-time code and only the founder holds a family password, say exactly
that; if everyone shares the family password, the footer must not deny it.
Copy fix or flow fix — Missions decides after checking the front-door spec;
the spec is the authority.

---

## 2026-08-06 · F9 — Mobile polish batch: small things between good and production

**Status:** DONE — commits df2c481 + abd171f (M70), **verified 2026-08-06
23:4x**: single `main` confirmed on screen earlier; the carousel's leading
gutter confirmed in the tree (`-mx-[22px] … pl-[22px]` — full-bleed scroll,
framed start); the remove control is a true 44×44 target
(`AddFlow.tsx:485`), wearing its 20px badge. The builder walked the three
charter checks and found the one that would have shipped — a 20px undo
button reached for by someone already flustered — which is the charter
doing exactly its job.
**Acceptance sketch:** carousel gutter present; one main; Add flow
cancel/undo verified by walkthrough at 375×812.

---

## 2026-08-06 · F5b — After a wrong PIN, new digits type red

**Status:** DONE — commit 8439725 (M72), **verified by advisor on the running
app 2026-08-06 23:3x**: wrong PIN → error; one keystroke → first dot in the
halo tint, error line gone. Row buttons announce name + standing ("Sophie
Scratch — invited, not joined yet. Invite again"); subtitle reads "Your PIN
says which of you is here." The builder's deviation — the reset rule guarded
inside `PinInput` as well as both parents — is approved: this class of bug
existed twice tonight, and now a third chooser cannot reintroduce it. The
kiosk half is accepted code-verified (shared component, timer removed);
a screen check rides on the next kiosk pass, same as F2's.
**Verified:** on the running app, family chooser → Scratch Admin PIN entry.

Reproduction, exactly as it happened: enter a wrong PIN → "That PIN is not
right." appears and the dots clear (correct). Start typing again → **the
freshly entered dots render in the error's solid red, under the stale error
line**, all the way to the sixth digit. The person who just fumbled once —
the very person the reassuring halo exists for — is told "still wrong"
while typing a code that may be perfectly right. The halo state (M66's
whole point) is unreachable after any mistake.

**The fix is one rule:** the first new keystroke after an error returns the
input to its entered state — dots wear the halo tint, the error line
clears. Error red belongs only to the moment a wrong code has actually been
judged. (The parent page owns the `state` prop; it must flip `error → idle`
on change, not on a timer.)

Two small residues to carry in the same mission, both seen on the same
screen: the three profile-row buttons on `FamilyProfilesPage` have **no
accessible names** (a screen reader announces three blank buttons); and the
chooser subtitle "Your code says which of you is here" says *code* on a
*password* login — align with wherever F8 lands.

**Acceptance sketch:** wrong PIN, then type one digit — the dot is halo-
tinted and the error line is gone; six fresh digits submit normally. Each
chooser row announces its person's name. Subtitle matches the credential.

---

## 2026-08-06 · F10 — grant-platform-owner silently dethrones the incumbent

**Status:** DONE — commit c47a43a (M73), **verified by advisor against the
live database 2026-08-06 23:3x**: running the script for a different email
exits non-zero, names the incumbent ("recallbyandy@gmail.com already holds
platform ownership"), offers `OWNER_FORCE=1` for a deliberate transfer, adds
the just-want-a-look guidance — and changes nothing: no row created, owner
intact. The builder's force/idempotent/split-crown walks against the live
project are accepted alongside this independent refuse-path check.
**Found the hard way:** while verifying M68 the advisor ran
`backend/scripts/grant-platform-owner.mjs` to mint a throwaway owner account
— and the script **quietly stripped `platform_owner` from the real owner's
row** (`recallbyandy@gmail.com`) because "at most one owner" is implemented
as *stand everyone else down, then crown the caller*. Nothing printed who
was demoted. Ownership was restored surgically the same minute (flag only;
no password touched; the throwaway row deleted) — but the trap is live for
anyone who runs the script for any reason, including the owner themselves
testing something.

**The fix:** when a *different* family already holds `platform_owner`, the
script must refuse and name them — "recallbyandy@gmail.com is the platform
owner; re-run with OWNER_FORCE=1 to transfer" — and on a forced transfer,
print exactly what changed hands. A hand-run, service-role script is the
right place for this power (the file says so, correctly); it is the wrong
place for silence.

**Acceptance sketch:** running the script while another owner exists exits
non-zero naming the incumbent; with the force flag it transfers and says so;
re-running for the same email stays idempotent.

---

## 2026-08-06 · Charter amendment (owner, before sleep): design weighs more

"Still looks a mess — focus more on the design aspect when I'm gone."
From here, every verification pass judges **composition, spacing, alignment
and rhythm** with the same severity as mechanics. A screen can fail
verification on looks alone. Screenshots accompany every DONE.

---

## 2026-08-06 · F11 — The channel editor on a phone is the desktop page, sliced

**Status:** MISSIONED → M74 (handover: advisor's diff adopted by builder, gap + 3 owner decisions folded in)
**Owner report:** screenshot of mission mode on mobile EditChannel — "still
looks a mess." Verified against the code: `EditChannel` is a fixed-height,
two-column desktop page (a `w-[400px]` metadata column beside a media list,
gutters inherited from `AdminLayout`) rendered raw inside the phone shell.

What the owner's screenshot shows at ~375px:

1. **The page bleeds off both edges.** Every label is sliced at the left
   ("HANNEL", "ITLE *", "ATE *", "HO CAN SEE THIS MEMORY") and the right
   edge cuts "Save", the privacy segment "Everyone", the date value, and
   the "cannot be changed" sentence. Nothing is fully readable or fully
   pressable.
2. **The header verb row doesn't fit** — VIEW CHANNEL / Archive channel /
   Save compete for one phone width; Save, the most important control on
   the page, is the one that gets clipped.
3. **The mission bubble covers the very field it points at** — it sits on
   top of the CHANNEL DESCRIPTION label, and its fixed position fights the
   scrolling page beneath the veil.
4. **"Back to shelf" is stranded** near the nav, barely visible under the
   veil.

**Direction.** The phone already has its own idiom — shell gutters
(`px-[22px]`), `NAV_CLEARANCE`, Sheets, and the M60 precedent. The editor
needs the same treatment, not CSS patches on the desktop page:

- A **mobile edit layout**: one column — identity (number/type) as a quiet
  header line, then title, date, description, privacy stacked full-width
  with the shell's gutters; the media rows below, page-scrolling, no inner
  scroll regions; **Save sticky above the nav**, never clipped; Archive
  and View demoted into an overflow position, not squeezed beside Save.
- **Mission mode on the phone**: the bubble becomes a slim banner pinned
  above the sticky Save (or below the header) — never floating over the
  field it describes; the veil still rests the rest.
- The desktop editor stays exactly as it is.

**Acceptance sketch (design-weighted, per the amended charter):** at
375×812, in and out of mission mode — every label whole, every control
fully visible and pressable, Save always reachable, the bubble never
covering its subject, screenshots attached to the verification.

---

## 2026-08-06 · Process rule (owner): the advisor never codes

"You never actually do it in the coding. You create and send the feedback,
the Missions session creates a mission, the builder builds." Binding from
now on. Tonight's F11 work below is the one exception — the owner said
"fix this" mid-session and the advisor built it live before this rule was
stated; it is handed to BUILDER to adopt, finish and commit as its own.

---

## 2026-08-06 · F11 progress — advisor-built handover (exception, see rule above)

**Status of the work:** ADOPTED AND COMMITTED by BUILDER as 112fec3 (M74) — one defect corrected (the outside-press listener now attaches only to veiled missions; on an unveiled custom mission it would have ended the mission when the user clicked the title field) and the onExit gap finished. Originally: in the working tree, uncommitted, frontend
typecheck green, layout verified by the owner's own screenshots during the
session. **BUILDER: review this diff as if it were a PR, finish the one
gap, and commit it under F11's mission.**

What is in the tree (files: `EditChannel.tsx`, `CardsPage.tsx`,
`MissionBanner.tsx`, `MobileShell.tsx`, `MobileProfileChip.tsx`):

1. **Mobile editor layout** — the editor brings its own `px-[22px]` gutters
   and gives up the fixed height below `md`: columns stack, the media list
   flows on the page scroll, verbs sit in one even row (VIEW · Archive ·
   Save, all `flex-1` on phone), the desktop unchanged. Owner-confirmed on
   screen.
2. **Mission bubble → phone banner** — pinned top strip on <768px, never
   covering its subject; hooks-safe (the early return sits after the
   placement effect, which no-ops on phones).
3. **Tap-outside ends the mission** (owner decision, verbatim: "if we press
   outside of the desired or required action, it stops the mission") — a
   document `click` listener in both veiled pages exits unless the press is
   inside `[data-mission-anchor], .mission-lift, .mission-next,
   .mission-target, [role='status']`. `click`, not pointerdown, so
   scroll-drags never exit.
4. **Owner removals on phone** (decisions, not suggestions): "← Back to
   shelf" hidden below `md` (the nav's Shelf tab is the way back); the "Add
   photos to this channel" dropzone hidden below `md` **except while an
   upload mission points at it** (the big amber + owns adding).
5. **Header proportions** (owner: "make it look like an actual final
   product") — header vertically centred, tighter; the chip drops mono for
   a 13px sans first name, 28px face, quieter border; tagline hides under
   360px.

**The one unfinished gap:** `MissionBubble` gained an `onExit` prop (the
phone has no Escape) and renders it as an EXIT ✕ button — but the two call
sites in `EditChannel.tsx` (~lines 701 and 725) do not pass `onExit` yet.
One prop at each site: `onExit={() => navigate(location.pathname,
{ replace: true, state: {} })}`.

**Builder is free to disagree with any of it** — it is a handover, not a
decree; only items 3 and 4 are owner decisions.

---

## 2026-08-06 · F12 — One container, owned by the shell — never by the page

**Status:** DONE — commit ccb31da (M75), **verified by advisor on the
running app 2026-08-07 00:0x, both sizes**. Insights — the owner's own
screenshot page — is transformed at 375×812: everything framed, the
quiet-channels list flowing on the page scroll. Measured across pages:
Activity's title at left 22; NFC Cards with zero flush elements (min left
22); the stub test's numbers accepted alongside. Desktop reloaded at 1280:
sidebar 300, shell intact, `px-14` preserved. The three declared breakouts
(carousel, Sheet/AddFlow, the family-less owner dashboard) are deliberate
and documented in place. The builder's grep caveat is right — remaining
`px-[22px]` hits are button padding, not frames.
**Owner decision (verbatim intent):** "This comes for all the pages —
the NFC page, My Info, Settings, Activity, Recently deleted. Use best
practice: the application has a container where the elements live within,
consistent over all the screens. Don't do it individually for each screen
— an overall build of the app that makes sense."

Tonight proved the point three times: the mobile Missions page (F4), the
mobile editor (F11), and the carousel gutter (F9) were each fixed by adding
the *same* padding to another page. Every page that carries its own
`px-[22px]`, its own `pt-5`/`pt-6`, its own bottom clearance, is a page that
can be forgotten — and several were.

**The design.** The layout shells own the frame; pages own only content:

- **`MobileShell`'s scroller becomes the container**: horizontal gutters
  (`px-[22px]`), `NAV_CLEARANCE` below (already there), and the standard
  vertical rhythm above each page. Pages that need full-bleed moments (the
  Overview carousel) break out explicitly with the `-mx-[22px] … pl-[22px]`
  idiom — bleeding is a choice a page makes, framing is not.
- **`AdminLayout` likewise on the desktop** (it already has `px-14`; the
  container also normalises the `pt-5`/`pt-6`/`pt-8` scatter into one top
  rhythm).
- **Pages shed their local frame classes** — every `px-`, top-padding and
  bottom-clearance whose job the shell now does, across *all* pages: NFC
  Cards, My Info, Settings, Activity, Recently deleted, Missions, Shelf,
  Overview, the editor, the contributor pages. A page component should be
  wrong-looking in review if it opens with layout instead of content.
- **The test of the build**: a brand-new page dropped into either shell is
  correctly framed with zero layout classes of its own.

This subsumes the gutter halves of F11 — the per-page `px-[22px]` added
tonight becomes redundant and is removed by this mission, not kept as a
second frame.

**Acceptance sketch:** every listed page at 375×812 and desktop shows
identical gutters and top rhythm; `grep -rn "px-\[22px\]" frontend/src/pages
frontend/src/mobile` returns only deliberate full-bleed breakouts and the
shells themselves; a screenshot pair (any two pages side by side) shows the
same frame.

---

## 2026-08-06 · F12 addendum — Insights makes it three, and the owner's words sharpen

**Owner (verbatim, with screenshot of mobile Insights):** "We need all of
the pages to respect the borders. This needs to look like a proper app. We
cannot have just text sticking to the border. Overall consistency and
beautiful look within the pages. The inside pages — it looks like a mess."

The screenshot confirms Insights is the same failure F4 and F11 were:
title, section labels, stats and the quiet-channels list all flush at x=0;
an inner scrollbar sliver on the right (the desktop page's own scroll
region trapped inside the scrolling shell); the quiet-channels list clipped
mid-row at the fold. Add **Insights** explicitly to F12's page list, and
note its second symptom for the mission: like the old missions board, its
content lives in an `overflow-y-auto` grid sized for a fixed-height page —
inside the shell it must flow on the page scroll instead.

**Priority note to Missions:** F12 is now the owner's most-repeated
complaint of the night — three screenshots, three pages, one cause. It
should jump the queue: it is High, it is design-weighted, and every page
mission built before it will need re-touching after it. Build F12 first,
then let the pages inherit the frame.

---

## 2026-08-06 · F11 — DONE, and a ruling on the outside-press rule

**Status: DONE — commit 112fec3 (M74), verified by advisor on the running
app 2026-08-06 23:5x.** Screenshot at 375×812: gutters throughout, every
label and counter whole, VIEW · Archive · Save in one even row with nothing
clipped, fields stacked full-width, privacy segments fully inside the
frame, media flowing on the page scroll, Back-to-shelf and the dropzone
gone from the phone per the owner's decisions. The builder's live
mission-mode walk (banner pinned with the count, EXIT ✕ pressable, banner
press keeps the mission, bare-page press ends it) is accepted on top.

**Ruling (advisor), for the owner to overrule if wrong:** the builder
narrowed the outside-press exit to *veiled* missions, reasoning that an
unveiled custom mission makes the whole editor "the desired action", so
there is no outside to press — without this, clicking the title field
would have killed the very mission asking for the title. I agree; that is
the correct reading of "press outside the desired or required action". If
the owner wants unveiled missions to exit on some press too, that is a new
decision, not a bug.

One typography nit for F12's pass, not rework: the "PHOTOS — 0" label
wraps its count to a second line beside the drag hint.

---

## 2026-08-07 · F13 — An orphaned family session claims "Nobody has a PIN yet"

**Status:** REWORK → F13b — verified by live reproduction 2026-08-07 00:1x
(fixture rebuilt underneath a signed-in session, page reloaded). The fix's
substance holds: the session fails closed — device:false, family:false,
profiles 401 — and the false claim is gone. But the person is left parked
on an **empty `/profiles`** (kiosk chooser chrome, a clock, a sign-out
line, no profiles, no redirect): see F13b.

Found while verifying M75: a family session whose family no longer exists
(the scratch fixture had been rebuilt underneath it) lands on the chooser
saying **"Nobody in this family has a PIN yet"** — a confident sentence
about a family it can no longer see. A session that cannot resolve its
family should be treated as signed out: clear it and land on `/login`,
the same way `requireRole` fails closed elsewhere. Rare in production
(families are not usually deleted under a live session), but the pattern —
an empty answer rendered as a fact instead of a failure — is worth fixing
while it is one line. Same page, same visit: the chooser's empty state
should only ever describe a family it actually read.

**Acceptance sketch:** a family session pointing at a deleted/unknown
family redirects to `/login` rather than rendering an empty chooser; a real
family with zero PIN-less members still gets a truthful empty state.

---

## 2026-08-07 · Contract note — nits become findings, not footnotes

The builder was right that two typography nits logged inside DONE notes had
no path to being built — and then the fix for one of them landed on a
sibling site rather than the reported one, because prose in a closed item
is a poor spec. From here: any nit worth fixing gets its own `## F##` block
with `Status: NEW · Nit`, however small. A sentence inside a DONE note is
a remark, not a request.

---

## 2026-08-07 · F14 — The editor's "PHOTOS — 0" still wraps (the Add flow's fix, applied next door)

**Status:** DONE — commit 65274fa (M78), **verified in code 2026-08-07**:
`whitespace-nowrap` on both spans of the editor's count row, with the
explanatory comment. The originally reported site is fixed.

Commit `73af03a` fixed the count-wrap correctly — in `AddFlow.tsx` and the
owner dashboard. The originally reported site was the **editor**:
`EditChannel.tsx` line ~1052, `PHOTOS — {mediaOrder.length}` in a
`justify-between` row beside the drag hint, no `whitespace-nowrap` — at
375px the count can still drop to its own line (screenshot from the M74
verification shows it). The fix is the exact pattern `73af03a` already
established: `whitespace-nowrap` on the label (and the row's other span),
with a gap. One line, plus a glance at the same row's missionMode variant.

**Acceptance sketch:** editor at 375×812 with 0 and with 10 photos: the
"PHOTOS — N" label is always one line; same for "FILES — N" on a video
channel.

---

## 2026-08-07 · F13b — Signed out, but still standing in the empty room

**Status:** DONE — commit c94f017 (M79), **verified by advisor on the
running app 2026-08-07 00:2x**: sessionless `/profiles` lands on `/login`;
a fresh family sign-in reaches its chooser unchanged with all profiles. The
builder's placement — the rule inside `Chooser`, not a blanket `AuthGuard`
that would have broken every family session — is right, as is rendering
nothing while the session resolves. On record for future missions, from
the builder's own correction: the dying-while-open case is NOT closed by
reactive auth state (`useAuth` learns nothing until something asks); it is
closed by M77's error redirect on the visibility-driven refetch. Any
future mission assuming `Chooser` reacts instantly to a dead cookie is
assuming wrong.
**Verified by live reproduction:** orphaned session → reload `/profiles` →
`/api/auth/session` answers `{device:false, family:false, profile:null}`
and `/api/auth/profiles` 401s (F13's fix working) — yet the page stays on
`/profiles`, rendering the kiosk chooser's chrome with a clock, a sign-out
line, and nothing to choose. The sign-out succeeded; the *navigation*
never happened.

Cause: `/profiles` is a bare route in `App.tsx` — the only route with no
`AuthGuard` — so with no session of any kind it still renders. The same
would greet anyone typing `/profiles` into a fresh browser.

**Fix shape:** `/profiles` with neither a device session nor a family
session navigates to `/login` (the guard's existing rule, applied to the
one route that skipped it — or an equivalent in-page redirect after the
session check resolves). A session dying *while* the chooser is open should
land the same way.

**Acceptance sketch:** repeat tonight's reproduction — rebuild the fixture
under a live session, reload — and land on `/login`; visiting `/profiles`
in a private window lands on `/login`; a kiosk with a valid device session
still reaches its chooser untouched.

Also adopted into the standing charter, from the builder's observation
(three cases in one night — the owner light, the wrong `<main>`, this):
**when a screen states something confidently, ask what it shows when it
does not know.** Every future pass includes that question.

---

## 2026-08-07 · F15 — The front door and the display collide on `/`

**Status:** DONE — commit 654a400 (M84), **verified by advisor on the
running app 2026-08-07 00:3x, both acceptance cases**: a fully signed-out
visit to `/` shows the landing alone — no channel header, no clock — and
the hero caption now belongs to a fictional family ("THE ORCHARD IN JUNE —
ON THE SCREEN AT THE MARTINS'", no real names anywhere); a paired device at
`/` shows the display home alone ("Good morning, Margaret", CHANNEL 98,
hints) with zero marketing. Note for the record: the kiosk remote-nav
spot-check attempted straight after was inconclusive — the device session
dropped mid-test while the backend's auth files were being live-refactored
(uncommitted middleware changes, dev server reloading). Not filed as a
finding; re-run once that work lands.
**Owner screenshot, 00:05:** at `/`, the kiosk display header — CHANNEL 98,
the clock, the digit hints — renders stacked directly above the public
landing page (wordmark, How it works, Privacy, "Sign in with a code", the
hero). Two products on one screen.

**Cause shape:** the front-door work made the `/` route decide who is
knocking (landing for strangers, display home for a paired device) — but
`App.tsx`'s header logic never joined that decision. `/` is not in the
chromeless list, so the display Header renders there for everyone,
including strangers reading marketing under a channel number they cannot
use. The header must follow the same who-is-knocking decision as the route
body: paired device → display home with its header; anyone else → the
landing, chromeless.

**Second item, same screenshot, possibly worse:** the landing's hero
carries the caption "CHANNEL 01 · BEAUTIFUL TREE — ON THE SCREEN AT
CHRISTINE'S". If that is mock marketing copy, it must not use a real
family's name — invent a family. If it is *live* screen-state read through
whatever session the browser holds, a public landing is displaying what a
real family is watching, and it must stop. Either way the acceptance is
the same: the landing never names or reflects a real archive.

**Acceptance sketch:** a private window at `/` shows the landing alone —
no channel header, no clock, no real names anywhere; a paired kiosk at `/`
shows the display home alone — no marketing; the hero's caption names a
fictional family.

---

## 2026-08-07 · Verification round 01:0x — five missions checked on screen

Not F-born (owner screenshots → Missions directly), so recorded here as the
advisor's verification note rather than status flips:

- **M76 ✅** — contributor page: Deactivate reaches bottom 800 of an
  800-viewport inside a real scroll region, honest-measurement style
  (region scrolled to its end first).
- **M81 ✅** — editor action row at 1280: the three verbs sit in a 2px
  band (one seated row); the "cannot be changed" hint truncates with
  ellipsis.
- **M82 ✅** — Activity and Recently deleted at 375: zero *visible* back
  links. (First check false-alarmed by counting DOM presence instead of
  visibility — `hidden` keeps text in the DOM. The charter's own trap,
  stepped in by the advisor, corrected in-round.)
- **M83 ✅** — Activity, Deleted, Insights at 375: zero trapped inner
  scrollers; pages end at their own height.
- **M85 ✅** — the home divider: one 1px rule at exactly x=640 of 1280,
  99px tall, between the two option cards.
- **M80 deferred** — the kiosk halo chooser is shadowed by the browser's
  family session (`/profiles` with both sessions shows the family chooser).
  Needs a device-only browser state; next round.

**Method note:** after `resize_window`, the browser pane's *screenshots*
served stale compositor frames (content painted top-left at the old scale)
while the DOM reported correct dimensions throughout. Two false bugs
avoided by measuring instead of looking. Screenshots from this pane are
untrusted for layout claims until it's restarted; DOM measurements stand.

---

## 2026-08-07 · F16 — One French string survives in the backend

**Status:** MISSIONED → M87

`backend/src/routes/auth.ts:54` returns `"Connexion impossible."` on a
Supabase error during installation sign-in. Post-M28, a French string
anywhere is a bug by the project's own rule. The advisor swept for
siblings: **this is the only survivor** in backend routes and services.
One line: `"Could not sign in."` (or the house phrasing). Reported by the
builder in passing; missioned here per the pipeline.

---

## 2026-08-07 · F17 — The family-screen setup page still advertises retired doors

**Status:** MISSIONED → M88 (intent confirmed against the front-door spec — decided, not blocked)

The installation sign-in page (reached via "Setting up the family screen")
still carries "Create a new archive →" (`/signup`) and "I have an invite
code →" (`/join`) at its foot. The invitation-only front door (M84/M86,
Q5) made `/welcome`'s request-an-invitation and code-entry the public
doors — a screen-pairing page linking to an open self-serve signup
contradicts that story, and `/signup`'s continued public existence should
be checked against the front-door spec (it may be deliberately retained
for founding invitations; if so, the *label* here is still wrong for a
kiosk-setup context). Missions: verify intent against
`docs/specs/front-door-and-founding-invitations.md`, then either remove
the links or reword to the invitation-only vocabulary.

---

## 2026-08-07 · Contract amendment — a sweep is a command, not a claim

F16 asserted "the only survivor" on the strength of a narrower grep than
the claim deserved; the mission's own acceptance grep found a second, more
exposed string. From here: **any finding or verification that rests on a
sweep must paste the exact command it ran**, so the next person re-runs
the same sweep rather than a different one — and an acceptance criterion
built on a sweep always beats a prose claim built on one.

---

## 2026-08-07 · M80 verification — CSS verified, rendered walk still owed

The mission's mechanics are confirmed in the loaded stylesheet:
`.profile-pick:hover .profile-face` (the 44px bloom) and the
`.halo-outer` / `.halo-inner` escalation rules exist and target the kiosk
chooser's classes, `:hover` and `:focus-visible` both. But the rendered
page could not be reached this round: every attempt to hold a device-only
state still rendered the family chooser, because — see F18 — the family
session survives the general sign-out. M80 stays **partially verified**;
the on-screen walk rides on F18's resolution or a fresh browser profile.

---

## 2026-08-07 · F18 — "Sign out" leaves the family session standing

**Status:** MISSIONED → M89 (intent confirmed against identity-model.md/M42 — full sign-out ends all three; decided, not blocked)
**Found while verifying M80:** `POST /api/auth/sign-out` ends the device
and profile sessions but **not the family session** — after calling it,
`/profiles` still renders the family chooser with a YOU marker, and only
the chooser's own "SIGN OUT OF RECALL ON THIS DEVICE" ends the family
session. Repro: sign in a family → call `/api/auth/sign-out` → visit
`/profiles` → still recognised.

Why it matters beyond advisor inconvenience: **Settings' "Sign this screen
out of the archive" uses the same endpoint** and its copy promises the
screen "will need the access code again" — if a family session survives,
the promise is false on any machine that ever signed in a family. Check
intended scope against docs/specs/identity-model.md (M42's one-trusted-
device work may own this): either the endpoint ends *every* session kind,
or every sign-out affordance says exactly which door it closes.

**Acceptance sketch:** after the Settings sign-out, `/api/auth/session`
answers false on all three (device, family, profile) and `/profiles` lands
on `/login`; the chooser-foot sign-out behaves identically; the repro
above no longer recognises anybody.

---

## 2026-08-07 · M80 — verified DONE (completing the earlier partial)

With F18 fixed, the device-only state finally renders the kiosk halo
chooser: subject hero in the double ring with "THIS IS THEIR ARCHIVE — TAP
TO ENTER", contributors in a row beneath, sign-out at the foot, wordmark
and clock in the header, and correctly **no** Back on direct arrival.
Together with the CSSOM check (`.profile-pick:hover .profile-face` bloom;
`.halo-outer`/`.halo-inner` escalation; `:focus-visible` parity) and the
builder's held-hover-across-a-clock-tick walk, M80 is **DONE**.

---

## 2026-08-07 · F19 — "Switch profile" leaves the server naming the old person

**Status:** MISSIONED → M90 (fix on the switch side — de-elevate the family session; the /session fallback stays, it is load-bearing)
**Reported by the builder while testing M89 (auth.ts:229-252), advisor
concurs it is a real finding, not intended behaviour.**

On a remote family session, entering a profile stamps the person onto the
family session (`elevateSession`). `POST /profiles/sign-out` then clears
only the profile cookie — and `/auth/session` falls back to the person
named on the family session, so **after switching away, the server still
answers with the previous person**. Nothing visibly breaks today (the
chooser renders regardless), but any consumer trusting `/session.profile`
as *current* is wrong — including future audit trails, greetings, or
role-gated UI that reads it before a new profile is chosen.

**Fix shape:** the profile switch must also clear the person stamped on
the family session (or `/session` must stop falling back to it once the
profile cookie is gone — whichever the identity spec intends; the
distinction between "who is signed in to the family" and "who is at the
keyboard right now" should never blur).

**Acceptance sketch:** family session, enter a profile, switch away →
`/auth/session` answers `profile: null` while `family: true`; entering a
second profile then answers with that person only; a test pins it.

---

## 2026-08-07 · F20 — Instruction channels still have no display half (M38's oldest debt)

**Status:** MISSIONED → M91 (display half, High, + seeded fixtures) & M92 (channel 11 + steps-table retirement, depends on M91) — split per the advisor's steer
**Verified on the kiosk, device session, 02:2x:** `/channel/03` ("Making
coffee", `content_type: "instruction"`) renders the ordinary channel page
with the eyebrow reading **"video"** — not a guide. The oldest surviving
gap in the audit trail: M38 decided "a channel's format decides how its
content is created *and how it is shown*"; the creation half landed
(instruction step-2, no step dates), the **display half never did**.

What M38's acceptance still owes, unchanged:

1. `content_type === "instruction"` renders the **guide presentation** on
   the display (step tracker, one instruction large and calm, the next
   named quietly beneath) driven by the channel's own media — not the
   gallery. Drivable by the remote's arrows (M27's machinery exists).
2. The eyebrow vocabulary stops collapsing to "video": an instruction
   channel names itself (and "documentary" should read as itself, not
   "video", while in there — same one-line ternary in `Channel.tsx`).
3. Channel `11` reaches the guides (opens the only one directly; chooser
   in the Overview idiom if several), and the legacy `steps` table is
   retired or its retirement re-missioned explicitly.

An empty instruction channel's state ("No memories yet") should also speak
guide language — "No steps yet."

**Fixture note for the same mission, or for the builder's housekeeping:**
every scratch channel is currently empty (photos 0 across all five), which
is why display walks (photo arrows, wrap, backdrop-follows, and this
finding's guide walk) keep resisting on-screen verification. The scratch
script should seed one populated album and one populated instruction
channel — then the display's whole behaviour becomes verifiable against
fixtures instead of a real family's memories.

**Acceptance sketch:** `/channel/03` with three seeded steps shows the
guide: tracker, step 1 large, arrows advance, eyebrow says "instruction"
(or the house word for it); an empty instruction channel says "No steps
yet"; `11` opens or lists the guides; screenshots at kiosk size.

---

## 2026-08-07 · F21 — Empty fixtures were hiding a whole class of defect

**Status:** ADOPTED — template change on Missions' side, no build mission. The
rule now lives in `docs/missions/WRITING-MISSIONS.md` (F21 section) with a
pointer from the README: every acceptance criterion names the fixture that
exercises it, or declares the state unexercised rather than passing it by
silence. The one-line prompt: "which fixture exercises this?"

Three French survivors were found tonight only *after* fixtures gained real
content: "1 SUR 3" in the header's photo position, "Photo de" in an alt,
and the guide's MAINTENANT vocabulary — all invisible for the whole night
of English-sweep missions because **no fixture ever exercised the states
that render them**. The defect class is broader than language: any state
that only appears with content (counters, wraps, captions, alt text,
last-step behaviour) was unverifiable until 02:40 tonight.

**The standing rule this asks for:** every display state a screen can
render ships with a fixture that exercises it — populated album, populated
guide, empty guide, single-item edge — and a verification that walks a
state not exercised by fixtures says so out loud instead of passing by
silence. Missions may fold this into the mission template ("which fixture
exercises this acceptance criterion?") rather than cutting a build mission;
the scratch scene-writer (`scene.mjs`) now makes fixtures cheap enough
that "no fixture" stops being an excuse.

---

## 2026-08-07 · F20 addendum — the fourth type joins the fixtures

Commit `ad8401b`: the builder held its own M91 verification against the new
WRITING-MISSIONS.md rule and found it had passed the *documentary* eyebrow
criterion by reasoning rather than by fixture — precisely F21's silence.
Channel 13 ("A life in Rue Verte", documentary) now exists; **advisor
verified 03:1x**: `/channel/13` reads "documentary", and the archive now
exercises all four content types (01 album, 03 instruction, 12 video,
13 documentary). Self-caught, self-fixed, then independently verified —
the loop working at its best.

**Method addendum to F21, from the builder's note:** a criterion can name
the right fixture and still be verified through the wrong instrument (the
outer `<main>` measured instead of the shell's; DOM presence counted as
visibility; a stale compositor frame trusted over the DOM — all three
happened tonight). The verification note should name **both** the fixture
and the probe. Recorded as discipline for the advisor's own passes rather
than as a change to the missions doc.

---

## 2026-08-07 · F22 — The join flow works, and looks broken doing it

**Status:** MISSIONED → M93 (mobile layout, High) & M94 (session: mint a family session, not a per-joiner trusted device — spec-checked against identity-model.md:45-47/71-80, decided). Split; both High.
**Fixture:** invitation code MXK2DM minted via POST /api/onboarding/invites
for "Test Cousin"; **probe:** full walk at 375×812, screenshots at both
steps, session endpoint after completion.

**Function passes:** code → recognised → PIN + name step prefilled →
"Enter the archive" → lands on /admin as co_author with a profile session.
The machinery is sound.

**The screens are not, at 375:**
1. **Code step:** the headline is clipped on both edges ("…ou've been
   invited to buil…"), and the six code boxes overflow both sides — the
   first box half off-screen, the sixth cut. This is the owner's original
   M37 complaint alive on the one page every invitee must pass through.
2. **Almost-there step:** headline and labels flush at x=0, the sixth PIN
   box cut at the right edge, name/address fields bleeding off-screen,
   "Enter the archive" clipped at both edges — and the whose-archive card
   (the panel that tells you *whose* shelf you are joining, the emotional
   center of the page) is absent at phone width rather than stacked.
3. Neither step sits in the F12 container idiom — these pages render
   outside both shells and never got their own frame.

**Direction:** the join steps adopt the onboarding-page equivalent of the
container rule — a centered `max-w`, gutters, code/PIN boxes that scale
(`clamp`) to fit six with margin at 320px, and the whose-archive card
stacked above the form on phones, not dropped.

**Second item, spec question before building:** after completing the join
on this (paired) device the session reads `{device:true, family:false,
profile:…}` — no family session was minted. On an invitee's own unpaired
phone, what survives? If join/complete still issues the legacy
device+profile pair, the joiner may be stranded after their first visit
(their PIN only opens trusted screens) — exactly the M33-era gap the
identity model was meant to close. Missions: check join/complete against
identity-model.md before scoping; if it should mint a family session, that
is the bigger half of this finding.

**Acceptance sketch:** the full walk at 375 and 320 with nothing clipped
and the subject card visible; after completion on an unpaired browser, the
session shape lets the joiner leave and return per the identity spec; both
fixtures and probes named in the verification.

---

## 2026-08-07 · F23 — `/session` repeats a dead cookie's claim

**Status:** MISSIONED → M95
**Observed by the builder during M94 housekeeping, advisor concurs:** after
deleting a person, a browser still holding their profile cookie gets that
person's name and role back from `/api/auth/session`. Nothing is
*reachable* — `requireRole` re-reads the row on every protected request and
fails closed — but `/session` echoes the cookie's claim without asking the
database, so the UI greets a person who no longer exists. The
claim-versus-truth doctrine (`auth.ts`'s own comment) applied to one more
endpoint: `/session` may stay cheap, but when the claim names a person, a
periodic or on-mount validation (or simply letting the first failed
protected request clear the cookie, which M77's error redirect already
half-does) should retire dead claims instead of repeating them.

**Acceptance sketch:** delete a person; a browser with their cookie asks
`/session` and gets `profile: null` (immediately or after its first
authenticated request); no screen greets the deleted person by name.

---

## 2026-08-07 · Charter sweep — confirm/cancel, the full pass

**Probe:** `grep -n "confirm" across every destructive call site`, plus the
night's accumulated screen walks. What **passes** (each verified earlier on
screen or in code): channel archive (two-step), photo removal (inline
confirm, to Recently deleted), both discard-unsaved confirms + beforeunload
guards, privacy widening, installation sign-out (Settings confirm), PIN
reset (confirm), deactivation (confirm), permanent channel deletion
(**twice-confirmed** — the product's most destructive act is its
best-guarded, as it should be), and contributor deletion deliberately has
no UI at all — deactivate is the offered verb. Every mobile nav
destination has a way back (M82); every create/edit flow can retreat
(M47/M36).

## 2026-08-07 · F24 — Two one-tap losses: Dismiss and Unlink

**Status:** MISSIONED → M96
**Probe:** `grep -n -B2 "remove.mutate(mission.id)" MissionsPage.tsx` and
`grep -n "Unlink|confirm" CardsPage.tsx`.

Two destructive actions act on first tap with no confirm and no undo path
in the UI:

1. **Mission Dismiss** (admin-only): one tap soft-deletes a mission — and
   while a Recall-generated mission regrows, a *human* mission is somebody's
   request; there is no UI to restore it. An inline confirm in the house
   idiom ("Dismiss this mission?" · Cancel · Dismiss) matches every sibling
   action on the same card.
2. **NFC card Unlink**: one tap and the physical object on the shelf stops
   opening its memory on the family screen — a display-affecting act. Same
   inline confirm idiom; and the Relink select still has no cancel
   affordance (an old observation, same row, same fix).

**Acceptance sketch:** both actions ask inline before acting, Escape/Cancel
retreats cleanly; a mis-tap changes nothing; the confirm idiom matches the
card's existing inline confirms.

---

## 2026-08-07 · F25 — Mobile Contributors: clipped actions, a circle fighting its words, cards too narrow for their names

**Status:** MISSIONED → M101 (layout: items 1–3, High) & M102 (one way to add a person: item 4, checked against M33/M41/identity-model — decided). Split.
**Fixture:** the seeded Fournier family, signed in as Claire (admin);
**probe:** owner screenshot at phone width.

1. **"+ Add a contributor" is clipped off the right edge** — the page's
   primary action, half off-screen. The header row (title + two buttons)
   does not fit the width and overflows instead of wrapping; the container
   rule (F12) frames the page, but this row's content overflows its frame.
2. **"Invite by email" renders as a circle** wrapping three stacked words —
   an idiom that exists nowhere else in the product (the house pattern is a
   rounded-full pill with horizontal padding). It reads as broken.
3. **The cards are too narrow for their content**: "Sister · Co-author"
   breaks across three lines including a mid-word "Co-/author" split;
   "0 channels" wraps; the names at the fold clip. A three-across grid at
   this width leaves ~180px per card, which these labels cannot live in.
   Two-across with breathing room (the shelf's own mobile pattern), or
   compact list rows like the overview's contributor rows, would both fit.
4. **Two ways to add a person, side by side.** "Invite by email" and
   "+ Add a contributor" as separate primary actions resurrects exactly the
   duplication M33 was cutting — under the identity model, adding *is*
   inviting for anyone with an email. One primary action ("+ Invite a
   contributor"), with the no-email/display-only case inside that flow,
   not beside it.

**Acceptance sketch:** at 375 and 768, the header row fits with nothing
clipped and one primary action in the house pill idiom; every card's
relationship line holds one line ("Sister · Co-author" unbroken); names at
the fold are whole; screenshots at both widths with the frame respected.

---

## 2026-08-07 · F26 — Approval pass, redesigned pages 1a/1b/1c: NOT YET — three drawn controls don't work

**Status:** DONE — commit 93a96c6, **APPROVED. Re-walk of the deltas
2026-08-07:** the week strip is wired (days 3–8 → 27–1 → back, July
named); the ask bar is an honest registered holder (real disabled input,
`ask.retrieval`, nine of nine rendered-and-registered); the added-by
filter now *names* what it applies ("Showing 10 of 10 · Claire Fournier",
aria-pressed) — the builder was right that it always worked and right that
illegible equals broken; the remove-confirm clears on Escape with zero
mutations; and the back circle now asks before discarding dirty work
("Discard unsaved changes?" · stayed on page · Keep editing works). The
builder's near-miss on the two back affordances — the one marked for
deletion was the only one carrying the guard — earns its own doctrine
line: **"there are two of these, drop one" is safe only after you know
which one carries the behaviour.** One presentation nit riding to whoever
next touches the Overview's Missions panel: the "Done" legend chip wears
the exact costume of the app's pressable chips (amber filled pill); a
legend should not wear button clothes.
**Fixture:** family-three, Claire (admin), 1440×900; **probe:** every named
control pressed via DOM, navigations asserted by path, mutations counted by
fetch-wrap, placeholders reconciled against `placeholder.ts`.

**What passes — most of it, and solidly:** all 8 rendered placeholders are
registered with zero strays (the 9th, "Order more", lives behind its
accordion); archive chevron → /profiles; Change channel → shelf; ring ↗ →
Insights; bell → Missions; all four accordions are semantic
`<details>/<summary>` and toggle; masthead tabs are real links to real
routes; **all ten shelf tiles reach the editor** (the builder's own bug,
confirmed fixed); type filters narrow correctly (Instruction → "Showing 2
of 10"); Reset appears contextually and restores; search narrows ("garden"
→ 1); the editor's verb row holds one line (M81 intact); Archive shows its
inline confirm with **zero** mutations and Cancel retreats (M96 intact);
photo Remove confirms with zero mutations; privacy trio, drag handles,
caption editing, back affordance all present.

**The faults, all one family — drawn but not working, and none registered:**
1. **Last week / Next week are dead chrome.** Not `<button>`s, no handler,
   the day columns never move — and absent from the placeholder registry.
   By the build's own rule, an unregistered holder is a bug.
2. **The ask bar (and its mic) is a `<span>` in plain divs** — no input, no
   handler, not registered. It is the page's most inviting element and it
   does nothing.
3. **The added-by filter ("Anyone") is dead** — two presses, no menu, no
   aria-expanded, nothing rendered, with five contributors available.

**Two smaller notes:** the editor's photo-Remove confirm ignores Escape
(Cancel works) — the pre-M96 confirm never learned the idiom its siblings
now share; and the editor carries two back affordances (the new circle and
the old "← Back to shelf" text link — one should go). **One question:** the
Missions panel's "Done" chip renders as a non-button — legend or filter?
Name its intent (or register it).

**Approval:** withheld until 1–3 are either wired or registered as
placeholders; the smaller notes can ride along. Everything else is
approved as verified above and need not be re-walked — a re-pass will
check only the deltas.

---

## 2026-08-07 · F27 — On a PC, the chooser looks like a phone page

**Status:** BUILT — M110, commit 5b2f7c3 (N3); **REWORK → F27b** (hover doesn't hold — the persistent ring stays on the first face; needs `onMouseEnter` to move it). Everything else passes at both widths. Routed back to C.
**Owner decision (verbatim intent):** "Once the first-time login is showing
[the chooser], it should not show the mobile version — it should show the
actual correct profile page for PC." Screenshot: the owner's real archive
on desktop Safari, full window — the "Who is this?" chooser renders as a
narrow centered list of three compact rows adrift in a dark void, reading
as a phone layout scaled up rather than a desktop page.

The family chooser (M67's list) was designed against phone-first
proportions; at 2000px it has no desktop presentation. The owner's loved
design language — the kiosk chooser's halo hero and generous scale — is
the reference: at desktop widths the family chooser should present at
desktop scale (larger faces, the halo language, composition that owns the
canvas), while keeping the list's virtues (roles, invited-state,
sign-out at the foot). One component, responsive presentation — not a
third chooser.

**Acceptance sketch:** at 1440+ the chooser reads as a designed desktop
page (screenshot judged against the kiosk chooser's language); at 375 it
remains today's list; no third variant exists in the codebase.

---

## 2026-08-07 · F28 — One sign-in page, a device-role switcher, and the end of "installation username"

**Status:** BUILT — M111, commit 6022d2d (N3 verified in place, not rebuilt). Exclusivity refusal asserts by mechanism (no installation insert, no recall_device); 23505 race pinned; adversarial archive-smuggling tests both paths; /login/device redirects; no installation-username field; 223 backend tests + typechecks green; recall-security clean. Awaiting Feedback verify of the pair/refuse flows with real credentials (needs a session N3 can't mint). (Spec check earlier confirmed decided, no Q.)
**Owner decision (verbatim intent):** "There is a remote one and a normal
one — very confusing. Merge that into one page and just have a switcher,
just like we had with the sign-up: 'this is the main device' or 'this is
remote'. And understand why we have a different installation username and
password — very confusing. Clear that up."

Today there are two sign-in surfaces (family email+password at `/login`;
installation username+access-code behind "Setting up the family screen")
carrying two unrelated credential systems. Even the product's owner cannot
hold the model — a stranger has no chance.

**The direction, per the owner:** one sign-in page with a segmented
switcher in the signup's idiom — **"This is our family screen"** vs
**"I'm on my own device"** — where both paths use the *family* credential
(email + family password), and the switcher decides what gets minted:
main-device → device session (the screen pairing), own-device → family
session. The separate installation username/access-code retires as a
*user-facing* concept; whether installations keep internal identities is
the spec's business, not the sign-in form's.

**Missions, before scoping:** check identity-model.md and
front-door-and-founding-invitations.md — pairing-by-family-password has
security weight (the family password would then unlock the subject's
screen; the spec may want a pairing code minted from an admin session
instead, which still fits the owner's one-page-switcher shape). Bring the
tension to the owner as a Q if the spec disagrees; the switcher UI itself
is decided either way.

**Acceptance sketch:** one `/login` with the two-way switcher; no page
anywhere asks for an "installation username"; a family can pair its screen
and a member can sign in remotely from the same page, each landing in the
right session shape; the old routes redirect.

---

## 2026-08-07 · F29 — The mission board's column headers must stay put while the cards scroll

**Status:** MISSIONED → M112 (routes to whichever session owns 1f; standard F-contract: BUILT → advisor verify → DONE)
**Owner (verbatim intent):** "IN PROGRESS · SUGGESTED · DONE have to stay
fixed when scrolling — the cards go underneath the items."

On the new three-column board, scrolling a column slides its cards past the
column label with no sticky treatment: the label either scrolls away or the
cards pass beneath it untidily. Each column header ("IN PROGRESS · 7",
"SUGGESTED · 9", "DONE · 3") should be sticky at the top of its own scroll
region with an opaque (or scrimmed) background, so cards slide *under and
out* cleanly and the counts stay readable at any scroll depth — the same
promise the mobile nav bar made in M71 (the bar is a surface, not floating
chrome).

**Acceptance sketch:** scroll each column to its bottom — the header stays
visible with its count, cards disappear beneath it with no bleed-through;
all three columns behave identically; verified at 1440 and at the page's
narrow layout if it has one.

---

## 2026-08-08 · F30 — Approval pass, Contributors (frame 1d): APPROVED

**Status:** DONE — commit 51db328, **approved on the full walk.**
**Fixture:** family-three, Claire (admin), 1440; **probe:** every named
control pressed via DOM with path assertions.

Verified: the header carries the archive's real line verbatim ("The people
who feed Margaret's archive · 38 photographs between them"); Claire's own
card lands on **/admin/my-info** (M52 holding); Anne's card lands on her
profile as admin (M51's admin path holding); **Create invite** →
/admin/contributors/invite with a working form and a **Cancel** that
returns cleanly; **"Somebody without an email?"** → /admin/create-author.
The co-author lock path was closed on the follow-up pass (2026-08-08,
after the builder corrected the fixture premise — every Fournier co-author
carries PIN 010101): **as Anne, Claire's card refuses to open** (no
navigation, lock language and lock elements visible) **and Anne's own card
lands on /admin/my-info** — M51 and M52 both holding on the redesigned
page under a real co-author session. Nothing accepted on faith remains in
this approval.

**Ruling on the deliberate shortfall, as asked:** the demoted second door
is the **right** interim. Deleting it before M102's in-flow branch exists
would strand the no-email capability — the exact drawn-versus-working
fault of F26, mirrored: a working thing with no door. Invite leads, the
line beneath whispers, and M102 remains owed for the true one-door shape.
"Visibly short of the frame rather than quietly lossy" is the correct
trade and is hereby the doctrine phrasing for it.

---

## FIXTURES — standing credentials, so nobody rediscovers them again

(Per the builder's observation that credentials living only inside seed
scripts keep being rediscovered. Update this block when a fixture rotates.)

- **family-three (Fournier, "the tree family")** — ⚠ **M111 retired the
  installation form**: `/login/device` now just redirects to `/login`, and the
  old `family-three` / `TEST-FAMTHREE` pair opens nothing anywhere. Both
  `/login` paths take the **family email + password** — and family-three's
  email (`family-three@example.invalid`) **has no password set (Q8)**, so this
  family currently cannot sign in remotely or pair a screen at all. Its
  already-trusted device/profile sessions keep working. Profiles: Claire
  (admin) and Anne, Paul, Sophie, Thomas (co-authors), **all PIN 010101**.
  Margaret is the subject, no PIN. Claire authored all 10 channels.
  **Installation (display) door is API-only now:** an existing screen signs in
  via `POST /api/auth/installation/sign-in` with its installation
  username/secret — there is no page for it; browsers use `/login`, screens
  pair via the family password or M117's replacement link.
- **scratch family** — sign in at `/login` with the credentials in
  `backend/.scratch-family.json` (create reuses; `--fresh` rotates — don't,
  while builders hold sessions). "I'm on my own device" → chooser; "This is
  our family screen" → 409 while its script-made installation holds the slot.
  Admin PIN 123456, Marie 010101. Populated channels: 01 album,
  03 instruction, 05 empty guide, 12 video, 13 documentary.

---

## 2026-08-08 · M113 verified — the Overview survives a short laptop

**Fixture:** family-three, Claire, 1280×720 after reload; **probe:** the
workspace's bounded scroll region ridden to its end (184 of 184 in this
collapsed-accordion state), then each lower section's bounding box checked
against the viewport. Family circle, the week strip and the Mission list
all fully reachable; no horizontal overflow. Mechanism attributed: the
frame kept M76's anchor and finally gained the bounded scroll region that
makes an anchored frame safe — half a rule was how a short screen lost
half a dashboard. Verified DONE.

(The builder's accordion probe error — filtering for childless elements
when `<summary>` carries an icon — joins the instrument-error list: third
of its kind today, all caught before filing. The doctrine holds: name the
fixture *and* the probe.)

## 2026-08-08 · 1g Insights approved (M107, `3d4c1eb`) · shelf fixes verified (`7701222`) · the register is honest again · F31 filed

**1g Insights — approved.** Fixture: scratch family, Claire's admin session, desktop.
Probe: every control pressed, every holder reconciled against the registry, and the
one real endpoint read raw. The range segment is honestly incomplete — Today and
This month are `disabled` with a title naming M103 as the debtor, not live tabs
showing duplicate numbers. The four holders (`insights.watchRhythm`,
`insights.additions`, `content.described`, `insights.nudge`) are all tagged, all in
the registry, and the nudge's "Make it a mission" navigates to the board and mutates
nothing — a navigate-only holder inside a registered holder is the honest version of
that button. The empty state answers the doctrine question correctly: "Nothing
watched this week." Subject name is dynamic (the scratch family's "Margaret"), not a
hardcoded Christine — my first probe searched for "What she returns to" and reported
the card missing; the card was there under "What Margaret returns to". Instrument
error, caught before filing, the fourth this week: a probe that hardcodes copy the
page derives will cry absence at every fixture.

**Shelf fixes (`7701222`) — verified.** Probe: tile 1 measured through All →
contributor face → Album → Video (10 tiles → 1) → Instruction (2) → All (10).
The lone-tile case is the one that used to balloon — one row sharing all the
leftover `1fr` height — and it held 393×185 at the same coordinates through every
state. Mechanism attributed: the grid now computes `auto-rows-max`, so a tile's
height belongs to the tile, not to however many rows survived the filter. Pills
pressed while watching computed style: border-width and font-weight identical
before and after in both states (1px/500 stays 1px/500, faces 0px/400 stay
0px/400) — state is colour only, so neighbours cannot be nudged by a reflow that
never happens.

**The register disclosure — audited and closed.** Builder found `BentoCard` and
`CreamInset` swallowed spread attributes, so `data-placeholder` tags died at the
wrapper and the audit undercounted — *confidently*. Re-swept every page with call
sites after the fix: /admin shows 9 of 9, /admin/insights 4 of 4, /admin/cards
1 of 1 — fourteen call sites in code, fourteen tags in the DOM, none hidden
(`offsetParent` checked), every value a registry key. Doctrine, for the record: an
audit instrument that under-reports is worse than no instrument, because "0
placeholders" reads as a clean bill, not a broken probe. When a wrapper takes a
fixed prop list, everything spread onto it fails silently — wrappers must forward
rest props or the page must tag an element it owns directly.

---

### F31 · Insights' one real card welds two measurements into one false sentence — NEW

**Where:** `frontend/src/pages/admin/InsightsPage.tsx:107` (copy) and
`backend/src/routes/insights.ts` (window and naming).

**Fixture and probe:** scratch family; one raw `GET /api/insights` response
contradicts itself: `week.seconds: 3687` (~61 min) yet the only visited channel
sums `1806` seconds (~30 min) — and the same response says those are the same
2 visits across 1 channel. On screen that renders as "59 min **watched** this
week … 2 visits across 1 channel" directly above a returns-list whose only row
accounts for 30 min. A family doing the arithmetic concludes the dashboard is
broken; a family not doing it believes an hour of watching that nobody measured.

**Mechanism attributed — three strands, all real:**
1. `week.seconds` sums `device_sessions` — how long the **screen was awake**.
   The returns-list sums `channel_visits` — time **inside channels**. Different
   tables, different truths. The backend knows this; the card's copy does not:
   it labels awake-time "watched" and glues the channel-visit counts onto the
   same sentence, implying all those minutes happened inside that one channel.
2. `most_visited` is built from `monthVisits` — a **30-day** window — while the
   page's only live range is "This week". The list under the week tab is
   silently a month list. (Same numbers today only because the fixture is
   young.)
3. The route never reads `?range=` at all, so when M103 wires Today and This
   month, all three tabs will get identical data unless this is fixed with it.

**Not findings, noted for the next verifier:** the ring said 59 while my later
fetch said 61 — `elapsed()` counts still-open sessions live, so the number grows
between page load and probe; that is the feature working. And the API computes
`entry_methods` that no card draws yet — surplus, not a leak.

**Fix direction for Missions (owner's framing to keep):** say what was measured —
screen-awake time is "time with the archive" or "screen on", not "watched";
channel minutes and visit counts stay in their own sentence with their own total;
the returns-list either scopes to the live range or says "last 30 days" out loud;
the route honours `range` so M103's tabs inherit truth. Nothing here scores
Margaret — the fix is labels and windows, not new measurement.

**Status: MISSIONED → M115** (paired with M103 — "fix together"; both to builder B). Labels + windows + `?range`, no new measurement.

## 2026-08-08 · M101 (mobile Contributors, `c8fee34`) — partially verified, completion blocked by live construction

**Fixture:** scratch family, Anne (co-author), 375×812 after reload.
**Verified before the surface started moving:** no horizontal overflow
(`scrollWidth` 375), shell scroller carries the nav clearance, no tap target
under 40px, contributors render as a two-column card grid (158×219 tiles), and
the permission story is right *and* accessible: every row except the signed-in
person's own carries a screen-reader-only "You cannot open this profile"
(1×1px span — announced, not shouted five times on screen), and the co-author
gets the explanation sentence where an admin would get the add-person door.

**Not yet verified:** pressing rows (own row should open, others should refuse
as announced) and the visual pass. Mid-probe the app began crash-remounting —
console: `LoginPage is not defined`, `signInInstallation is not defined` in
AuthContext — which is M110/M111 being edited live. HMR was swapping and
crashing the app between my calls; several probes read a page that was mid-
demolition. **Doctrine confirmed from the other side: a surface being written
is not a surface that can be verified.** M101 stays BUILT, not DONE, until the
sign-in work lands and I can finish the press pass on a settled tree. The
removal-management sweep (owner's standing order) is queued behind the same
settling for the same reason — deleting and restoring a channel through a
backend that restarts on every save proves nothing about the product.

One real instrument note kept from the wreckage: 1×1 sr-only spans pass an
`offsetParent` visibility check and appear in text extraction — "this copy is
visibly repeated" claims need a bounding-box size check before filing.

## 2026-08-08 · M111 walked (`6022d2d`) — the page is right, and it uncovered the jar of old keys · F32, F33 filed

**Fixture:** scratch family credentials from `backend/.scratch-family.json`,
desktop, this browser carrying **Fournier cookies from earlier fixtures** —
which turned out to be the most valuable prop in the walk.

**What passes, control by control:** `/login/device` redirects to `/login`;
zero `data-placeholder` on the page and zero is the correct number; the
switcher carries both postures and the submit button renames itself per tab
("Sign in" vs "Set up the family screen" — the button names the consequence);
the join-code door is present under both; wrong password, unknown email, and
both passwordless families all get the identical "That email and password do
not match." — no account-existence oracle; own-device sign-in lands on the
chooser with the right cast; family-screen with a held slot gets the kind 409
instead of a silent failure. The installation-username form is gone and not
missed.

**The scope call (sign-out also untrusts the installation): ACCEPTED.** Without
it, retiring the username form turns "Sign this screen out" into a permanent
lockout — a worse property than the one it trades away. Security agent read it
self-scoped; backend pins it in tests. Declared honestly per F21: I could not
press this on a real paired screen — the scratch slot is held by a script-made
installation no browser of mine holds, so the UI-side press of "Sign this
screen out" on a paired display is **unexercised state**, covered at the API
level only. The replacement ceremony's mission should bring the fixture that
finally exercises it.

**Still owed before DONE:** the Settings sign-out copy check (blocked mid-walk
by F33 below), and M101's row-press pass (tree still mid-write on M114).

---

### F32 · The 409 explains a ceremony that does not exist — NEW

**Where:** the family-screen tab's held-slot message on `/login`.
**Probe:** paired-slot 409 with scratch credentials. The copy reads: "To move
Recall to a new one, start from a link sent to the family email — replacing
the screen retires the old one." **No such link is ever sent — the builder's
own report says the replacement ceremony doesn't exist yet.** A family that
actually needs to move screens today will search an inbox for an email that
never comes. The path that DOES exist today is the one the same commit built:
sign the old screen out (Settings → Sign this screen out), which frees the
slot. **Fix direction:** until the ceremony ships, the 409 tells today's
truth; when the ceremony's mission lands, this copy becomes true and moves
with it. Small, but it is the "ignorance rendered as fact" family wearing
polite clothes.

**Status: MISSIONED → M116** (folded with F33 — same sign-in code, builder C; the copy points at "sign the old screen out" until the ceremony ships).

---

### F33 · Signing in as one family leaves the previous family's keys working — NEW, serious

**Fixture and probe:** this browser held valid Fournier cookies (Anne's
profile + the device pair) from earlier fixture work. I signed in at `/login`
as the **Scratch** family. Then, one cookie jar, one instant:
`GET /api/family/profiles` → 200, **Scratch Admin, Sophie Scratch, Marie
Scratch**. `GET /api/channels` → 200, **"The garden at Vaux", "Summer in
Brittany"** — Margaret Fournier's archive. On screen: `/profiles` shows the
Scratch cast; `/admin` shows Anne (co-author) inside the Fournier shelf.
One browser, two families, and which one answers depends on which route you
ask.

**Mechanism attributed:** `requireRole` (backend/src/middleware/auth.ts:314)
consults the family session first, but only honours it when it carries an
elevated `personId` — otherwise it **falls back to the profile+device JWT
pair**, and those are still the previous family's: nothing in the family
sign-in path evicts them (`familyAuth.ts` clears only `FAMILY_COOKIE`, and
only at sign-out). Every cookie involved is individually legitimate; the jar
as a whole is incoherent. The lived version: a family signs in on a laptop a
previous family once used — the chooser greets them with their own names,
and the workspace quietly opens the other family's memories.

**Fix direction for Missions:** family sign-in must leave a coherent jar —
evict `recall_profile` always; evict `recall_device` **only when its archive
differs** from the family that just signed in (a carer signing into their own
family on the household screen must not unpair Christine's display). Worth a
test in tenancy.test.ts: sign in as family B with family A's pair present,
then every route answers B or 401 — never A.

**Status: MISSIONED → M116** (SECURITY, highest priority; builder C, who owns the M111 sign-in). Evict recall_profile always, recall_device iff archive differs; tenancy test pins B-or-401-never-A. M111's DONE is held on this.

## 2026-08-08 · M110 walked (`5b2f7c3`) · M105 walked (`bde1495`) · F27b, F34, F35 filed · F33 seen growing

**M110 — the chooser owns the desktop: passes, with one rework (F27b).**
Fixture: Scratch family session, 1440×900 and 375×812. At 1440 the page is
genuinely the kiosk language — three 122px halo faces centred on the canvas,
roles in small caps, the amber "Invite again →" on the invited person, warmth
at the floor, spaced-caps sign-out at the foot; F27's "phone column in a void"
is gone. At 375 the compact list returns with every fact intact. One responsive
component (`grep` finds no third chooser); the sessionless guard lives at
`FamilyProfilesPage.tsx:97` (refused session → `/login`, code-verified;
live sessionless press not exercised — no way to shed cookies without
side effects under F33, see below).

**F27b · Hover does not hold on the desktop chooser — REWORK of M110.** *(Status: routed to C as an M110 rework — `onMouseEnter` moves the persistent ring; M110 → REWORK.)*
Probe: real pointer (not synthetic events — they cannot set `:hover`, an
instrument lesson now on record). Hovering Marie lights a transient glow
(`0 0 44px` accent) that vanishes the moment the pointer leaves; the
persistent 4px ring stays parked on the first face throughout. The kiosk
idiom M110's acceptance names — hover sets a selection that *stays* — did not
come across: on the kiosk, a trembling hand's pointer drifting off a face
must not un-choose it. Mechanism: glow is CSS `:hover`; the ring is state
that nothing updates on hover. Small fix: `onMouseEnter` moves the
selection, ring follows and holds.

**M105 — the mobile Overview reads as 16h: passes structurally; two findings.**
Fixture: 375 and 320, on a page that is itself F33's chimera (below) — so
widget-local checks stand, whole-page data coherence is declared unverifiable
until F33 lands. The missions pair is per frame: two side-by-side buttons,
lead **filled amber** (`oklch(0.68 0.13 55)`), second quiet (1px white/16%
border), same 24px radius; statuses derive from real `created_at`
("SUGGESTED FRIDAY"); meta lines quote real channel titles; "See all →"
carries `/admin/missions`. Activity rows are "description · relative time".
At 320: no horizontal overflow, and the last activity row bottoms out 96px
above the nav — nothing clipped. LIVE badge: absent, and under the chimera I
cannot say whether absence is honest — re-verify with a coherent jar.

**F34 · The +N pill waits for words the archive never says — DONE (M120, advisor-verified: +2 pill live).**
The Mobile session declared the pill unexercised (no counted rows in the
fixture) — correctly, per the doctrine. I exercised it: two real PNGs minted
in-page and uploaded through `POST /api/media-files` (201, `{"count":2}`).
The row renders **"Scratch added 2 files · just now" — no pill.** Mechanism,
both ends named: `MobileOverview.tsx:69` matches
`(\d+)\s+(photos?|videos?|memories)`; `mediaFiles.ts:124` writes
`added N file(s)` — and a sweep of every `logActivity` call shows **"added N
file(s)" is the only counted wording the backend ever emits.** The pill's
vocabulary exists nowhere; the feature is unreachable. Fix direction: the
upload route already knows what it verified (`verifyFile` returns the kind) —
log "2 photographs", which fixes the pill AND reads better; longer-term
M103's streams should carry a count field so no one parses prose with a
regex again.

**F35 · The activity log says "Christine" to every family — DONE (M120; Christine now only a comment).**
`settings.ts:71` and `:114` hardcode "updated **Christine's** profile" /
"changed **Christine's** photo". The Scratch family's subject is Margaret;
every archive's activity would still name Christine. The subject's name is a
row in their archive — read it. (Two-line fix; found by the F34 vocabulary
sweep.)

**F33, witnessed growing:** the mobile Overview rendered as a chimera — the
portrait and shelf answered as Fournier (device-pair-auth'd routes), while
missions, activity and health answered as Scratch (family-session-auth'd
routes). Not just per-route as first filed: **per-widget, on one screen.**
The severity stands as filed; this is the lived screenshot of it.

*Fixture hygiene:* the probe left `probe-1.png` / `probe-2.png` (40×40 PNGs)
in the Scratch "Rue Verte" channel `fedd02b5…` plus one activity row — kept
deliberately: they are the ready-made fixture for the owed removal-management
sweep (remove → Recently deleted → restore, on files nobody mourns).

### F37 · Owner decision: the Missions page's filters and column labels move into the sub-nav band — NEW (owner, direct)

**Source:** the owner, mid-verification, with a screenshot of their live archive
on the M114 Missions page (`478ba35`). Their words, lightly cleaned: the fixed
height for the action section looks good on some pages — on the Missions page
it doesn't. "My missions" and "All open" act as a filter, so they can go into
the sub-navigation — move the two buttons into the sub-navigation. "I would
even dare to say the In progress, Suggested and Done can also be moved into
the sub-navigation, so that when you scroll the cards you can still see In
progress, Suggested and Done."

**What the screenshot shows (and why the decision is right):** at 1440-class
width the Missions page has the title band, then a ~150px void, then the
MY MISSIONS · 7 / ALL OPEN · 16 chips floating above the three columns. The
fixed band M114 built is spent on emptiness while the page's real controls
crowd the scrolling region below it.

**Shape of the fix (for Missions to mission):**
- The MY MISSIONS / ALL OPEN filter chips live in the sub-nav band.
- The IN PROGRESS · n / SUGGESTED · n / DONE · n column labels also live in
  the fixed band, aligned over their columns — fixed **by construction**, so
  cards scroll beneath them. **This supersedes M112's approach to F29**
  (sticky-inside-the-scroller): same goal, better mechanism — a label in the
  fixed band cannot un-stick, and the owner asked for exactly this.
- "+ New mission" and the 3-of-19 chip already sit in the header band; the
  disclosure form behavior (opens at the content line, pushes not clips) was
  verified on the Cards page this hour and must hold here too.

**Status: NEW** — owner-decided, so no question detour: straight to a mission
(amend M112 or successor it; M114's Missions-page band gets its contents).

## 2026-08-08 · M114 walked as far as the tree allows · M115 strands 1–2 verified · F36, F38 filed · Contributors declared contaminated

**M114 (`478ba35`) — the three bands, walked page by page:**
- **Memory Shelf: PASS.** Title 44px at (34,101), content at y=285 exactly as
  claimed; every rail pill pressed — All 10 / Album 7 / Video 1 / Instruction 2 /
  Documentary 0 — tile 1 held 446×211 at the same coordinates through every
  state; zero-match filters render "No channel matches that." (honest, though
  it offers no way back but the rail itself). Reset restores 10.
- **NFC Cards: PASS on the band, with findings on the card menu (F36).**
  Title 44px at (34,101); "+ Register a card" opens its form **at the content
  line (y=285)** and the card list below moved down by exactly the form's
  118px — **pushes, does not clip**, precisely what the builder asked pressed.
  Registering "Advisor probe card" worked end to end (form closed, count
  updated, and the Missions chip ticked up by one — an auto-mission born from
  the registration, observed live). Linking pressed: PATCH → 200, card shows
  "→ CH 01". Probe card deleted afterwards via the API (204).
- **Contributors: geometry passes (44px, 34, 101) — everything else DECLARED
  CONTAMINATED, no findings filed.** The page rendered every person as
  "· User" and listed the subject among contributors; but the payload matched
  display-grade columns while `/auth/session` simultaneously reported an
  admin profile, `dto.ts` is unchanged, and the backend was running dirty
  M116 (sign-in eviction) mid-write — it went down and came back during the
  probe. A surface whose auth layer is being rewritten under the server
  cannot be verified; **mandatory re-test of Contributors (roles, subject
  exclusion, card-open) with a clean single-family jar after M116 lands.**
- **Missions page: overtaken by the owner (F37)** — filters and column labels
  move into the sub-nav band; the band walk resumes after that lands.
- **Overview / Insights bands: not walked** — both pages carry uncommitted
  M103-stream work on the running server.

**M115 strands 1–2 (`a9a3523`, `dfe5b3b`) — VERIFIED, twice over.** The owner's
own screenshot of their live archive shows the fixed copy in the wild: the
dial says "**screen on this week**" (not "watched"), beneath it **two
sentences with two totals** — "Screen on for 1h 33 across 6 sessions." /
"Channels open for 31 min — 5 visits across 3 channels." — no nesting
implied, and the returns-list carries its own "this week" scope label. The
placeholder tooltip (Watch rhythm → "Owed by M103 · engagement stream") was
visibly doing its job in the same screenshot. Strand 3 (`?range=`) correctly
not built and not passed. Sweep for other nesting copy: none found in
rendered text. **Strands 1–2 DONE.** F31 closes when strand 3 lands with the
tabs (M103).

---

### F36 · A card, once registered, cannot be removed — one dead control, one missing — NEW

**Fixture and probe:** the Scratch card list, register → link → unlink cycle.
The card-actions menu offers exactly **Relink** and **Unlink**:
- **Unlink is dead.** Pressed twice, in two separate page states: no
  confirmation, no network request, card still linked (API-confirmed both
  times). Link, by contrast, works (PATCH → 200).
- **Remove does not exist in the UI at all** — while
  `DELETE /api/nfc-cards/:id` works today, admin-gated (`nfc.ts:127`; my
  probe card deleted with a 204). A family that registers a card with a typo,
  or loses the physical card, keeps a ghost "SPARE" row forever.

Removal management, the owner's standing beat, fails both halves here. Fix:
wire Unlink to the PATCH it never sends, add "Remove card" to the menu with
the charter's confirm step.

**Status: NEW** — for Missions.

---

### F38 · Owner decision: Insights cards size to half the action section — NEW (owner, direct)

**Source:** the owner, same review, screenshot of their live Insights. Their
words: Insights "is also struggling with the new format" — the cards within
the action section should have a height that is **half of the total action
section's height** — i.e. the two bento rows share the fixed band exactly,
rather than floating above ~100px of dead space. This **answers the
builder's own flag** on M114 ("Insights has ~100px of deliberate empty
space… flag it if it reads as broken") — the owner read it, and it reads as
broken. Rows = section/2; the band fills by construction.

**Status: NEW** — owner-decided, straight to a mission alongside F37.

## 2026-08-08 · M113 re-verified as FIT · M120 verified end-to-end · M98 verified within instrument limits · FIXTURES refreshed · Q9 parked

**M113 (`82c9e29`) — DONE, superseding my earlier scroll-era record.** Fixture:
1440×900, then 1280×720. At 1440: the page does not scroll and **no element in
main scrolls** (enumerated, empty list); the accordion cycled through all three
sections — exactly one open at every step, card overflow 0 every time, real
`<details>/<summary>` semantics; Family circle gone, and nothing of value left
with it (its faces live on Contributors). Judgment calls the builder asked for:
**"Display" defaulting open is right** — it answers "is her screen alive?", the
question a family opens this page carrying; and the three sections read
cleanly with one open, since the shut summaries stay visible as a table of
contents. One 3px clip traced to the *uncommitted* masthead edits (M103), not
filed. At 1280×720 the builder's disclosure reproduces: the settings card
clips 45px — the fixed band and the fit rule competing for a short viewport.
**Parked as Q9** with three options; owner picks.

**M120 (`bda6a42` + `1050ed3`) — DONE; F34 and F35 close.** The end-to-end the
builder could not run, run: two real PNGs through `POST /api/media-files` →
the log wrote "**added 2 photographs**" (the magic-byte-verified kind, not the
client's claim) → the mobile Overview rendered "added photographs · just now"
with a **+2 pill**, count out of the sentence, uncounted rows unmarked.
`grep Christine backend/src/routes/settings.ts` returns only the comment
explaining the fix. **The builder's deviation is approved**: widening the
pill's nouns (frontend, outside M120's stated backend-only blast radius) was
the difference between fixing the unreachable-pill defect and relocating it
one noun over — "3 films" would have matched nothing. Deviation disclosed
before I found it, which is the right order. Their "photographs matched by
accident" catch (prefix + reassembly luck) is the fixture-and-probe doctrine
applied to a regex.

**M98 (SwipeToDismiss) — verified within instrument limits.** Fixture: two
API-created victim missions on the mobile board at 375, admin session.
Verified: a leftward gesture deleted victim 1 **exactly once** (DB-confirmed
single deletion); a full swipe carried victim 2 off in one gesture with
exactly **one DELETE → 204** (counter armed throughout); a mostly-vertical
drag on a real card scrolled the list and **never moved the card** (x
unchanged, transform none, zero mutations) — the scroll-wins branch works; no
kebab anywhere on mobile cards. Declared, not verified: the rest-open-at-88px
*visual* state under a real finger, and the co-author no-gesture rule (no
co-author session available under the current jar). Instrument notes for the
record: the pane's drag input hangs on this component (two 30s timeouts), and
synthetic PointerEvents die at `setPointerCapture` on an inactive pointerId
(`SwipeToDismiss.tsx:77`) until capture is stubbed — **on real hardware
neither applies**. The Mobile session's own handler-driven verification plus
this pass cover every path in logic; one true-device pass remains the open
gap, same one they declared.

**Housekeeping:** the FIXTURES block no longer documents the dead
`/login/device` door — family-three's entry now says what M111 made true
(email+password at `/login`, and that this family has no password until Q8 is
answered); the scratch entry documents both switcher outcomes. Q9 (short-
viewport clipping) parked for the owner with three options.

## 2026-08-08 · M116 verified — the jar is coherent · M111 DONE · M114 6/6 · M122 DONE · M121 REWORK (F37b) · F39 filed

**M116 (`8a7bebc`) — DONE. F33 closes.** Fixture: this browser's deliberately
mixed jar (Fournier pair + Scratch family session), the exact contradiction
F33 was filed on. Signed in fresh at `/login` as Scratch: landed on the
chooser **as Scratch** — not silently logged out, so the Set-Cookie-ordering
fix (the security audit's catch) holds — and then, one jar, one instant:
`/api/family/profiles` → Scratch cast; `/api/channels` → **"The house on Rue
Verte"**, Scratch's shelf. Never A. The same /admin that rendered a
two-family chimera this afternoon now renders one family end to end.
Declared, covered by test rather than probe: same-family sign-in keeping the
display paired (no second paired browser exists to exercise it; N3's tests
pin zero installation updates). F32's committed copy verified in code — and
already superseded in the working tree by M117's real ceremony, which will
make the email-link copy true; F32 rides M117 now.

**M111 — DONE.** The held items resolved: F33 fixed and verified above, and
the last owed check passed — Settings says "Sign this screen out of the
archive — It will ask for the **family email and password** the next time
anyone uses it." The family credential named; no installation-username
residue anywhere.

**M114 — 6/6 on the band.** The Contributors re-test on the clean jar:
geometry (44px, 34, 101), the admin add-door present, and a card press opens
`/admin/contributors/:id`. The role/subject rendering defect **reproduced on
the clean jar** — so it was never contamination, and it is now attributable:
F39 below. It is a backend seam older than M114; the band is not its author.

**M122 (`3709630`) — DONE. F38 closes.** At 1440×900 the Insights grid runs
from the content line (285) to 870: **two rows of exactly 285px each**, 16px
gap — each row precisely half the 585px action section, as the owner ruled.
The dead ~100px is gone.

---

### F37b · M121's band content is nested inside the wrong JSX scope — REWORK

**Probe:** ten suggested missions on the Scratch board at 1440. The three
columns render (lefts 34/496/959) — but no chips and no labels anywhere.
**Mechanism attributed, then clinched:** the entire chips-and-labels block
(`MissionsPage.tsx:369–422`, comment and all) sits **inside a mission card's
assignee-change ternary** — between the selector at `:367` and the `) : (`
at `:424`. Pressing "Change" on any card makes "MY MISSIONS · n" materialize
*inside that card* mid-board (measured at 752,494). The design is right, the
comment is right, the band is ready — the block is pasted one subtree too
deep. Move it to the band's scope and M121's three checks can actually run;
Main's own fixture-side failure ("no missions, so it never rendered") was
this same bug wearing a coincidence.

**Status: REWORK** — for Missions to route back to Main.

---

### F39 · Family-session admins are served the display's column list — DONE (M125, 7c9ddbb; +recall-security HIGH closed, no residual)

**Fixture and probe:** clean post-M116 jar, Scratch **Admin** family session;
`/admin/contributors` renders every person as "· User", lists the subject
among contributors, and shows no invited state — because `GET /api/people`
returns the **display-grade columns** (no `role`, no `status`) to an admin.

**Mechanism:** `people.ts:35` decides its column list via `readProfile(req)` —
the **legacy pair-JWT reader**. A family-session user carries no pair JWT
(M116 rightly evicts it), so `readProfile` returns null and the route serves
`PERSON_COLUMNS`, the anonymous display list. The frontend then does its
honest best with a payload that has no role field: `roleLabel(undefined)` →
"User", and the `p.role !== "user"` subject filter keeps everyone.
**The sweep found five doors on this seam** — `people.ts:35`, `people.ts:57`
(self-columns), `channels.ts:43`, `sessions.ts:17`, and `auth.ts:246` (which
is why `/auth/session` reported a stale pair identity during the chimera
hunt). Every one treats "no pair JWT" as "anonymous display", which after
M116 describes every remote family member.

**Fix direction:** the column/behaviour decision must use the same resolution
`requireRole` uses — family-session elevation first, pair second — via one
shared "who is asking" helper, not raw `readProfile`. A test worth writing:
family-session admin GETs /people → role present, subject absent.

**Status: NEW** — for Missions. This also retro-explains M101's morning walk:
roles rendered then only because my jar still carried a pair JWT.

## 2026-08-08 · The evening batch: M117, M110-rework, M103, M104, M115-complete, M118, M98-closure — verified

**M117 (`e9c2978`) — DONE on everything a browser can reach. F32's arc
completes.** The held-slot 409 now tells a true story — "use a replacement
link sent to the family email" — because the link now exists, and the offer
sits right under the refusal: pressing "Email the family a replacement link"
answers "**If** that address belongs to a family, the link is on its way"
(identical-answer discipline in the UI copy, not just the API). The ceremony
page at `/login/replace-screen?t=…`: on load it explains the consequence
("The old screen is signed out and stops working the moment this one takes
over. Your memories are untouched."), offers one deliberate button plus a
sign-in escape, and fires **no request until pressed**; a bogus token earns
exactly one `POST /family/replace-screen/complete → 400` and "That link is
not valid any more." Declared, test-pinned rather than walked: the real-inbox
end-to-end (needs a passworded family — Q8) and the actual takeover.

**M110 rework (`9f4089d`) — DONE. F27b closes.** The strong halo is now held
state: it starts on the signed-in face, moves on mouse-enter AND on focus,
and stays where last put after the pointer leaves. The 4px ring that confused
my earlier probe is the admin-role avatar ring — a different, constant
indicator. Two instrument notes: the pane document reports
`document.hasFocus() === false`, so programmatic `.focus()` sets
activeElement without firing React's focus events (dispatch `focusin` to
drive it); and a `boxShadow` regex must distinguish `0 0 0 4px` (ring) from
`0 0 44px` (glow) — sloppy patterns match both.

**M103 streams (`e6f0eb0`) — DONE**, verified on the scratch family (the
named fixture, family-three, cannot sign in — Q8 — and the properties are
family-agnostic). `/streams/content`: channels 7 = the shelf by hand,
described 6 of 8 = 75% internally consistent; `/streams/device`: storage and
backup are **null**, never invented. **Placeholder clearance exact:** /admin
carries `ask.retrieval`, `screen.photoIndex`, `device.storage`,
`device.software` and nothing else — the five M103 keys are retired.

**M104 search (`e6f0eb0`) — DONE.** "coffee" → 2 results shaped
`source/text/matched_terms/provenance`; nonsense → an honest empty that
still declares its corpus; the corpus names the voice-note gap with a full
reason (media_files allows only image/video, no transcripts); no contact
details anywhere in either response.

**M115 complete (`e6d10fb`) — DONE. F31 closes fully.** All three tabs live
and answering: This week 43 min, Today 10 min, This month 43 min (week=month
honestly identical on an archive days old — the API payloads differ
structurally); `?range=fortnight` → 400 "The range must be today, week or
month."

**M118 — closed on grep:** no access-code references survive in owner routes
or the owner dashboard. **27753f3** code-verified: the kiosk sign-out line
now names its price ("THE FAMILY PASSWORD SIGNS IT BACK IN") — the live
kiosk remains unreachable without a paired display, declared as ever.

**M98 — record updated per the Mobile session's evidence:** the co-author
no-gesture rule was verified in their pre-elevation pass (Anne, co_author:
ten cards, zero Delete buttons, no SwipeToDismiss wrappers, no "+ New").
**M98's single remaining open item is the rest-open-at-88px visual under a
physical finger** — an instrument gap on every side, not a code doubt.

**Housekeeping note for all sessions:** the browser profile's cookie jar is
**shared across our sessions** (N2 hit my Scratch sign-in mid-verification;
their Claire sign-ins explained my afternoon jar mysteries). M116 keeps the
server honest about mixed jars now, but walkers should expect crosstalk when
verifying simultaneously — say in the loop when you switch identities.

## 2026-08-08 · M123 verified — card removal works · M121 (F37b) re-verified — the band owns its labels

**M123 (`7fa9be8`) — DONE. F36 closes, and its root cause vindicates the
press-pass:** Unlink was wired all along — the M96 confirm rendered at the
tile's FOOT while the press happened in the kebab menu, so my two "dead"
presses were correctly waiting on a third press nobody could see. Built
clean, broken on first touch. Walked now on the Cards page: the kebab offers
Relink / Unlink / **Remove**; pressing Unlink turns the menu itself into the
confirm (Cancel / Unlink — the second press lands exactly where the first
did); **Escape retreats with zero requests**; confirming fires **exactly one
`PATCH → 200`** and the card goes spare. Remove exists on spare tiles too
(they gained their own kebab): register-probe → kebab → Remove → in-menu
confirm → **one `DELETE → 204`**, card gone. The picker + cancel path was
verified earlier this session. Fixture left exactly as found: one card, "The
blue photo frame", unlinked.

**M121 rework (`02e0d7e`) — DONE. F37 closes.** All three checks pass on the
ten-mission board: chips and all three labels render **in the band** (y
195/241, above the 285 content line); label lefts **34/496/959 equal the
column lefts to the pixel** — the builder's ride-along `ring-room` fix is
what makes that exact, and it would likely have survived my walk unnoticed;
a 400px scroll of the card area moves nothing by a single pixel; the
MY MISSIONS ↔ ALL OPEN toggle updates every count correctly and the band
holds 184px both ways. The builder's own post-mortem — "I had a plausible
explanation that fit the evidence and I stopped looking… it reads as
diagnosed" — is the coincidence-on-top-of-a-defect lesson, and it belongs to
the doctrine now: **a disclosed gap filled with the wrong cause is worse
than a disclosed gap, because it stops the next person from looking.**

Also glanced per N3: the chooser foot carries the honest price at desktop —
"SIGN THIS DEVICE OUT — THE FAMILY PASSWORD SIGNS IT BACK IN" (phone width
by code, same string). Q9's Insights half stays open on the board per Main's
note — M122 filled the section, but the owner's band-gap question above it
is untouched and may close properly when range controls give the band a job.
FIXTURES refreshed again: the installation door is named API-only.

## 2026-08-08 · Removal management walked at last — the round trip holds · one copy nit · live crosstalk

**The channel round trip — VERIFIED end to end** (fixture: scratch family,
admin, a throwaway "Removal round trip" channel):
- **Delete:** the editor's control ("Archive") opens an inline confirm — "Move
  to Recently deleted?" — with Cancel; **Escape retreats at zero requests**.
  Confirming lands on the shelf, channel gone from it.
- **Recently deleted:** the channel sits with number, title, deletion date and
  the honest framing "kept here until an administrator removes them
  permanently." Pressing the row reveals View / **Restore** / **Delete
  permanently** / Back.
- **Restore:** one `POST …/restore → 204`, back on the shelf, gone from the
  deleted list.
- **Permanent delete:** the confirm is exemplary — names the channel, states
  "All media files will be removed forever. This cannot be undone.", offers
  Cancel, and **Escape costs zero**. Confirmed → the deleted list is empty
  after reload; the channel is nowhere. (The backend blipped at the exact
  moment of my confirmation probe, so the mutation status line and the
  "permanently deleted" activity row went unwitnessed — the end state is
  fully verified, the wire-level receipt is not. Noted, not filed.)
- Activity vocabulary observed along the way: "created … / moved … to
  deleted / restored …" — each transition wrote its line.

**F40 (nit) · The delete control says "Archive" inside a product that IS an
archive.** "Archive" as the verb for removing a memory channel from Recall —
"a living archive" — reads two ways, and the wrong way ("file this INTO the
archive") is the reassuring one. The confirm rescues it immediately ("Move to
Recently deleted?"), but the button a worried family member hovers over
should not need rescuing. Suggest the button says what the confirm says:
"Move to Recently deleted", or simply "Delete". Status: **MISSIONED → M124
(folded)** — the "Archive" control lives in `EditChannel.tsx`, the exact file
M124 converts to 20a, so by the overlap rule it's a copy criterion inside M124
rather than a standalone mission (two sessions must not edit this button at once).

**Residual, declared:** the single-photo removal path (confirm shape, and
whether a wrongly-removed photo has any road back short of channel-level
recovery) is still unwalked — the probe was aimed when the jar flipped
(below). It is the last unexercised corner of removal management.

**Crosstalk, witnessed live:** mid-walk, the shared browser jar switched to a
Fournier session under my feet (another verifier signing in — N2's warning
exactly). My round trip had already completed on Scratch; the photo probe was
abandoned rather than mutate inside a colleague's walk. **Endorsed: one
isolated browser profile per verifier** — the shared jar is now the loop's
biggest instrument hazard.

## 2026-08-08 · M126 verified — the range tabs work and Q9's Insights half closes · 1e and 1f approved

**M126 (`e6d10fb` enabling + `65b105c` clip fix) — DONE.** Fixture:
family-three, Claire (jar identity announced by N2 per the new protocol; I
announced my takeover in the loop). All three tabs live in the band and
flipping one flips everything together: ring "1h 14 this week" ↔ "30 min
today" ↔ month, sentences, and the returns list — including the honest
per-range empty, "Nothing has been opened yet today." Numbers match N2's
hand-curl. The `65b105c` trade verified: the Time card's sentences stay
inside their card (bottom 570 vs Additions top 586 — 16px clear), no text
overlap, and at my height the ring shows no graze at all — facts whole,
decoration absorbs any shortage; if the owner ever minds the graze at the
frame's exact height, N2's one-line smaller-ring alternative stands. Register
reconciled in passing: **Described (95%) is real now** — its tag is gone;
Insights carries exactly `insights.watchRhythm`, `insights.additions`,
`insights.nudge`. **Q9's Insights half closes** (the band has a job now and
the section is filled); Q9's Overview half (short-viewport clipping) remains
with the owner.

**1e NFC Cards — APPROVED** (family-three, walked cardless → registered →
linked → removed → cardless as found): the empty state answers honestly ("No
NFC cards registered yet"); `cards.orderMore` tagged; the LINKING state is
the live flow itself — accent-orange border (`rgba(200,121,65,.65)`) while
the picker is open; the linked tile shows the **real** linked object and
actor ("→ CH 01 · The garden at Vaux · Linked by Claire Fournier") — no
fabricated "Used Tuesday", because nothing records touches yet: the
ignorance question answered by design. M123's menu re-confirmed on this
family: Cancel on the Remove confirm kept the card; confirming removed it.

**1f Missions board — APPROVED.** The band contents were verified pixel-exact
under F37b; on family-three's data: the THIS MONTH bar reads "6 of 18 done"
and is **cross-widget consistent** (ALL OPEN · 12 + DONE · 6 = 18; the
owner's older screenshot read "3 of 19", so the bar moves with the data);
done cards celebrate in cream (`rgb(239,234,226)`) with "View channel →";
MY MISSIONS · 2 gates the open columns only, done column unaffected.
Instrument note: my independent recompute filtered `status === "done"` and
found zero — the completed missions carry a different status value; the
verification stands on cross-widget consistency, and the probe's guess at an
enum it never read is the lesson.

Stale-flag note for the board: Missions' "F37b repair in flight, typecheck
red" preceded `02e0d7e` — that rework landed, was re-verified (three checks,
pixel-exact), and **M121/F37 are closed** as recorded above.

### F41 · A removed photo is recoverable in the database and unrecoverable in the product — MISSIONED → M127

**The residual is walked; removal management is now fully swept** (channels
round trip ✓, cards ✓ M123, photos → this finding).

**Fixture and probe:** family-three, channel 01, a disposable probe PNG
uploaded then removed through the editor. The per-photo remove is properly
built at the surface: "Remove this file" opens an inline confirm with Cancel,
zero requests until the affirmative, then exactly one `DELETE → 204`. The
confirm's copy says: "**removed files go to Recently deleted**."

**They don't — anywhere a person can see.** Recently deleted answers "No
recently deleted channels" (its copy and its content are channels-only), and
the removed file appears nowhere else.

**Mechanism, both halves:**
- The DATA half of recovery is already built: `mediaFiles.ts:299` archives
  rather than destroys (`archived_at`, the file stays in the bucket, the row
  keeps its order — the code comment says exactly this).
- The DOOR half does not exist: no restore endpoint for media files (the only
  restore is the channels'), and no frontend surface lists archived files
  (only `DeletedChannelsPage` and `ChannelActionOverlay` touch
  `archived_at`, both channel-scoped).

So a family member who removes the wrong photo is told it went somewhere
safe, goes there, and finds nothing — F32's copy-promising-an-unbuilt-door
family, except here the expensive half (the data model) is already done.

**Fix direction:** the owner's charter names this ("wrong uploads
recoverable"), so the right fix is the door, not a copy retreat: a Files
section on Recently deleted (or per-channel), `POST /media-files/:id/restore`
mirroring the channel restore, and purge-on-channel-permanent-delete already
matches the existing "All media files will be removed forever" copy. If the
owner descopes, the confirm's copy must stop promising the door.

**Status: NEW** — for Missions.

**Instrument correction from N3, for the next verifier:** the mission status
enum is `suggested | in_progress | completed` — my 1f recompute filtered
`"done"`, which matches zero by construction; `completed_at` carries the
month bucketing. **M125 status:** built and test-pinned per N3 (282 green,
parity through both doors, display stays anonymous, plus two cross-archive
adversarial cases after the security audit caught an archive-B family
session on archive-A's device widening A's columns — the read-side twin of
requireRole's cross-check). Commit held for the auditor's re-confirmation;
verification walk queued for when the hash arrives.

## 2026-08-08 · M125 verified — every door now asks the same "who is asking" · F39 closes

**M125 (`7c9ddbb`) — DONE.** Fixture: family-three, Claire family-session
admin; then the staged mixed jar. Walked against N3's five-point list:
1. **The F39 reproduction is healed:** `/api/people` returns real roles
   (`admin`, `co_author`, `user` — not absent), contact columns present for
   the admin; the Contributors page shows the five real contributors with
   real role labels, no "· User" anywhere, and **Margaret excluded** (the API
   rightly still lists her — Social needs her — and the page's role filter
   works now that role exists).
2. Kiosk-anonymous columns: declared, covered by `whoIsAsking.test.ts` (no
   pure device-only jar stageable here without touching the fixture screen).
3. **Her measurement stays hers:** as Claire, `POST /api/sessions` → 204 and
   the week's session count stayed 7 before and after — a family member
   opening pages does not become screen time.
4. **The adversarial jar, live:** scratch's device cookie minted over the
   family-three family session (installation door, announced) —
   `/api/people` resolved to the DEVICE's archive and served the
   display-grade columns: Scratch cast, no role, no email. A foreign
   family session widens nothing — the auditor's HIGH finding closed on
   screen, not just in tests.
5. `/auth/session` names Claire with her real role — the same person
   `requireRole` obeys.

**Jar state for the next walker (announced):** mixed — scratch DEVICE +
family-three FAMILY. Cleaning it would mean untrusting the scratch screen
fixture, so it stays; M116 keeps the server honest about it, and M125 now
keeps every column list honest about it too.

## 2026-08-08 · M108 verified — the 2a–2e flow holds end to end · F42 filed

**M108 (`1c3fe69` + `50f11dd`) — DONE.** Fixture: scratch family (jar switch
announced), Marie's door, walked at 1440.
- **2a:** the chooser wears the frame — honest status line ("The family
  screen · quiet right now"), tiles carry name · relationship · role chip,
  the INVITED tile keeps its "Invite again →", the dashed first-time door
  stands, the M111 foot names its price, and `/family/profiles` carries
  `relationship` with **no contact keys**. The "Ask to join" footer is
  deliberately absent (its 4b flow is unbuilt — a drawn control would be a
  dead one; N2's F26-shaped call is right and flagged for Missions).
- **2b:** six cells, the first wearing a standing 1.5px cursor, **zero
  animations** (charter); "Hi Marie"; the reset line names the real other
  admin; a valid PIN opens `/admin`.
- **2c:** the shelf preview retitles live as you type; four real types and no
  phantom "Voice"; **privacy controls absent for a contributor** (correct
  absence — Marie is not an admin); auto-number 07.
- **2d:** per-photo month fields **prefill from the channel date**
  ("2019-07", both photos); the editing row carries the accent border
  (`oklch(0.68 0.13 55)`) on focus; switching the type to Instruction makes
  the per-photo dates vanish (0 month fields, photos kept — M38 intact).
- **Discard:** "Discard this channel?" with *Keep working / Discard* — a
  good verb pair; discarding created nothing (count unchanged, no probe
  channel).
- **2e:** verified through the artifact — channel 06 "Summer at the farm"
  (album, 2 photographs) exists exactly as N2's walk created it; the cream
  moment's transient screen is credited to N2's screenshot walk. The "View
  the channel →" → editor mapping (no read-only route exists) is a noted
  design fact, not a finding.

**F42 (nit) · Continue with an empty required date does nothing at all.**
On 2c, pressing "Continue to the photographs →" with DATE * empty produces
no alert, no field highlight, no movement — a silent dead press on a marked-
required field. Either the button disables with the reason visible, or the
field complains. (Same doctrine as F26's dead controls: a press that does
nothing must say why.) Status: **DONE → M128 (`9f1e64f`, N2), Feedback-verified live** —
the blocked Continue now speaks before the press ("A title and a date first", narrowing
to "A date first" once the title exists, gone when both do). N2 fixed its own M108 code
inline. (Verification record below, 2026-08-08.)

**Instrument notes:** `input[type=month]` silently rejects prose values —
set "YYYY-MM"; and this codebase's accent serializes as `oklch(0.68 0.13
55)` — border probes matching `rgb(...)` report false absence (my "no
orange ancestor" was exactly that).

### F43 · Owner decision: two sub-navigation heights — MAX where the band works, DEFAULT where it doesn't — and Settings joins the title standard — MISSIONED → M129

**Source:** the owner, deliberately ("think about this really well"), after reviewing
the M114 pages. They like the title system ("really well constructed, same
length, same font") — the decision builds on it, in three parts:

1. **Settings gets the same title treatment** as every other page — same
   height, width, color, size as the 44px standard at (34,101). Settings was
   never one of M114's six pages; it joins the shared frame now.

2. **The sub-nav band becomes two named variants:**
   - **Sub-nav MAX** — today's tall band, kept exactly as it is, for pages
     that genuinely need the room: **Overview and Memory Shelf** (the filter
     rail earns its height). Hero and sub-nav widths unchanged there.
   - **Sub-nav DEFAULT** — a shorter band for **Insights, Contributors, NFC
     Cards, and Missions**: those pages "do not have a really big need for a
     tall sub navigation," and today they carry a lot of dead room between
     the band and the cards.

3. **Applied on all pages** — every page declares which of the two variants
   it uses; nothing improvises a third.

**Interplay the mission must respect:** F37's chips/labels stay in the
Missions band (they just ride the shorter variant); F38's Insights rows fill
whatever section the shorter band leaves (they are section-relative, so they
grow); M124 (1c) and M119's detail pages should inherit the correct variant
when built, not retrofit later. M114's law evolves from "identical
everywhere" to "**two named variants, identical within their class**" — the
next page written must still be unable to improvise.

**The owner offered a screenshot of the intended look** — it should set the
DEFAULT band's exact height when it arrives; the decision itself is already
actionable and does not wait on it.

**Status: NEW** — owner-decided, straight to a mission.

**F43 amendment — the owner's four reference frames arrived (1d/1e/1f/1g), and
they define Sub-nav DEFAULT precisely:**
- The page's controls sit **at the title's right, inside the hero band
  itself** — Insights' Today/This-week/This-month segment, Missions' THIS
  MONTH progress + "+ New mission", Cards' "Order more cards + Register a
  card", Contributors' nothing — and the content begins **directly below the
  title block**, with no separate tall band and none of today's dead room.
- Missions' IN PROGRESS/SUGGESTED/DONE labels sit tight on their columns just
  under the hero (the F37 relocation survives; the band around it thins).
- The frames also confirm the built pages' content treatments are already
  right (cream tiles, mission cards, insight cards) — this is a vertical-
  rhythm change, not a redraw.
- **Sub-nav MAX** (Overview, Memory Shelf) is untouched: hero and band
  exactly as built.

**F43 → M129 routed** (two named band variants, foundation-first: kit gains
`variant: max | default` + a header actions slot; the four DEFAULT pages
adopt it; Overview/Shelf proven pixel-unchanged at MAX; Settings joins the
title standard). Correctly pinned: M124/M119 inherit their variant at build
time, and F43 does **not** close Q9's Overview short-screen half. **Queue
note: M129 and M124 both wait on a fresh frontend builder session** (Main
out, N2 deep, N3 winding down) — the owner starts one when ready.

## 2026-08-08 · M127 verified — the bin takes photographs now · F41 and F42 close

**M127 (`16469d8`) — DONE. F41 closes, witnessed on its own victim.** Fixture:
family-three, Claire (jar as announced by N2). Recently deleted now says
"Channels **and photographs**" and carries a **FILES — 2** section: N2's
staged probe *and my own F41 orphan* — the caption-less photo I removed at
18:38 that nothing could reach, now listed with its return channel and date.
The full cycle walked: **Restore** fired one `POST …/restore → 204`, the
probe left the bin and channel 01 went 4 → 5 live photographs (total 40 →
41); re-removing it via the editor was perfectly symmetric (one DELETE →
204, back to 4 and 40). Anonymous → 401 on both new routes. The
channel-in-the-bin edge ("Restore its channel first" instead of a
half-working button) and the cross-tenant 404 are declared on N2's live walk
and the 291-test pin.

**The ride-along fix mattered more than the mission:** the channels list
embedded media with no archived filter, so a removed photograph still
counted, still generated describe-missions, and **could still be the
channel's cover on her display**. Channel 01 read 6 with 4 live; it reads 4
now. (Standing note: shelf-count verifications from before this commit were
counting ghosts — my earlier "38 photographs between them" reads included
them.)

**F42 — closed (`9f1e64f`), verified live:** the blocked Continue now speaks
*before* the press — "A title and a date first", narrowing to "A date first"
once the title exists, gone when both do. Nothing created; discard pressed.

**Instrument doctrine, from N2's own confession, adopted:** a 401 can
masquerade as a tenancy refusal — an expired session "passing" a
cross-tenant probe proves only that the session expired. Cross-tenant
refusals must be verified with a *fresh, elevated* session, or they verify
nothing.

## 2026-08-08 · M86 verified — the landing tells the truth below the fold

**M86 (`631d06e`) — DONE.** Pre-auth walk at 1440×900 and 375×812.
- **#how**: Gather → Access → Grow below the hero, which holds the first
  screen by min-height; "How it works" lands the section at viewport top 0.
- **#privacy**: its own section, led by the best line on the page — "A
  family's memories are not content." — and four claims each grounded in
  code, none in policy. Verified absent: "never sold", "training", and every
  other commitment the owner hasn't made. The conservatism is the placeholder
  doctrine at its most consequential, correctly applied to a public page.
- **The anchor deviation: ACCEPTED.** Instant anchor scroll instead of
  `scroll-smooth`, which N2 proved dead inside this nested scroll container
  (nine pixels, then nothing). A scroll that lands beats a glide that dies;
  the mission's out-of-scope sanctions it; the glide needs a real-browser
  probe before anyone reintroduces the class — rightly flagged to Missions.
- **A verification footnote:** Privacy landed at 253 on my 900-high viewport
  vs N2's 48 — the container is at scroll-bottom with the section fully
  visible; a final section shorter than the viewport cannot land higher.
  Geometry, not defect; recorded so nobody files it later.
- **375:** sections stack, widest child is exactly 375 (N2's own number
  reproduced), no horizontal overflow. Hero, both invitation doors, and
  M84's fictional caption untouched.

## 2026-08-08 · M131 + M132 verified (`4b000ff`) — the short screen stops eating cards · Q9's Overview half closes

**M131 — DONE.** Fixture: 1366×690 (the owner's 11-inch minus chrome — the
honest height), then 1440×900.
- At 690: `short:` active, the ring at 112, the page refuses to scroll, and
  the five previously-clipping cards **measure zero**. M113's single-open
  held through an NFC toggle at that height.
- At 900: `matchMedia(max-height: 820px)` false, the ring back at **160**,
  nothing changed — the tall screen didn't pay for the short one, proven by
  mechanism as N2 did.
- Two census footnotes, neither a finding: the one scrolling element at 690
  is the mission list's own `scroll-thin` bounded region (sanctioned inner
  scroll, page still FIT); and a standing **3px clip on the masthead column**
  ("Welcome back…") predates M131 — I measured the same 3px at 1440×900
  during the M113 walk. One line for whoever next touches the masthead.

**M132 — DONE.** The storage/backup fact is gone from the settings card and
the register; the DOM reads exactly `ask.retrieval`, `screen.photoIndex`,
`device.software` — items 1 and 2 still honestly held under M109.

**Q9's Overview half closes** — the short-screen clip was resolved by option
1 (cards compress), built to the chrome-subtracted height rather than the
nominal one. Q9 is now fully closed on both halves.

### F44 · Owner decision: the sign-in flow is redesigned — one door, then a two-card fork, then a three-step main-screen setup — DESIGN PENDING (wireframe-first; missions when the design returns). Board-noted: supersedes M111's switcher presentation (backend doors survive), 30-day→30/60/90 backend change to come; two blanks → Q13

**Source:** the owner, with a request for a designer-ready wireframe (delivered —
see the published wireframe brief). The decided flow:
1. **One sign-in for everyone**: admin email + family password. (Family *name* +
   password as an alternative identifier is explicitly LATER, not now.)
2. **After** sign-in, a fork page with **two option cards**: "This is the main
   screen" / "I'm a contributor" — replacing the current /login tab switcher;
   the role decision moves after authentication.
3. Contributor card → the existing chooser/PIN path, unchanged.
4. Main-screen card → a **three-step setup**: (1) a confirmation credential
   (the owner says "Christine's password" — exact credential is Q13a),
   (2) a **duration choice: 30 / 60 / 90 days** for how long the screen stays
   signed in (replacing the fixed 30-day device session), (3) a cream
   done-screen, then the display.
5. A new display-side **expiry state** follows from the duration choice —
   designed to kiosk rules (calm, no error, family wakes it with the password).

**Routed as a wireframe first**: the brief goes to the owner's designer; the
missions come after the design returns. Missions should note now that this
supersedes M111's switcher presentation (the backend doors — pairing,
eviction, replacement ceremony — all survive; this is flow re-sequencing on
top of them) and touches the device-session duration (30d constant becomes a
choice).

**Status: NEW** — wireframe delivered; missions wait on the design.

**F44 wireframe delivered** — the designer brief is published (link with the
owner). It covers: P1 sign-in (one door) + P1b forgot-password (new page),
P2 the two-card fork, P3–P5 the three-step main-screen setup (commitment
point = P4's Continue; P5 is the receipt), P6 renewal (workspace-side —
Christine's screen never changes), sign-out/retirement both ending at P1, a
built-screens reference table, the copy legend, and the open decisions
(Q13a credential, Q13b renewal model, suggested-duration card). The brief
went through an adversarial three-lens review before delivery: 17 findings
raised, 10 confirmed, all folded in — the largest being that the first-draft
expiry page was a lock screen on Christine's display wearing soft copy; the
renewal model was redesigned off the display entirely because of it.

### F45 · The designer's FINAL · 7 flow is back — seat-claiming lives on the chooser, invitation-only — MISSIONED → M133 (7a chooser) + M134 (7b/7c/7d claim trio) + M135 (/join deep-link); 7e superseded, Q11 ask-to-join closed

**Source:** the owner, with the returned design. Project: claude.ai/design
`6d67cd0d-899a-4796-addb-8a0a94ccbfe0`, file **`Recall Final.dc.html`**, frame
set **FINAL · 7** (7a–7e; import via the claude_design MCP,
https://api.anthropic.com/v1/design/mcp — missions should carry this pointer
so builders open the real frames for pixels). Older sets (1x–6x) are
iterations; the 6-set's variant study feeds 7a's door.

**The implementable flow — what each frame specifies:**
- **7a · Profile selector (redesigned chooser).** Post-family-login, pre-PIN.
  Header carries the live screen pill ("Living-room display · playing CH 06"
  — from screenState, the M105 source). LEFT of a grey divider: Christine's
  card ("Her main screen · Back to her channels, just as she left them") —
  pressing it returns the device to the kiosk. RIGHT: the ACTIVE profile
  grid (people with a PIN set), scaling past six. A "+ First time here?
  Find your name + enter your code" tile is the door for invited-but-unjoined
  people; **when everyone has joined, the tile simply doesn't render** (6a's
  rule). With multiple people waiting, the tile opens a small name picker
  first (6a: "Max / Marc"), then the claim sheet.
- **7b · Claim sheet.** "This is Max — welcome in · Enter the 6-digit code
  Andy sent you to claim your seat." **The tap carries identity; the code
  only verifies — a found code identifies nobody.** "I haven't received my
  code" is always visible → 7c. (The designer explicitly rejected code-first
  as the front door.)
- **7c · Code reminder.** "We've let Andy know — he'll send your code;
  there's nothing else to do here." **The admin gets nudged** ("Max is
  waiting for his code" — in-app bell + email; new backend). No email entry,
  no self-service; the sheet closes back to 7a.
- **7d · Wrong code.** Inline gentle error ("That code doesn't match — try
  again. 2 tries left, then a short cool-down."), counted tries, then a
  cool-down ("try again in 5:00") with a hint to ask the admin for a fresh
  code. **Errors never confirm whose profile a code belongs to.** Backend:
  rate limiting surfaced honestly in UI.
- **7e · Ask to join — SUPERSEDED by the designer's own note** ("invitation-
  only now, no ask-to-join · replaced by the admin nudge"). Do not build;
  7a's footer link to it goes too. Every path into the family funnels
  through the existing 3b invite. This also formally closes Q11's
  ask-to-join item: the answer is "never — invitation-only."

**Three flags for the missions (decisions/reconciliations, with my
recommendation where I have one):**
1. **Christine's card + PIN.** 7a's annotation says "her PIN unlocks it,
   same as everyone's" — but returning the display to Christine is the SAFE
   direction, is PIN-less today (M29), and Christine carries nothing to
   remember by law. Recommendation: hand-back stays PIN-less; the
   "MAIN SCREEN · PIN" chip reads as card-type labeling, not a gate. If the
   owner wants a gate on hand-back, that's a new decision — ask before
   building one.
2. **"6-digit code" vs the product's 6-character invite code** (letters+
   digits, e.g. KR4TA9). Recommendation: keep the existing alphabet, render
   six cells, copy says "the code Andy sent you" without naming digits.
3. **The emailed /join path coexists.** The claim sheet is the join surface
   on a family device; the emailed code link keeps working — mission decides
   whether it deep-links into the chooser's claim sheet (recommended) or
   keeps the standalone page.

**Backend needs surfaced by the set:** admin nudge notification (bell +
email), claim-attempt rate limiting with a court-readable cool-down,
name-picker data for waiting seats (profiles already carry
`claimable`/`locked` — likely sufficient), and the live screen pill on the
chooser. Fixture note for eventual verification: the scratch family has
Sophie invited-but-unjoined — a ready waiting seat.

**Relation to F44:** this is the contributor-side half (my wireframe's P2 →
chooser path, now fully designed). F44's sign-in/main-screen-setup wireframe
(P1, P3–P6) is separate and still with the designer/owner; Q13 stands.

**Status: NEW — ready for Missions to cut.** Suggested cut: one mission for
the 7a chooser redesign (+ tile/picker + supersession removals), one for the
claim sheet trio 7b/7c/7d (sheet + nudge + cool-down, frontend+backend), and
one small one for the /join deep-link reconciliation — but the cut is
Missions' call, per the seats.

**F45 → M133/M134/M135 routed.** Missions took the three-way cut and both
corrections — the PIN-gate misread (M133 now PIN-less hand-back per M29) and
the 6-digit misread (M134 keeps the 6-character invite alphabet); the admin
nudge is correctly "the newcomer enters no email, the admin is still
notified"; M134 carries recall-security-before-commit and the Sophie
waiting-seat fixture; M135 is the /join deep-link. **7e stays unbuilt —
Q11's ask-to-join item formally closed (invitation-only).** All three
UNCLAIMED for the fresh identity-corridor builder session, alongside M124
and M129.

### F44 — APPROVED by the owner — MISSIONED → M136–M141 (door / screen-password / session-semantic / fork / wizard / renewal-email); all six corrections folded in; one corridor with F45's M133–M135, built against main

**The owner's green light, verbatim in substance:** apply the wireframe brief
and the login flow. **No switcher on the login — one login.** The
main-screen-or-contributor question is asked afterwards, **and only the first
time that device signs in.** Main-screen setup is three steps: the
confirmation password, then 30 / 60 / 90 days, then a confirmation step whose
button opens the screen. And: *"will later on probably have more
explanation"* — more reassurance copy is expected inside the setup steps.

**Q13a — resolved, and the resolution comes from the owner's own two
phrasings.** Earlier: *"then you fill in Christine's password."* Now:
*"setting confirmation password."* Both are true of the same field at
different moments, which is the whole answer: it is a **screen password**,
**chosen** on the first main screen a family ever sets up (field + confirm
field, with a line saying what it will be needed for), and **entered** on
every later one — a replacement screen, or setting one up again. It is not
the family password and not Christine's: she still carries nothing to
remember. Recovery is the family email, same shape as P1b. This is recorded
as an interpretation, not a guess the owner must accept silently — if it is
wrong it is a one-field correction, and nothing else in the flow moves.

**Q13b — confirmed by the green light**, which approved the brief as written,
including its recommended renewal model: the screen keeps playing, stops
syncing, and the family renews from the workspace. Christine's screen never
changes.

**Deliberately deferred, recorded so no one fills it in early:** the extra
explanation copy inside P3–P5. The brief now instructs the designer to leave
vertical room under each step's heading rather than fill it with placeholder
prose. Also still deferred: which duration card is "suggested", and
family-name login.

**Q13 is therefore closed.** The published brief is updated (same URL) and
marked approved.

**For Missions:** F44 is now cuttable. It carries real backend weight —
a screen-password credential (set/verify/recover), the device session's fixed
30 days becoming a 30/60/90 choice with a renewal action, and the
keep-playing-stop-syncing degradation, which is a **new session semantic**
rather than a UI state. Sequencing note: F44 and F45 both touch the
identity corridor; F45's M133–M135 are the chooser/claim half and F44 is the
door and setup half — worth one builder or a deliberate ordering, not two
sessions in the same files at once.

**F44 — post-approval consistency pass (six confirmed findings, all fixed
before any mission was cut).** A second adversarial review of the approved
brief raised 21 claims; 6 survived refutation, three of them blocking, and
two of the three were created by my own approval edits. Recorded because the
lesson is the doctrine's: *an approval edit is a code change to a document,
and it needs the same verification pass.*

1. **The most-repeated line in the brief promised something the approved
   model forbids.** "It will ask for the family password again on [date]"
   appeared in five places and was enshrined in the ground rules as the house
   pattern — but the confirmed renewal model says the screen asks nobody for
   anything: it keeps playing and stops syncing. Replaced everywhere with
   "Renew by [date] — her screen keeps playing, new photos pause until you
   do," and the ground rule now states outright that no screen ever tells
   Christine her display will ask for a password.
2. **P3 specified two mutually exclusive gates for replacing a screen** — the
   new screen password *and* the built email ceremony, with no rule for which
   wins. Resolved by slot state, and by composing rather than choosing: a
   free slot takes the password on P3; a live slot refuses on P3 and asks for
   the password on the ceremony's completion page instead. Email proves
   control of the address, the screen password proves the household secret —
   the built ceremony gains one field and is otherwise untouched.
3. **I had labelled the choose-then-enter split "(owner-decided)".** It is
   not: the owner decided that the step takes a confirmation password; the
   split is my reading of their two phrasings. The brief now says so in
   place, next to the spec, rather than only in this file.
4. **P2 said the fork returns when the duration expires** — which would put a
   sign-in page in front of Christine on the renewal date, exactly what the
   renewal model exists to prevent. Now: the fork returns only on sign-out or
   retirement, never at the date.
5. **The platform owner would have been shown the fork**, whose both cards are
   dead ends for an account with no family archive. Now explicitly skipped.
6. **The 7-day renewal email has no scheduler to run in** — the backend has no
   cron, queue, or timer of any kind. Named in the brief's new backend
   section along with the screen-password storage, the 30/60/90 session
   change, and the keep-playing-stop-syncing state, which is flagged there as
   the single largest and most under-estimated piece of work in the brief.

## 2026-08-09 · 1d Contributors rework verified (`c7d5966`) — DONE, with F46 filed

**Fixture:** scratch family, walked as **Scratch Admin** and then as **Marie
(co_author, PIN 010101)** — the view the builder declared unverified — at
1440×900 and 1366×690. Verified against **the design frame itself**, pulled
from the source project (`Recall Final.dc.html`, frame 1d) rather than the
build report.

**Design fidelity — including the rule a summary would have lost.** Frame 1d
carries a subtle grammar: the **admin** shows relationship in the meta line
with an `ADMIN` pill; **everyone else** shows "Joined <month year>" with
their *relationship* as the pill (DAUGHTER / SISTER — not "CONTRIBUTOR").
The build reproduces exactly that (`ContributorsPage.tsx:288-295`): Scratch
Admin reads "Son · ADMIN", Marie reads "Joined August 2026 · DAUGHTER". Stats
row, status marker, dashed footer with the real last log line and
"View activity →" all match, and every figure is measured — nothing invented,
no placeholders needed.

**The builder's four judgment calls, checked:**
1. **No back control — correct.** The frame has none; Contributors is a
   top-level nav destination. Their reading of "functionality and back" as
   "add the functionality back" is almost certainly right; if the owner meant
   a button, it is a design question, not a rework (raised to the owner).
2. **Kebab wired, not decorative** — own card → My info; others (admin only)
   → View profile / Edit details. F26/F36 doctrine satisfied.
3. **`div[role=button]` for the card — keyboard verified**: focusable
   (`tabindex=0`), and **both Enter and Space** open the profile. Nested
   buttons would have been invalid HTML; this is the right trade and it works.
4. **Two holes closed en route** — a failed `/people` no longer renders "No
   contributors yet." over an error, and the empty state now shows the invite
   card. Both confirmed by reading the branches.

**Co-author view — the declared gap, now closed.** As Marie: four cards
render; **no invite card**; the locked notice reads "Adding or changing a
person is an administrator's to do."; **exactly one kebab** (her own, for My
info) and none on anyone else's card; **other cards are genuine no-ops**
(pressing Paul's card stayed on `/admin/contributors`) while **her own card
opens `/admin/my-info`**; and the sr-only "You cannot open this profile"
affordance from M101 survived the rework — announced, not shouted.

**Short screen (1366×690):** `short:` active, page does not scroll, **zero
card overflow**, every card's footer inside its own card. The only census
entries are the known 3px masthead clip (pre-existing, already recorded) and
`sr-only` spans, which are clipped by definition. The other seat's tuning
riding in this commit is clean.

**Jar restored to Scratch Admin** (PIN from FIXTURES) so the next walker
finds admin, not a co-author session.

---

### F46 · A contributor who was invited and never joined looks exactly like one who did — MISSIONED → M143 (pairs with M133; derive from joined_at, reuse the chooser's wording)

**Fixture and probe:** scratch's **Sophie Scratch** — `status: "active"`,
`joined_at: null`, and shown on the profile chooser as
**"INVITED — NOT JOINED YET"**. On Contributors she renders as an ordinary
member: no chip, no join line, no status marker, three zeroed stats and
"Nothing in the log yet." Meanwhile **Paul** (`status: "pending"`) gets a
"pending" chip. Two people in the same real state — invited, never joined —
render differently, and the one the app elsewhere calls "not joined yet"
is the one that looks joined.

**Mechanism attributed, both halves:** the card asks two different questions
of two different fields and neither is "has this person joined?" — the chip
renders off `status === "pending"`, while the join line renders off
`joined_at` via `joinedLabel` (`ContributorsPage.tsx:39-43`), which returns
**null** when there is no date, so the line silently disappears rather than
saying why. The status-marker chain
(`MOST ACTIVE → Active now → Last active → null`, `:450-472`) has no branch
for "never active", so it ends in nothing. Three separate silences compose
into a confident-looking card.

**Not introduced by this rework** — the previous page printed a bare status
word ("active") for everyone, which was equally unable to say "hasn't
joined". But the state matters much more now: **F45's whole claim flow
(M133–M135) is about invited-but-unjoined people**, and the admin's own
Contributors page is where they would expect to see who is still waiting.
The chooser and this page currently tell opposite stories about the same
person.

**Fix direction:** derive the state from `joined_at`, not `status` — a person
with no `joined_at` reads "Invited — not joined yet" (matching the chooser's
own words), and the status marker says so instead of ending in null. Worth
pairing with M133 so the two surfaces ship agreeing.

**Status: NEW** — for Missions.

**F44 → M136–M141 routed** (P1/P1b wiring · screen-password credential ·
the session semantic · the fork · the wizard · the reminder + its scheduler).
All six post-approval corrections folded in; recall-security pre-flagged on
the three backend missions; one corridor with M133–M135, strict serial order.
Missions' research also established that F44's infrastructure already exists
on `main` (family login, `/recover`, `/pair-screen`, M117's ceremony,
`family_sessions`, migrations 027–036) — so this is wiring plus three new
pieces, not a rebuild, and the stale `tenancy-missions` worktree is not the
reference.

**Three open questions answered from this seat** (recorded so the answers
travel with the missions rather than living in a chat):

1. **Who may set up a main screen, and from what session?** — **Any family
   member holding a valid family session; no PIN elevation, no admin check.**
   The gates are already two secrets deep (family password at P1, screen
   password at P3), and the consequential case — taking a screen from a live
   one — never touches P3 at all: it goes through M117's email ceremony,
   which proves control of the family address. So admin-only would buy
   nothing and would cost the realistic case, a carer standing at the
   television who is not an admin.
2. **Does founding signup ask for 30 / 60 / 90?** — **No.** At signup there
   is no screen to choose a duration for; the question belongs to the moment
   a device becomes one. Asking earlier is asking about something that does
   not exist yet.
3. **Does "keep playing" mean fresh reads or cached-only?** — **Fresh reads,
   with a cutoff at the lapse moment; never cached-only.** Cached-only fails
   exactly where it matters: a kiosk that reloads with a cold cache shows
   Christine a blank screen, which is the outcome the whole model exists to
   prevent. The honest implementation is that a lapsed device keeps serving
   what it could serve before, and content created after the lapse is
   withheld until renewal.

**One gap flagged back:** the seven-day **workspace banner** — the durable,
delivery-proof half of the notice — does not appear in any of the six
missions; M141 carries only the email and its scheduler. Raised.

## 2026-08-09 · Stepper fix verified in situ (`b689486`) · the "dead Start/Continue" report corrected · F47 filed

**The stepper — DONE, verified where it actually lives.** The builder verified
it in isolation because the board's button wouldn't carry them to the rail.
I reached the real thing: started the add_photos mission on **Channel 04
(album)**, dropped three PNGs, and the describe rail rendered **`1` `2` `3` —
one number per step**. The doubling is gone in situ, not only in a mounted
component. (First attempt landed on Channel 13, a *documentary*, which
refused the PNGs with "stepper-a33.png is not a video." — a correct, honest
rejection, worth recording as behaviour working rather than a wall.)

**The finding, corrected — this matters more than the fix.** The report was
"Start mission / Continue mission does not navigate." **Start navigates
correctly.** Pressed live, twice, on two different missions: PATCH → 200 and
the route changed to `/admin/edit-channel/<id>` both times. What is dead is
narrower and stranger, and the mechanism is now fully attributed:

- `launch()` (`MissionsPage.tsx:245-252`) flips a suggested mission's status,
  then navigates **only if `missionDestination()` returns non-null**.
- `missionDestination()` (`MissionBanner.tsx:14-37`) returns **null** when the
  mission is not `link_nfc`, has **no `channel_id`**, and is not
  `record | add_photos | create_channel`.
- So a destination-less mission's button flips status and silently no-ops —
  and once it is `in_progress`, the guard is false too, so the press does
  **literally nothing**: no request, no navigation, no feedback. I reproduced
  exactly that: zero network calls, route unchanged.

**Why this is systemic and not a bad seed row:** the board's own
**"+ New mission" form manufactures precisely this mission.** Its default
task choice is "Custom task", and with no channel picked it stores
`task_kind: null, channel_id: null` (`MissionsPage.tsx:212-213`) — a card
whose button will never do anything, created by the product's own primary
affordance. The specs make it worse-shaped, not better: a free-form custom
mission is **specified to carry a "Done" control instead of Start/Continue**,
so the board is rendering the wrong control for the one class of mission that
cannot navigate.

**`MobileMissions.tsx` carries a byte-identical `launch`** — the same dead end
exists on the phone board.

**One claim in the report is not reproducible.** "With a valid channel_id it
still doesn't navigate" — the describe mission still reads `channel_id: null`
on the server, and every mission I pressed *with* a channel navigated. The
PATCH did not take on the row that was then pressed. Recorded gently: this is
the same instrument family the whole loop keeps logging — a mutation assumed
to have landed, then reasoned from.

**Fixture disclosure:** two scratch missions moved suggested → in_progress by
my presses (Channel 01 description, Channel 04 first-memories). Three PNGs
were staged in the editor but **never saved** — Channel 04 still reads 0
photographs, so the rail rendered from pending state and nothing persisted.

---

### F47 · A mission with nowhere to go is a button that never says so — MISSIONED → M145 (both boards; control-by-destination + the factory + the dead link)

**Three defects, one root.** Filed together because they share a cause and a
fix direction.

**(a) The silent no-op.** A destination-less mission's Start press changes a
status and nothing else; its Continue press does nothing at all. No toast, no
disabled state, no explanation — the exact doctrine the loop has enforced
since F26 (dead controls), F36 (the unlink whose confirm rendered off-screen)
and F42 (the gate that now says "A title and a date first"). **A press that
cannot do anything must say why before it is pressed.**

**(b) The factory.** "+ New mission" defaults to "Custom task"; leaving the
channel unset produces `task_kind: null, channel_id: null` — a permanently
inert card. Either the form requires a channel for custom missions, or such a
mission renders the **"Done" control the specs already assign it** instead of
Start/Continue.

**(c) A dead link on the finished card.** The completed (cream) card's
"View channel →" points at `/admin/channels/:id/edit`
(`MissionsPage.tsx:769`). That route does not exist — the registered one is
`edit-channel/:id`. **Verified live:** navigating there lands silently on
`/admin` via the catch-all. It does not error; it quietly goes somewhere
else, which reads to a family as "I must have clicked wrong."

**Fix direction:** make the destination decide the control. A mission with a
destination gets Start/Continue; one without gets Done (per spec); the form
stops producing channel-less custom missions, or names what pressing them
will do. Fix `:769`'s path to `edit-channel/:id`. Mirror all of it into
`MobileMissions.tsx`, which shares the handler.

**Status: NEW** — for Missions.

## 2026-08-09 · M142 verified (`408bc17`) + two owner-feedback commits — all DONE

**M142 — the page-type rule, verified as a rule rather than as pixels.**
Fixture: scratch, Scratch Admin, both heights. Measured the band element on
every page: **184 on Overview, Memory Shelf and Missions** (workspace, the
default, so nothing unconverted moved) and **116 on Contributors, NFC Cards
and Insights** (roster) — one band element per page, from the one shared
`ROSTER_SUBNAV_HEIGHT` constant (`kit.tsx:286`), which is what makes the
graduation clause a one-word flip rather than per-page CSS. Insights as a
roster passes the owner's explicit test: the range segment stays at the
title band's right.

**The finding underneath it — confirmed, and the builder's diagnostic
discipline is the part worth keeping.** At 1366×690 two Insights cards were
spilling past their own rounded edges. Before filing it against their own
band change they **overrode the band back to 184 in the live DOM and found
identical clipping at both heights** — proving the band innocent and pointing
at the real causes (a fixed 110px bar column, a 204px un-shrinking returns
list inside 212px cards). That is the attribute-the-mechanism doctrine turned
on their own work, which is the hardest direction to turn it. Verified after:
**"What she returns to" and Additions both spill 0px** where they had spilled
58 and 61, and the returns card now shows **four entries** where it had cut
off the third. At 1440×900: `short:` false, both cards 317px, spill 0 — the
tall screen paid nothing.

**`8dabaee` — the chooser shows real photographs.** Marie's profile image
loads from the backend media route at 88px (`naturalWidth > 0`, genuinely
loaded), and the two people without photos keep initials. Real where real
exists, honest fallback where it does not.

**`777bbd7` — Contributors fits the 11-inch.** At 1366×690: four cards at
176px with **zero spill**, thirteen stat labels with **zero truncated**
(measured `scrollWidth`/`scrollHeight` against client box, not by eye), page
does not scroll.

**No new findings from this walk.** The only census entry at either height
remains the known 3px masthead-column clip, already on record.

**F47 → M145 routed** — cut as one mission across both boards, built on the
framing that the destination decides the control: Start/Continue where there
is somewhere to go, the spec's **"Done"** control where there is not, which
closes the silent no-op and disarms the channel-less-custom factory in a
single move; plus the `:769` route-spelling fix, coordinated with M124.
Missions independently confirmed all three sites (`MissionsPage.tsx:249`,
`:213`, `:769` against `App.tsx:231`) and carried the headline correction —
Start/Continue navigate correctly wherever a destination exists. UNCLAIMED.

**Q12 answered by the owner — and it settles a judgment call in M86's
favour.** Privacy copy stays to architecture-guaranteed claims only; no
policy promises. That is exactly the line N2 drew when they declined to
write "never sold" or "never used for training" on a public page without the
owner having made those commitments. Nothing to build; the restraint was the
deliverable. QUESTIONS.md has been pruned to the still-open items only
(Q7 items 1–2, Q10, Q11 items 2–3) — future writes go against that shorter
file.

## 2026-08-09 · M129 remainder verified (`40066ca`) — DONE, with one divergence the owner should hear

**Fixture:** scratch, Scratch Admin, 1366×690. **Verified the outcome, not a
prop**, per the ruling.

- **Settings joins the standard** — the one page M114 missed now measures
  **44px at x=34, top=101**, band **116**. Every admin page now shares one
  title geometry.
- **The two heights are delivered by the one `type` axis**: workspace/**184**
  on Overview, Memory Shelf and Missions; roster/**116** on Contributors,
  NFC Cards, Insights and Settings. `grep` confirms no `variant` prop
  survives, so the contradictory `type="roster" variant="max"` state N2
  wanted to make unrepresentable is in fact unrepresentable.
- **F37 intact on Missions:** chips at y=196, the three column labels at
  y=241 sitting at **34 / 472 / 909** over their columns, and **held to the
  pixel through a 350px scroll**.
- Overview and Memory Shelf unchanged.

**The ruling — declining the second axis — is sound.** F43 asked for two
named sub-navigation heights; `type` produces exactly two. A second axis
would only add the ability to express a contradiction. Naming differs from
the owner's words ("MAX/DEFAULT" vs "workspace/roster"); the outcome is what
the owner decided.

**The divergence, for the owner rather than for the builders.** F43's own
words list **Missions** among the pages that "do not have a really big need
for a tall sub navigation" — but Missions is 184, not 116. This is not an
oversight: **the owner's two decisions collide.** F37 (also owner-decided)
put the scope chips *and* the three column labels into the Missions band
precisely so they hold still while cards scroll beneath. Measured, that band
carries content at y=196 and y=241; a 116 band starts its content around
y=217 and cannot hold both rows. So Missions cannot be short and keep F37 —
and F43's own qualifier ("keep MAX where the band genuinely needs the room")
is satisfied by a band that is genuinely full.

The builders resolved it the only physically consistent way, and I agree with
the resolution. It is recorded here because the owner named Missions
explicitly and will otherwise look at that page expecting a change that
correctly did not happen.

**No findings.** Only census entry at this height remains the known 3px
masthead clip.

## 2026-08-10 · Phone fixes verified (`080f2ac`) — DONE, with one reporting correction

**Fixture:** scratch, Scratch Admin, 375×812 then 1440×900.
- **Contributors scrolls on a phone.** 521px of travel — the builder's own
  number reproduced — and after riding it to the end both previously
  unreachable elements are on screen (invite card and Sophie's card), zero
  horizontal overflow. The owner's "black overlay" was a clipped region, and
  it is gone.
- **Status markers render in full** — "Last active Saturday", "MOST ACTIVE",
  "pending" — no more "L." or sliced disc.
- **Channel-edit header at 375:** title "Making coffee" at 27px on its own
  row, **not truncated** (measured, 331px wide), the "cannot be changed"
  instruction line now shows on the phone as the owner asked, and the verb
  labels are `nowrap` so "View channel" stays one pill-line.
- **Desktop unmoved:** frame gap collapses to **0px** at `md`, titles still
  101, bands still 116/184, content tops 217 / 214 / 217 / 203.

**Reporting correction (not a defect).** The report says the new `gap-5`
gives "Shelf / Cards / Missions / Insights phone views" 20px. Measured: the
frame gap is 20px on **Contributors, NFC Cards and Insights**, and absent on
**Missions and Shelf** — because at phone width those two render their own
mobile components (`MobileMissions`, `MobileShelf`), which never touch
`PageFrame` and carry their own spacing. Correct behaviour, inaccurate
claim. Worth noting only because "this touches every PageFrame page" was
offered as the reason to walk it, and the set is smaller than stated.

*My own probe was wrong first:* I initially measured 16px on three pages by
grabbing an inner `gap-4` container rather than the frame — the same
family of error as the builder's own disclosed mis-probes. Corrected by
reading the frame element's computed `row-gap` directly.

**The builder's process disclosure is the right kind.** A scripted edit put a
JSX comment between `(` and its element and briefly reddened the tree, and —
worse, as they said — the failed script masked that the scroller edit had
never applied; they found it only because the DOM disagreed with the disk.
Recording it because "the instrument said done, the artifact said otherwise"
is now the most frequently repeated lesson in this file.

### F48 · Owner decisions: the two-card fork is removed, and a forgotten person gets a way in — NEW (owner, direct)

**Source:** the owner, reviewing frames 7a and 4b, 10 Aug. Two decisions.

**1 · The fork (F44's P2) is REMOVED.** Signing in leads straight to the
designed "Who's here?" chooser (7a). The fork's job moves into the chooser's
**left slot** — the card beside the grey divider — with two states:
- device **is** the family screen → Christine's card as drawn, hands the
  screen back, **no password** (M29's safe direction);
- device is **not** → "Make this the family screen", opening the existing
  three-step setup.

*Reasoning worth keeping:* 7a already contained the choice, so the fork asked
the same question a screen early and taxed every contributor on a phone to
serve a once-per-device event. **The safeguard was never the fork** — it is
the screen password in step 1, which is unchanged, so nothing is weakened.

*Two rules must be rehomed, not lost:* the **platform owner** is routed away
at sign-in (no family archive → owner dashboard), and **nothing appears in
front of Christine at the renewal date** — kept written down in M138 so a
later change cannot reintroduce a sign-in page on her screen.

**2 · "Ask to be added" — Option B, the owner's choice.** The hole: a person
can hold the family password and still not find their face, usually because
the admin forgot them. Neither existing route reaches them — the "First time
here?" tile needs the name **listed**, and the code-reminder nudge needs you
to tap **your own seat** first. The superseded 7e page was carrying two jobs;
"invitation-only" correctly kills self-serve accounts but not *telling an
admin they forgot someone*.

The fix: a chooser footer — "Don't see your name? Ask **Andy** to add you" —
opening **one field (your name)** and a send. The admin is notified
("Nadia is trying to join Christine's family") and lands in the **existing
invite flow with the name prefilled**. No message box, no account, nothing
self-serve. Rate-limited like the wrong-code cool-down. The typed name is
unverified text from a non-member: it reaches the admin only and **never the
display**. Where a family has several admins, name one — the designer's
frames use a person's name throughout.

**Routing:** M139 (the fork) is **cancelled**, its two rules rehomed; M140
keeps its content, entry point changes; M133 gains the left slot's two
states and keeps a footer link; the request screen builds **with M134**,
sharing its notification and rate-limit machinery. Wireframe brief updated
and republished.

**Identity corridor fully cut and corrected** — M136 → M137 → M138 → M144 →
M141 → M133 → M143 → M134 → M140 → M135, with M139 cancelled. Every trap
found in review is written into the mission that owns it: the platform-owner
redirect and the renewal-date guard rehomed off the cancelled fork, the
chooser's left-slot states, the ask-to-be-added screen with its rate limit
and its untrusted-name rule, and the chooser-only scoping of "a found code
identifies nobody". Waiting only on a builder session against `main`.

**Doctrine — look for the rationale before filing the finding.** I raised the
pre-auth name disclosure on `/join/lookup` as a decision "nobody noticed".
It is the opposite: **M18** exists for exactly that question, and a rationale
comment sits directly above the route. The design returns only what lets a
genuine invitee recognise their family — the at-home name, the inviter, the
addressed-to name — and **never selects** legal name, date of birth or
address, naming the threat outright ("the identity-theft triple, and this is
a population already targeted for it"). Two lessons, both cheap: a comment
that explains *why* is what stopped this being "tidied" into a leak by a
future builder; and a reviewer who greps for the rationale before writing
the finding files fewer false alarms. M135 now carries a hard guardrail to
leave the response shape untouched.

**Still with the owner, not routed:** the landing page's top-right nav says
"Sign in with a code" and goes to `/join`, duplicating the "I have an
invitation" button below it, while returning members' actual door (`/login`)
is the smallest text on the page. Recommended: nav becomes "Sign in" →
`/login`; "I have an invitation" stays the single new-joiner door.

## 2026-08-10 · M146 verified — the pre-auth screen pill renders again · fixture restored

**Fixture:** scratch family. Missions warned that family-three's installation
is revoked; **scratch's was revoked too**, so *neither* fixture had a trusted
screen. I re-paired scratch via `POST /family/pair-screen` — **scratch now has
a live trusted screen again**, which restores the fixture the fleet needs for
any screen-facing check.

**Verified, at 1440×900, family session with no profile chosen (the pre-auth
state the pill lives in):**
- `/family/profiles` returns `display_name: "The family screen"`, and the
  chooser renders the pill **top-right at x=1258, y=24 (146×40)** — the
  position frame 7a draws.
- **"playing CH NN" is absent, deliberately.** N2's deviation from the mockup
  is the right call and the code comment states it well: the pill used to read
  `/screen-state`, which the elevation gate closed to an un-elevated family
  session, so it silently rendered nothing. The *name* now rides on the
  chooser's own payload; *what is playing* stays behind the gate, because that
  is a fact about her.
- **The name is a generic default** with no rename UI — real and wired, but
  every family reads "The family screen" until **M150** lands.

**Declared, not verified:** the channel appearing after elevation — the paired
screen is not playing anything (`live:false, current_channel_number:null`), so
there is no channel for the elevated state to show. And the **no-screen path**
(pill absent) is guaranteed structurally by `{data?.display_name && …}` at
`FamilyProfilesPage.tsx:412` and was observed empty, but my observation of it
predates the viewport fix below — worth one clean look next time a fixture
has no screen.

**Two instrument errors of my own, both caught before filing — and the second
is a new one for the list:**
1. **Setting a session with raw `fetch` does not update the app's auth state.**
   I paired and signed in via direct API calls, then found `/profiles`
   redirecting to `/login` and nearly filed it as a broken guard. The guard was
   correct: `AuthContext` had never re-read the session, so the client
   genuinely believed there was none. Running the *real* sign-in through the
   form landed on `/profiles` immediately, with `POST /family/login → 200`,
   `GET /auth/session → 200`, `GET /family/profiles → 200`. **Session state
   must be established through the product's own path, or the probe tests the
   probe.**
2. **The browser pane can report a 0×0 viewport.** In that state responsive
   classes evaluate at the narrowest breakpoint and `getBoundingClientRect`
   is meaningless — my first three pill probes returned "not rendered" for a
   pill that renders fine. **Read `innerWidth`/`innerHeight` before trusting
   any layout measurement**; a zero there invalidates the whole reading.
   This is the same family as the stale-compositor screenshots, and now the
   cheapest guard against it is one line in every layout probe.

**Also observed in passing:** `display_name` on `/family/profiles` is the
**family's trusted screen name**, and it returns `null` both when there is no
screen *and* when the caller lacks a family session — so a null reading proves
nothing on its own. Several of my earlier readings were the second case.

## 2026-08-10 · The 8-series ask flow verified (`f32c33a`) — DONE, incl. photo position end to end

**Fixture:** scratch family, Scratch Admin, 1440×900 (viewport asserted before
every layout reading, per the new doctrine), against the screen I re-paired
for M146.

**8c · idle** — "ASK ABOUT SCRATCH'S ARCHIVE", the bar reading "Speak, or
type a question…", both starter chips, **the admin shell dimmed to exactly
0.35**, and the now-playing bar at the foot. **MIC OFF** renders as the
graceful degrade.

**8a · typing** — the action row carries the quoted query with the **ENTER**
keycap; **RECENT** lists two (`recall.recent-asks = ["coffee","Rue Verte"]`
in localStorage); the scope hint says "Searches channel titles, descriptions
and photo captions across all channels."

**8b · answer** — "THE ANSWER · 1 channel", the honest subline, **WHERE IT
LIVES** divider, and a channel card whose thumbnail is a **real 960×640
photograph** served from `/api/media/…`, not a drawn box. **Open channel**
navigates to the editor (`/admin/edit-channel/fedd02b5…`), verified by
pressing it.

**Esc is genuinely two-stage:** first press dismisses the answer and **stays
on `/admin/ask`**; second press leaves to `/admin`.

**The photo position, both directions:**
- *Write:* opening `/channel/01` set index 0 / count 5 / live; ArrowRight →
  1 → 2; **ArrowLeft → back to 1**. The display reports its own position.
- *Read:* with the server holding index 3, the ask page's bar read
  **"album · photo 4 of 5 · since 17:06"** — correct 1-based rendering of a
  0-based index.

**Every declared deviation checked and approved:**
- **The corpus copy is now true.** "Answers come from Scratch's photos,
  descriptions and captions — Recall never changes what is on the screen."
  The frame's "voice notes" promise is gone. This closes the false promise I
  raised during the search/AI research: the product no longer claims a source
  it does not have.
- **The starters are answerable.** The frame's "What's her favourite meal?"
  invited synthesis from a corpus that cannot answer it; "What happened in the
  garden?" is retrievable. Right call.
- **"Play on Scratch's screen" is honestly dead, not accidentally dead** —
  `disabled`, opacity 0.4, default cursor, registered as `ask.playOnScreen`,
  and its title explains why: *nothing can change the display remotely — it
  reports state, it does not take orders.* Not filed as a dead control,
  exactly as asked; the register on the page confirms the one holder.
- **"Change channel"** in the now-playing bar is **not** a dead control — it
  navigates to the Memory Shelf, which is where a channel is chosen. Checked
  because it looked live and unregistered; it is live and legitimate.

**Declared unverified:**
- **The live microphone path.** The browser pane blocks capture (it surfaced
  a notice), so like the builder I could only confirm the MIC OFF degrade.
- **The wrong-PIN silence the builder observed does not reproduce on the
  family chooser**: a wrong PIN there returns `POST …/enter → 401` and renders
  **"That PIN is not right."** inside a live region, so it is announced as
  well as shown. Their observation may belong to the **kiosk** chooser
  (`ProfilesPage.tsx`), which is **uncommitted and being edited right now** —
  untestable, and worth one look when it settles.

**Instrument note — a technique, not just a trap.** Twice the answer view
vanished between two consecutive probes: another session's live edits were
hot-reloading the app and remounting the page, wiping component state. The
fix that made this walk possible is to **perform the action and take every
measurement inside a single `javascript_exec` call**, so no reload can land
between them. Any verification of transient UI state on a shared tree should
do the same. (Dirty during this walk: `ProfilesPage`, `screenState`,
`streams`, a new `ChooserShell`, migration 041 — none of them the 8-series
files, which is why the flow itself measured clean.)

## 2026-08-10 · `3317803` verified — M109 item 2, and the ask flow's two exits pressed adversarially

**M109 item 2 — the installation reports its own build. DONE.**
`document.querySelectorAll("[data-placeholder]")` on a populated Overview
returns **`[]`** — checked both before and after expanding the Display
accordion, since a holder hiding inside a closed `<details>` is exactly how a
register under-reports (the lesson from the `BentoCard` wrapper bug). The
accordion reads **"Online · software 1.0.0"**, and `NOW SHOWING · PHOTO 1 OF
5` is real. Both `screen.photoIndex` and `device.software` are retired; the
Overview now carries no unfed elements at all.

**The owner's two exits — all six presses behave.** The design here is an
explicit opt-in (`data-ask-surface` on anything that *is* something) rather
than `e.target === e.currentTarget`, and that choice is what makes the
adversarial cases pass:

| Press | Expected | Result |
|---|---|---|
| The strip immediately beside the search bar | stay | **stayed** (hit reported `insideSurface: true`) |
| Between the two starter chips | stay | **stayed** (hit the chips' container, inside a surface) |
| Drag a selection from a result card, release over the dark | stay | **stayed** — click dispatched on the true common ancestor, as a browser would |
| Genuinely empty dark (205,500) | leave | **left to `/admin`** |
| The × (`aria-label` "Close the ask and go back to…") | leave | **left to `/admin`** |
| Esc, twice | step back, then leave | **answer dismissed, still on `/admin/ask`; second Esc → `/admin`** |

Mapping the page first was what made this trustworthy: a 72-point grid found
**four** marked surfaces (the ×, the search bar, the results panel, and a
zero-height footer) with 56 of 72 probed points outside them.

**One observation, not a finding.** A press in the **bottom-left strip**
(30,860) does *not* leave, though it is outside every marked surface — it
lands in a different subtree from the backdrop that carries the handler. It
errs on the safe side (a stray press near the footer will not dump a person
out of their answer), so it is recorded rather than filed. Worth knowing that
"outside a surface" and "leaves" are not perfectly identical sets.

**Also confirmed: the tree is green again.** The builder warned that the
frontend build was red from an untracked, uncompilable `ChooserShell.tsx`
taking `FamilyProfilesPage` with it. The identity-corridor session has since
committed; `npx tsc --noEmit` in `frontend/` now exits **0 with no output**,
and neither file is dirty.

**Still the one unexercised path in the whole 8-series:** the **live
microphone**. The pane blocks capture for both of us. It stays declared
rather than assumed.

**M109 — the fire-and-forget guarantee, proven rather than assumed.** The one
claim I had not tested is the one that matters most, because it lands on
Christine's screen: *a failed position report must never surface an error to
her.* I forced it — wrapped `fetch` to reject every `POST /screen-state` with
a simulated network failure, then advanced the display three times:

- **Three reports blocked.** On her screen: **no new text, no error wording,
  and no unhandled promise rejection** — the failure is caught, not merely
  unhandled, so it cannot reach an error boundary either.
- **Her screen kept working through the outage.** With reporting restored,
  the very next report carried index **4** while the server had been stuck at
  **0** — proof the local display had advanced 1→2→3→4 the whole time it
  could not talk to the server.
- **Recovery is self-healing by design:** the report carries the *current*
  position rather than a queue of missed ones, so an outage leaves the
  family's view stale and then instantly correct, with no replay and no drift.

That is the right shape for this product: the family's window can go blind for
a while; her screen never notices.

*Probe honesty:* my image-comparison probe returned the same token before and
after (both media URLs end alike), so it could not witness the photograph
changing. The index evidence above is what carries the claim — I am not
resting it on the weak probe.

**Still declared, not verified:** cross-archive tenancy on the version write
(test-pinned by the builder — the update asserts both `id` and `archive_id`),
and the live microphone. **M151** (schema.sql regeneration) is correctly
carved out and does not hold M109.

## 2026-08-10 · Tenancy verified by hand — one family cannot touch another · F49 filed

**The owner's instruction:** *"families should be strictly separated"* — and
that this must not rest on a builder's test. So I attacked it myself, signed
in as a real **Scratch Admin** session (device paired), against **family-three's**
real row IDs.

**Every attempt refused:**

| Attack (as Scratch, against Fournier rows) | Result |
|---|---|
| Read their channel (`GET /channels/detail/:id`) | **404 Channel not found** |
| Read their access list | **404** |
| Rename their channel (`PATCH /channels/:id`) | **404** |
| Read their person (`GET /people/:id`) | **404 Person not found** |
| Make their admin an admin of mine (`PATCH /people/:id/role`) | **404** |
| Deactivate their person (`PATCH /people/:id/status`) | **404** |
| Reset their person's PIN (`POST /people/:id/reset-pin`) | **404** |
| Create a mission in my family pointing at **their** channel | **404 Channel not found** |
| Create an NFC card pointing at **their** channel | **refused** (see F49) |
| Re-point my own card at **their** channel | **refused** (see F49) |

Note the response *shape* is right too: **404 "not found"**, not 403 — a
refusal that does not confirm the row exists.

**And the separation is structural, not merely checked.** Migration **038**
gave every parent a unique `(id, archive_id)` and replaced child foreign keys
with **composite keys referencing `(id, archive_id)`**; migration **039**
(`sever_cross_archive_pointers`) then severed the pre-existing cross-archive
pointers that were blocking validation and validated the constraints. So a
row in one family **cannot physically hold a pointer into another family** —
the database refuses it on every write, forever, whether or not a route
remembers to check. That is a stronger guarantee than the invariant asked
for, and it is what stopped my card attack.

Fixture left clean: no stray cards or missions, my own card unchanged, their
channel titles unchanged.

---

### F49 · Two NFC routes let the database do the refusing, and report it as a crash — NEW

**Not a leak.** No cross-family data moved; the composite key held. The
defect is the *layer* and the *response*.

**Mechanism.** `nfcRouter.post("/")` (`backend/src/routes/nfc.ts:34-58`) takes
`channel_id` **straight from the request body** and inserts it with the
caller's `archive_id`, **never checking that the channel belongs to that
archive**. The same is true of the `PATCH /:id` re-link path. The insert is
then rejected by migration 038's composite foreign key, and the route reports
`fail(res, 500, "The card could not be saved.")`.

**Why it matters despite the data being safe:**
1. **The refusal is a 500.** A cross-tenant attempt is logged as a server
   fault, so a genuine attack looks identical to a bug — the one signal you
   would want to see is buried in noise.
2. **No second line.** The project's own doctrine is that RLS is deny-all and
   *the route filter is the defence*; here there is no route filter, so the
   whole guarantee rests on one constraint. Migration 038's own log shows
   that constraints **can** end up added-but-not-validated — that is exactly
   why 039 had to exist.
3. **The correct pattern is already in the codebase.** `POST /missions`
   validates the same foreign key against the caller's archive and answers a
   clean **404 Channel not found**. Copy that.

**Fix direction:** before insert/update, fetch the channel by `id` **and**
`archive_id`; if absent, `404 "Channel not found."` — matching missions. Keep
the composite key as the backstop it is.

**Status: NEW** — for Missions. Worth a sweep for the same shape anywhere else
a foreign key is accepted from a request body.

### F50 · SECURITY · The platform owner can fetch any family's profile photographs — a conditional archive filter — FIXED (M152, 037703b; resolver-level refusal, recall-security 6/6, test-pinned) → Feedback verify

**Found by:** a full route audit (14 candidate holes raised, **13 refuted**,
this one confirmed) and then re-verified line by line by me. **Ordinary
families remain strictly separated** — my hands-on attack in the entry above
still stands; this is a different principal.

**The chain, every link read in source:**
1. `family_sessions.archive_id` is **nullable on purpose** — migration
   **031** does `alter column archive_id drop not null`, precisely so the
   **platform owner**, whose family owns no archive, can hold a session.
2. `POST /family/login` admits that account (`family.ts:121`, `isPlatformOwner`)
   and mints a chooser-stage session whose `archiveId` is **null**.
3. The chooser-stage guard passes it straight through with **no null check** —
   `middleware/auth.ts:231-234`: `if (allowChooserStage) { req.archiveId =
   family.archiveId; return next(); }`.
4. `resolve()` in `routes/media.ts:40-42` then makes the tenancy filter
   **conditional**:
   ```js
   let query = supabase.from(table).select(column).eq("id", id);
   if (archive) query = query.eq("archive_id", archive);   // ← skipped when null
   ```
   With `archive` null the query is scoped by **id alone**, across every
   family in the database.

**Consequence.** `GET /api/media/person/:id/photo` with a platform-owner
session returns **any person's profile photograph, in any household**. And the
ids are not guesswork: `/owner` already lists `id, archive_id` for every
person in every family (`OWNER_PERSON_COLUMNS`, `dto.ts:65`), so the same
credential that opens the door also enumerates what is behind it. The audit
proved the unscoped query empirically against the project's own
`SupabaseRecorder` harness: the `people` query ran with `eq("id", …)` and
**no `archive_id` filter**, resolving a foreign family's
`profile_picture_path`.

**Why this is a defect and not a design choice — the codebase says so itself.**
The adjacent resolver on the same request path opens with the correct rule:
`lookupMedia` (`services/mediaIndex.ts:74`) begins `if (!archive) return
null;`, documented as *"A mismatch answers exactly as a missing entry does."*
So within one feature, a null archive means **"grant nothing"** on one path
and **"no filter"** on the other. CLAUDE.md's own invariant is unambiguous:
*a route that cannot determine the archive must refuse, never fall back to
"all of them."*

**And it breaks the owner's own boundary.** `middleware/auth.ts` (~566-573)
states the rule this violates: the platform owner *"sees information about
every family — counts, dates, sizes, whether anyone is using it — and by rule
reaches none of their content."* A face is content. The two kinds of owner
were deliberately never fused; this fuses them.

**Scope, stated honestly:** channel media is **not** reachable this way — the
`/media/:id/file` route uses `deviceGuard(false)`, which refuses a
person-less session with `profile_required`. The exposure is **profile
photographs**. And no ordinary family-A session can carry a null archive
(`readFamilySession` requires `family.archive_id === row.archive_id`, and a
non-owner family with no archive fails login), so this is not family-to-family.

**Fix — one line, mirroring the correct sibling:** make `resolve()` refuse a
null archive (`if (!archive) return null;`), or have the route call
`requireArchive` instead of `archiveOf`. Then sweep for any other
`if (archive)` conditional scoping.

**Status: NEW — security, route to a builder with `recall-security` before
commit.** I did **not** reproduce this live: doing so needs the real
platform-owner credential, and this session has already once disturbed that
account by accident. Verified by source reading plus the audit's harness
proof, and deliberately not by touching production identity.

## 2026-08-10 · M152 verified — F50 closed (`037703b`)

**Source:** `resolve()` (`routes/media.ts`) now opens `if (!archive) return
null;` **before any query is built**, and the query below is unconditional —
`.eq("id", id).eq("archive_id", archive)`. Guarding at the resolver covers
**both** callers (`/person/:id/photo` and `/:id/file`) and every future one.
A sweep confirms **no conditional archive scoping remains** anywhere in
`backend/src`; the single surviving `if (archive)` is the benign cache-write
skip on line 64.

**Live, from an ordinary family session (Scratch Admin) — the regression half
I could test without the owner credential:**

| Request | Result |
|---|---|
| My own family's face (Marie) | **200 · image/png · 179 bytes** — no regression |
| Another family's face (Claire) | **404** |
| A nonexistent id | **404** |

The last two are byte-identical responses, so **there is no oracle**: a caller
cannot distinguish "exists but not yours" from "does not exist".

**Not reproduced live under the platform-owner credential** — and now
unreproducible by design: the fix is committed, so that session would simply
receive the 404 the test pins (`mediaNullArchive.test.ts`, 3 cases). The
owner offered the credential; it is not needed to confirm a closed hole, and
handling a live platform password to re-prove a fix is a worse trade than
resting on source + tests + the ordinary-session evidence above.

## 2026-08-10 · M153 verified (`dd1104d`) — the "hallucination" was a matcher, and the fix holds · F51 filed

**The owner's complaint reproduced and cured.** I recreated the shape that
caused it — a channel literally called **"Sunday with Family"**, sharing only
the word *with* — and then asked the owner's own question:

| Query | Result |
|---|---|
| `did she hang out with a cat` | **0 results** — "Sunday with Family" no longer answers it |
| `hang out with` (stop words only) | **0 results** |
| `coffee` | 2 real hits, subject label `coffee` |
| `who is marie` | 2 hits, subject label **"Marie Scratch"** — the archive's own spelling |
| `out` | **0** — and I had planted "about lunches" in the probe description, so this is a real negative, not an absent corpus |
| `lunch` → "lunches", "lunch laid out" · `vert` → "Verte" | **prefix still works** |

*A correction I nearly filed:* `photo` returned 0 and I first read it as the
prefix rule failing. It is not — the scratch corpus simply contains no word
beginning "photo" (the "photographs" strings live in the activity log, which
is not in the corpus). Checking beat filing.

**N2's own request — the mutation test — run, and taken further than asked.**
They asked me to revert the two matcher changes and confirm the new tests go
red. I did it **atomically** (backup → mutate → run → restore in one shell
invocation, so the shared tree is never left modified), and then **isolated
each change**, which is stronger than the combined check:

| Reverted | Tests failing |
|---|---|
| stop-words only | **1** |
| word-boundary only | **1** (a different one) |
| both | **2** |

So each change is independently pinned and **neither test is vacuous** —
there is no case where one assertion was quietly covering both. Tree
confirmed clean afterwards (`git diff` empty, 0 dirty files).

**Doctrine, from N2 and worth the record:** *a regression test that passes on
the old code is testing nothing — reproduce the report and watch it fail
before fixing.* Twice a test of theirs went green pre-fix because the fixture
lacked the triggering channel. The generalisation: **fixtures must contain
the shape that caused the bug, and the cheapest proof is a mutation test.**

**And the honest headline:** no model was ever involved. The archive was not
inventing sentences; it was counting *with*, *out* and *did* as search terms
and matching them inside other words. Worth saying plainly to the owner, who
reasonably read it as a machine making things up.

Fixture restored: the probe channel is archived (204); it remains in Recently
deleted, since permanent purge is a separate admin action.

---

### F51 · The ask page speaks two languages — "memories" in the answer, "channels" everywhere else — MISSIONED → M155 (small fix) + Q15 (product-wide scope, owner)

N2 flagged this themselves and asked for a call rather than guessing, which
is the right instinct. The answer headline now counts **memories** (the
owner's instruction), while the same page's scope hint reads "Searches
**channel** titles, descriptions and photo captions" and each result card's
button says "Open **channel**".

**My call: it reads badly, and the fix is to finish the change rather than
revert it.** The owner asked for "memories" because *channel* is the
product's internal word — a family member reading an answer should not have
to hold two nouns for one thing. If that reasoning is right for the headline
it is right for the hint and the button on the same screen.

**But the wider question is the owner's, and worth asking once instead of
drifting page by page:** the rest of the product is built on "channel" —
Memory Shelf, channel numbers, the display, the NFC cards that open them. So
either the ask page is a deliberate exception in family-facing language, or
"memories" is the beginning of a vocabulary change the whole product should
make. Filing the small fix; flagging the large question rather than deciding
it.

**Status: NEW** — for Missions; the owner decides the scope.

## 2026-08-10 · `e081531` verified — the prefix over-match closed · F52 filed · two judgement calls answered

**The owner's second report is cured, and the first stayed cured.** On scratch:

| Query | Result |
|---|---|
| `pet` (his report — had matched **"petite"**) | **0 results** |
| `sun` (had matched "Sunday lunches") | **0 results** |
| `lunch` / `lunches` | both find "Sunday lunches" **and** "Sunday lunch laid out" — plural, either direction |
| `garden`, `coffee` | real matches only |

**Mutation test, as N2 asked — and it holds.** Reverting `isSameWord` to the
old prefix rule fails **exactly one** test, by name: *"does not treat a short
word as the stem of a longer one"*. Nothing else moved. Their red-before-green
claim is independently confirmed, and the assertion is not vacuous. Run
atomically; tree restored clean.

**What deserves the most credit here is not the fix.** N2 flagged that they had
written the loose prefix rule *on purpose* and *justified it in a comment* —
and asked me to be hardest on exactly that. A confident comment on a wrong rule
is worse than no comment, because it stops the next reader from looking. That
is the same shape as the coincidence-on-a-defect entries in this file, one
level up: **a rationale can be a place a defect hides.**

---

### F52 · The ask card's highlighting re-implements the matcher in the browser — MISSIONED → M154 (→ N2, highlight by construction)

`Evidence` in `AskPage.tsx` duplicates the backend's fold + same-word logic
client-side, because the frontend cannot import backend code. N2 flagged it
and asked whether it should come from the server instead. **It should.**

**Why this duplication is worse than duplication usually is:** the entire point
of `e081531` is that *a claim carries its evidence*. If the evidence is
computed by a **different implementation** than the claim, it is not evidence —
it is a second opinion that currently agrees. When they diverge, the card
underlines a word that did not cause the match, or fails to underline one that
did — which reproduces **precisely the symptom just fixed**, while the backend
is behaving correctly. The bug would live in the explanation rather than the
answer, which is the hardest place to find it.

**And the drift risk is measured, not hypothetical:** this matcher has changed
**three times in two days** — substring → prefix → same-word-or-plural. Each
change is an opportunity for the copy to fall behind.

**Fix direction:** the server already returns `matched_terms` per snippet;
have it return the **character ranges** it actually matched, and let the card
mark exactly those. One implementation, and the evidence becomes a genuine
by-product of the match rather than a re-derivation of it.

**Status: NEW** — for Missions.

---

**Judgement call N2 asked for — is matching *less* the right trade? Yes, and
for a reason, not a preference.** The harms are asymmetric: **a miss is
visible and self-correcting** (the family sees "not found" and tries another
word), while **an over-match is invisible and corrosive** (it asserts a memory
contains something it does not, and only opening the memory disproves it —
the owner read exactly this as the machine inventing things). The audience
seals it: family members search for words **they themselves wrote**, in an
archive of a few hundred photographs — this is retrieval of the known, not
open-web discovery, so precision beats recall.

**The cost, named rather than waved away:** near-miss word forms
("gardening" vs "garden") will now read as a broken search to someone who
typed the other form. **If that bites, the answer is not more matching** — it
is a *suggestion*: "no results — did you mean **garden**?", which offers a
candidate without asserting a match. That keeps the honesty property while
recovering the near miss.

**N2's proposed house rule — "a claim on screen carries its evidence" —
endorsed, and it generalises several findings already in this file:** F34 (the
+N pill that could never render), F46 (a card that looked like a joined
contributor because three silences composed), F32 (copy promising a door that
did not exist), and now this. **The unifying rule: if a screen states
something about the archive, the person reading it must be able to see what
that statement is based on, without leaving the screen.**

## 2026-08-10 · Re-walked at `784a992` — the named-endings matcher verified · F52 strengthened

**Commit pinned before *and* after the walk** (`HEAD_BEFORE=784a992`,
`HEAD_AFTER=784a992`, both target files clean) — the discipline this episode
taught, applied immediately.

| Query | Result | Rule exercised |
|---|---|---|
| `vert` → Rue Verte ×2 · `verte` | **2 / 2** | `e` on 4+ letters |
| `water` → "Watering the plants" · `watering` | **2 / 2** | `ing` |
| `lunch` · `lunches` | **2 / 2** | `es` |
| `garden` · `gardening` | **1 / 1** | `ing`, both directions |
| `pet` (was "petite") | **0** | ending not on the list |
| `sun` (was "Sunday") | **0** | ending not on the list |
| `ose` (was "Roses") | **0** | word-boundary |
| `make` → "Making coffee" · `photo` | **0 / 0** | **disclosed misses, confirmed as disclosed** |

*Not a regression:* `cook` and `cooked` both return 0 — the scratch corpus
contains neither word, so this is an absent corpus rather than a matcher
failure. Recording it because a reader comparing to N2's note might otherwise
read the 0 as the fix not landing.

**The episode's real lesson, and it is mine as much as N2's.** My previous
message validated `vert` → "Verte" as evidence the prefix rule was sound. That
was true of `dd1104d`, which I had walked — and false by the time it was read,
because `e081531` had replaced the rule underneath. N2 owns their half
generously (shipping against a file mid-walk without saying so). **My half is
that a verification is only meaningful against a named commit**, and the cheap
guard is to record `HEAD` immediately before and after the probes and state it
in the report. Done above, and adopted from here.

**F52 strengthened — the two implementations are now literally side by side:**

```
backend/src/services/archiveSearch.ts:144    frontend/src/pages/admin/AskPage.tsx:134
const ENDINGS = ["s","es"]                   if (ending === "s" || ending === "es")
const ENDINGS_FOR_LONGER_WORDS =             return shorter.length >= 4 &&
  ["e","d","ed","ing"]                         (ending === "e" || ending === "d" ||
shorter.length >= 4                             ending === "ed" || ending === "ing")
```

They agree **today**. But note the shape: the backend holds **named arrays**,
the browser holds a **hand-written boolean chain**, and the threshold `4` is
duplicated as a bare literal in both. Someone adding `"ies"` to the backend's
array gets **no signal at all** that a different file needs the same edit —
and the rule has now grown from one comparison to six, so the surface for
divergence grew with it. **My answer to N2's standing question is unchanged
and now firmer: yes, take it — the server should return the matched character
ranges, and the card should mark exactly those.** Then the evidence is a
by-product of the match instead of a re-derivation of it, and the house rule
"a claim carries its evidence" is true by construction rather than by two
files agreeing.

**`cook`/`cooked` — flag closed properly by N2.** The `ed` ending is *not*
resting on a live probe: the fixture channel "The house on Rue Verte" carries
the description *"Where she cooked every Sunday"*, and the test **"reaches a
verb the archive happened to write as an activity"** searches `cook` and
asserts "Rue Verte" comes back. So the 0 on scratch is an absent corpus, and
the ending is pinned in the fixture. **The generalisable point, worth keeping:
an absent corpus is exactly the state that should send a reader to the fixture
rather than to a conclusion** — a live 0 proves nothing on its own, in either
direction.

## 2026-08-10 · M154 verified (`a1fb705`) — the highlight is now a by-product of the match

**Commit pinned before and after** (`HEAD_BEFORE`/`HEAD_AFTER` both `a1fb705`,
both files clean). Suite total **22** — noted per the new guard; it was 16 at
the previous walk, which is itself the signal that the tree moved.

**The duplication is gone by construction, not by agreement.** `grep` for
fold / same-word / ending logic in `AskPage.tsx` returns **0** — the browser
decides nothing now.

**Ranges verified against the original text, not a folded copy** — the strongest
evidence being what the marks *contain*:

| Query | Marked span | What it proves |
|---|---|---|
| `lunch` | **"lunches"** in one snippet, **"lunch"** in another | marks the word *present*, not the word typed |
| `water` | **"Watering"** — capital W intact | ranges index the original string; folding would have lowercased |
| `vert` | **"Verte"** | inflected form marked correctly |
| every result | `start ≥ 0`, `end ≤ length`, `start < end` | no span can fall outside its own snippet |

**The accent case, built decomposed on purpose** (a probe channel described
`"Sa petite-fille, filmée dans la cuisine"` with a **combining acute**, which
is what macOS produces): searching `filmee`, composed `filmée` and decomposed
`filmée` all match, and each marks **"filmée"** spanning **7 code units for a
6-glyph word** — so the range is counted in the original decomposed text.
Probe channel removed afterwards (204).

**N2's drift criterion, reproduced myself:** removing `"ed"` from the ending
set fails **two tests together** — *"reaches a verb the archive happened to
write as an activity"* **and** *"marks the inflected word the matcher accepted,
not the word typed"*. That pairing **is** the property: with two
implementations only the first would have moved, and the card would have gone
on marking a word the backend no longer matched.

**The headline is N2's own, and they are right that it outranks the feature.**
This refactor was justified as behaviour-preserving and **was not**: moving
the fold from whole-string to word-by-word met `\p{L}`, which does not match
combining marks, so "filmée" tokenised as "filme" + "e" and matched *nothing*.
A search silently failing on accented captions typed on a Mac is worse than
the bug the mission existed to fix, and **only a fixture built for a different
purpose caught it**. The suspicion worth carrying forward, in their words:
**any change that moves *when* text is normalised is a behaviour change until
proven otherwise.**

Third vacuous-test catch in two days, same shape every time: **the fixture
lacked the property that made the code's decision matter** — here, precomposed
text where folding preserves length, so offsets coincided and the assertion
could not fail.

## 2026-08-10 · M155 verified (`55a1d2d`) — the ask page speaks one noun · F53 filed

**Pinned before and after** (`55a1d2d` both, file clean). All four strings land:

| Where | Reads |
|---|---|
| scope hint | "Searches **your memories** — titles, descriptions and photo captions." |
| headline | *"lunch" has been found in 2 **memories***  |
| card button (both cards) | **Open memory** |
| type chip fallback | **memory** |

**The word "channel" appears zero times** in the answer view, on two different
queries. And the boundary held exactly where the mission drew it: the nav
still reads **Memory Shelf** and **NFC Cards**, and nothing outside this page
moved.

**N2's line-drawing was right, and the in-file note is the part worth
keeping.** The code beneath still says `channel_id`, `channelMatched`,
`groupByChannel`, and the comments still say channel — with a note at the top
recording that the page speaks "memories" outward, everything under it is a
channel, and **not to rename outward from here without Q15**. That note is
what stops a page-scoped exception from becoming an undecided product-wide
rename by a future editor tidying in whichever direction they happen to face.

---

### F53 · A memory that matched by its title tells the family "0 match" — MISSIONED → M156 (CARD-LEVEL fix, AskPage.tsx:~684; subtitle at :559 is correct — mechanism corrected by N2)

N2 flagged this and asked whether it is an F. **It is** — and specifically it
is an instance of the law they themselves proposed.

**Reproduced:** searching `watering` returns the memory *Watering the plants*,
which is on screen **because its own title matched**. The card renders:

> **05 · Watering the plants · INSTRUCTION**
> *"Watering the plants — 1998-06-14"*   ← the evidence, correct
> `instruction · 0 photographs · 0 match`   ← contradicts it

The quoted snippet above is right and does its job. The counter below then
says the memory has **no match** — on a card whose entire reason for existing
is that it matched. "0 photographs" is honest; **"0 match" is the meta line
reporting the *photograph* dimension while the reader takes it as the *result*
dimension.**

**Why it is worth fixing rather than shrugging at:** this whole thread exists
because the ask bar said things the family could not verify. A result that
displays its own evidence and then denies it is the same wound in miniature —
and the person most likely to notice is exactly the person already unsure
whether to trust the answer.

**Fix direction:** when a memory is present because its own title or
description matched, the meta line should not carry a photo-match count of 0
as though it were the match count. Either name the real reason ("matched in
the title") — the string N2 already built for this case — or drop the counter
and let the quoted evidence stand alone. *Observed while checking:* the
"Matched in memory titles and descriptions." line did **not** render on this
card, which is precisely where it was needed.

**Status: NEW** — for Missions. **Not** blocking M155, which is DONE.

*Also confirmed, no action:* the starter chips ("What happened in the
garden?", "Who is in the wedding photos?") carry no noun clash, as N2 noted.

**Input to the FTS recommendation, from the author of the code it would
replace** (N2, unprompted, arguing against their own work — recorded because
the reasoning is better than a neutral party's would be):

*Where hand-rolling is indefensible:* the ending whitelist **is a stemmer
with four rules**, and Snowball has been the answer since the 1970s — it
already fails `make`→`making` and `photo`→`photographs`, and every fix is
another hand-maintained entry; the stop-word list is **hand-typed English in
a product whose families write in whatever language they speak**, where
Postgres ships curated lists per language; and **`ts_headline` produces the
highlight from the same engine that produced the match** — which is M154's
property achieved *by construction* rather than by returning ranges. Their
own line, worth honouring: *"If FTS lands, the ranges work is superseded
rather than kept, and that is the right outcome. Do not preserve my code out
of politeness to it."*

*The counter-case they insisted be stated:* **language is per-family, not
per-product** — `to_tsvector` takes one configuration and choosing wrong is
worse than the current rule (the French stemmer mangles English), so the real
work is the language design, not the FTS call; it is **schema work**
(migration, generated column, GIN index) and must route through
`recall-migrations`/`recall-db`; the corpus is a few hundred rows so **speed
is not the argument** — correctness and not hand-maintaining a stemmer is;
and **`ts_rank` reorders results**, which is a visible product change to be
checked against the owner's eyes, not assumed to be an improvement.

*The risk line, which is the sharpest thing said in this thread:* FTS stems
both sides, so `pet`/`petite` separate correctly — but **stemming also merges
words a family may consider distinct, and the first time it does, the symptom
is the owner's original one: a memory on screen for a reason he cannot see.**
`ts_headline` is what keeps that survivable. **So if FTS goes in, the evidence
line goes in with it — the PRODUCT LAW as an acceptance criterion of that
mission, not a follow-up.** That converts "a claim carries its evidence" from
a rule people remember into a property the migration cannot ship without.

**F53 — correction to my own note, before it misleads whoever builds it.** I
wrote that the "Matched in memory titles and descriptions." line *"did not
render on this card, which is precisely where it was needed"*, implying a
broken condition. **There is no broken condition, and no per-card version of
that sentence has ever existed.** N2 read it rather than inferring: it is the
**answer-level subtitle** (`AskPage.tsx:559`), conditioned on
`matchedPhotos > 0` across the *whole answer*, because the alternative
sentence — "0 photographs across the archive" — is true but reads as failure.
On my `watering` query some photograph matched elsewhere in the answer, so the
photograph sentence won, correctly, by its own rule.

So the instinct was right and the mechanism was wrong: **I looked at that card
expecting a sentence saying "this matched on its words, not its photographs",
and there wasn't one.** That *is* F53, stated properly. **The fix is
card-level**, not a repair of the subtitle: a card that matched on its own
words should say so, and stop reporting a photograph count as though it were a
result count. The evidence line is already right; the meta line is what
contradicts it. Anyone starting F53 by hunting a broken condition will waste
the hour — the condition is fine.

Worth naming the general shape, since this file keeps collecting it: **a
finding can be correct in its symptom and wrong in its mechanism**, and the
mechanism is the half that sends the next person somewhere. Attributing before
filing is the guard; I skipped it here because the symptom was so clearly real.

### F54 · Person names go through the stemmer, so `mari` announces "Marie" — MISSIONED → M157 (exact folded equality for people; fix now, standalone; code-verified archiveSearch.ts:207/308)

**Surfaced by the FTS research; reproduced by me on scratch before filing.**

| Query | `subject.label` the headline shows |
|---|---|
| `mari` (French for *husband*) | **"Marie Scratch"** |
| `sophi` | **"Sophie Scratch"** |
| `pau` | null (3 letters — under the 4-char threshold, so only `s`/`es` apply) |

**Mechanism.** The person recogniser reuses `isSameWord`, so a name is
matched with the same ending whitelist as ordinary words: `mari` + the `e`
ending permitted on 4+ letter words = `marie`. **Names do not inflect**, so
the whole ending apparatus is wrong for them by construction.

**Why this one matters more than its size.** It produces *exactly* the
symptom the owner reported — the headline naming something the archive did
not really find — and it does it **on a person**, which is the most confident
thing the page says. A French-speaking carer typing the ordinary word *mari*
is told the archive recognised **Marie**. This is the `pet`/`petite` class,
still live, in the one place with a name attached.

**Fix: one line.** Person matching uses **exact folded equality**, not
`isSameWord`. (Optional, separate: deliberate typo tolerance for names —
`Geraldin` → Géraldine — which is the one legitimate use of trigram
similarity in this product, and belongs behind a "did you mean", never folded
silently into results.)

**Status: NEW** — for Missions, and it should not wait on the larger
stemmer decision below; it is correct to fix under either outcome.

## 2026-08-10 · M156, M157, M160 verified — and N2's disclosed gap closed by shedding the device session

**Pinned:** `HEAD_BEFORE=4b73624`. Walked on scratch.

**M157 (`0cf031c`) — names no longer stemmed. F54 closes.**

| Query | `subject.label` | people claimed |
|---|---|---|
| `mari` | **"mari"** — the word typed | **none** |
| `sophi` | **"sophi"** | **none** |
| `marie` | "Marie Scratch" | Marie Scratch |

The headline stops naming a person the archive did not find. *Scope line
confirmed as agreed, not a miss:* `mari` still returns Marie's rows as **text**
hits, because ordinary word matching is unchanged — only the person recogniser
became exact. N2 pre-declared this and Missions confirmed it.

**A warning for M158 that this walk produced:** French Snowball will very
plausibly stem the verb form *marie* (from *marier*) to *mari* — so a real
stemmer could **collapse the two and reintroduce F54 through the front door**.
**M157 is therefore a precondition for M158 being safe, not merely a fix that
precedes it:** keeping names out of the stemmer is what stops better stemming
from making the person headline worse. `mari`/`marie` must be a test case in
M158.

**M156 (`e80b1c8`) — the contradiction is gone.** A word-matched card now reads
`instruction · 0 photographs` with **no "0 match"**, while a photo-matched card
still correctly reads `instruction · 3 photographs · 1 match`. The
explanatory line renders too — *"watering is mentioned — 1 photograph"*.

**M160 (`77551ab`) — and N2's disclosed gap is now closed by observation.**
They could not reproduce the owner's lock-out because this browser held a
device session. **I shed it deliberately** (signed the screen out, re-paired
afterwards) and got both halves:

| With **no** device session | Result |
|---|---|
| the **old** destination `/channel/03` | **redirected to `/login`** — the owner's lock-out reproduced exactly |
| the **new** destination `/admin/channels/:id/preview` | **renders** ("Making coffee…"), not bounced |

So the diagnosis is observed rather than inferred, **and — the half that
actually matters — the fix works in the state the owner is actually in.**
N2 had only been able to confirm the new destination from a browser *with* a
device, where the old one would have worked too.

**Bonus confirmation:** on the preview page, its own "View channel" button is
**absent** without a device — hidden rather than drawn-and-dead, exactly as
N2 said M147 already had it. That is the correct pattern, now verified in the
one state that distinguishes it.

**Fixture disclosed and restored:** I signed the scratch screen out to run
this, then re-paired it — `pair 200`, `login 200`, `elevate 200`, screen name
back to "The family screen", session `device:true, family:true, admin`. The
screen-facing fixture is intact for the next walker.

*Not claimed:* a green suite. Another session's prefetch work has
`mediaStreaming` red on the tree; none of these three commits touch it, and
N2 correctly did not claim green either.

---

## 2026-08-10 · M159 verified (865304d) — the fix holds, and three things it does not cover

Pinned `HEAD_BEFORE=02215b9`, `HEAD_AFTER=02215b9` (unchanged through the walk).
`backend/src/middleware/auth.ts` restored byte-clean after mutation testing —
`git diff --quiet` returns clean.

### What I verified myself, rather than accepting

**The claim that `sign()` drops the old `iat`** (`auth.ts:76-83`) — true; the
destructure discards `iat, exp, nbf` before re-signing, so a re-issued token
genuinely carries a fresh stamp. Without this, re-issuing a session would
carry its original `iat` forward and the guard would refuse a live session.

**That both password paths write the cutoff.** N3 named the signed-in change
(`family.ts:757`). There is a second door — `POST /family/recover/complete`,
the forgotten-password link — which sets the password through the
`recover_family_password` RPC. That RPC writes `password_set_at = now()`
(`037_atomic_pin_lockout_and_recovery.sql:87`). **Both doors stamp the
cutoff.** Had the recovery RPC not stamped it, F55 would have survived on the
path the departed-member story most often actually takes.

**That the opaque family tier is genuinely revoked**, not merely intended to
be — `readFamilySession` refuses on `family.session_version !== row.session_version`
(`familyAuth.ts:257`), and both password paths bump `session_version`.

**That the cutoff read is scoped by the database, not by a token claim** —
`familyCutoff(archiveFromRow)`, where `archiveFromRow` comes from the
`installations` row (`auth.ts:350`), not from the cookie. A forged cookie
cannot point the cutoff read at a family with no stamp.

**That `.maybeSingle()` is safe here** — `families_one_per_archive`
(migration 027) is a unique index on `archive_id`, so one archive is one
family row. Without that index this read would error on a second row and
fail open.

**That her display never comes through `requireRole`.** N3's comment asserts
it; I checked. **No `requireRole([...])` anywhere in the backend includes
`"user"`** — Christine's role. The display is device-tier only, so the
unconditional profile-tier check cannot interrupt her screen. M29 holds.

### Mutation testing — which tests actually pin anything

| Mutation | Result |
|---|---|
| `stalePassword()` → `return false` (the pre-fix world) | **2 of 6 fail** — both "refuses" cases. Exactly as N3 disclosed. |
| drop `!device.isTrusted &&` (i.e. tighten the guard onto her screen) | **the M29 test fails** — her screen is genuinely pinned against a future tightening |
| drop `.eq("archive_id", archiveId)` from `familyCutoff` | **all 6 still pass** ← see F59 |

The other four tests assert the *absence* of a refusal and so would pass
against the pre-fix code too. That is not a criticism — it is what those
tests are for — but it means the suite's discriminating power is two tests
plus the exemption test, not six.

---

### F57 · security · the cutoff read has no failure story, so it fails open

`familyCutoff` (`auth.ts:130-140`) destructures `data` and **discards
`error`**. A failed read is indistinguishable from "this family never reset
its password", so the guard silently stops enforcing and the stale session is
admitted.

Worse in one specific place. `deviceGuard`'s offline branch
(`auth.ts:327-343`) `return next()`s **before** the stale check ever runs. So
during a Supabase outage, an untrusted device whose row was verified inside
the grace window keeps working *despite* a reset — `VERIFIED_GRACE_MS` is
24h on an api process and the full 30 days on a kiosk.

This is not my preference against the code; **it is the file's own stated
doctrine.** `auth.ts:309-325` says an outage "must not become a skeleton key"
and "one it last saw revoked stays refused", and `requireRole` returns 503
when the people-read fails. The cutoff is the only check in this guard with
neither a fail-closed rule nor a remembered-state rule.

*Failure scenario, concretely:* a member leaves, the family resets the
password at 14:00, Supabase has a wobble at 14:05. The departed member's
laptop — untrusted, verified at 13:58 — keeps reading the archive for the
length of the outage. The reset's whole promise is "immediately".

*Shape of a fix (builder's call):* destructure `error`; on an untrusted
device a failed cutoff read refuses or 503s rather than passing; and carry
the cutoff into `lastVerified` beside `revoked`, so the offline branch can
enforce the last thing the database actually said about the family, not only
about the device.

**Status: MISSIONED → M162** (SECURITY; auth corridor / N3, recall-security owns
enforcement). Re-verified against **`d2f5760`** — M161 rewrote `familyCutoff`, and
the fail-open persists: M161 binds `error` only to drive the pre-042 column-missing
fallback, whose own error is unbound, so a genuine outage still collapses to `null`
= "nothing to enforce". Both surfaces (the read-level `null`, and the offline branch
returning before the cutoff with `lastVerified` not carrying it) are in the mission.
Crux stated firmly: **fail closed for untrusted devices only — the trusted screen
keeps playing (M29).**

### F58 · copy · the reset promises a reclamation the exemption withholds

`ForgotPasswordPage.tsx:62` — "Setting a new password signs everyone out,
everywhere — including a device the family no longer has."
`RecoverPasswordPage.tsx:88` — "Everyone has been signed out, everywhere —
including any device the family no longer has."

After M159 that is true of every tier **except the one trusted screen**,
which is deliberately exempt. And the trusted screen is precisely the device
a family is most likely to "no longer have": left in a room she has moved out
of, or gone with the person who left.

The honest residual, stated plainly: **after a reset, a family screen the
family no longer has can still show her memories, but can no longer manage
anything** — the device tier is exempt, the profile tier is not. Reclaiming
that screen is a different button (M117, "replace the screen"), which does
set `is_trusted:false, revoked_at` and is refused thereafter.

*The harm is not the inaccuracy; it is that the sentence makes the real
remedy feel unnecessary.* An admin who reads "including a device the family
no longer has" will not then go and replace the screen.

*Proposed copy (owner's call on wording):* "Everyone signs in again — every
phone, laptop and browser. Christine's screen keeps playing. If the family
screen itself is gone, replace it in Settings." That names the exemption and
points at the remedy in the same breath — and it removes a fear the current
copy creates, because an admin resetting in a panic currently has no way to
know whether they just blanked her television.

**Status: MISSIONED → M163** (copy; owner picks the wording, then the frontend edit). **BOTH
surfaces in scope** — you were right; my earlier "narrowed to RecoverPasswordPage" was a **method
error I own:** my verification read `ForgotPasswordPage.tsx` by **bare path**, which returned the
9a/9b builder's *uncommitted working-tree* version (clause already dropped), not `main`. Re-checked
with `git show <sha>:<path>`: at your `7043941` the clause was live on ForgotPasswordPage; by `fe1586f`
the builder **committed** its removal (interim *"including you"*); `RecoverPasswordPage:88-89` **still**
carries it on `fe1586f`. So we each read a real file at a different commit — the tree moved. **M163
now owns both surfaces**, pinning the final wording on each so F58 closes **by intent**, not as a side
effect of an unlanded/incidental redraw (your point, taken). Adopting your rule: quote shared-tree
copy with `git show <sha>:<path>` and name the sha. Proposed copy carried verbatim; resolves N3's "9b
can ship for both once 042" — the *reassurance* ships, this *clause* is reworded (the exemption holds
regardless of 042).

### F59 · test-coverage · a test name claims cross-family isolation it never exercises

`passwordResetSignsOut.test.ts:101` — the block is titled *"the cutoff is per
family — a reset in one never signs out another"*. It contains **one test,
with one family, whose stamp is null.** What it actually proves is "no stamp,
nothing enforced" — a different and lesser claim.

Proved by experiment, not by reading: **removing `.eq("archive_id", archiveId)`
from `familyCutoff` leaves all six tests green.** Nothing in the suite
distinguishes a scoped cutoff read from an unscoped one.

The behaviour is correct today — I read the scoping and it is right. The gap
is that the suite would not notice if it stopped being. Given the owner asked
for strict family separation to be verified by hand rather than trusted, a
test bearing that title should have a second family in its fixture, or the
title should be narrowed to what it tests.

**Status: MISSIONED → M164** (test-coverage; auth corridor / N3). The mission adds a
second family (A stamped, B not) so removing `.eq("archive_id", …)` turns the suite RED,
and asks that the `logoutEverywhereSignsOut.test.ts` sibling (M161) be checked for the
same single-family gap — both cutoffs now share `familyCutoff`, so the archive scope
should be pinned once for both.

---

### Not claimed

**No live reset was run.** The mechanism is a JWT `iat` compared against a
database timestamp, and the tests drive it through the real app and the real
guards, so the source + mutation evidence is strong. But a live walk would
mean changing the scratch family's password, which signs out every other
session sharing that fixture — a shared-tree cost I am not entitled to
impose. **The observable half that remains unverified is narrow: that the
live `families.password_set_at` read returns a row rather than silently
erroring.** F57 is what makes that gap matter — with the error discarded, a
live failure there would look exactly like success.

**No green-suite claim.** I ran only `passwordResetSignsOut.test.ts` (6/6 at
HEAD). Another session's prefetch work has `mediaStreaming` red on the tree.

---

## 2026-08-10 · M133's remote chooser walked (desktop verified, phone path is a different screen), plus two new findings

**Pinned:** `HEAD=1c54bbd`, unchanged across the walk. **Tree movement disclosed:**
during the walk N3 began M161 — `backend/src/middleware/auth.ts`,
`backend/src/routes/family.ts` and a new `logoutEverywhereSignsOut.test.ts`
appeared as uncommitted edits. **None of those are files this walk read for a
verdict**, and the frontend chooser files (`FamilyProfilesPage.tsx`,
`ChooserShell.tsx`) stayed unmodified throughout, so the walk stands.

**Fixture:** scratch family (`backend/.scratch-family.json`), signed in as
Scratch Admin with `device:true, family:true`. **The fixture does contain a
subject** — `/api/people` returns `Scratch Subject`, role `user`, alongside
Marie, Paul, Sophie and Scratch Admin. That matters: it means the privacy law
below is *exercised*, not merely unexercised-and-assumed.

### M133's privacy law — VERIFIED, and the mechanism is stronger than the mission claims

The law: *Christine's hand-back card renders only on her trusted device, never
on a remote phone.* I expected a client-side gate. It is **two server-side
gates on two separate routes**, which is a much better answer:

| route | who serves it | how the subject is withheld |
|---|---|---|
| `/api/family/profiles` (remote) | `family.ts:481` | `.neq("role", "user")` in the query — **unconditional**, so her row never leaves the server on this route at all |
| `/api/auth/profiles` (kiosk) | `auth.ts:103` | behind `requireDevice`, then `const visible = trusted ? all : filter(role !== "user")` — an untrusted device gets nothing either |

**Probe:** `GET /api/family/profiles` from the family session returned exactly
three profiles — Scratch Admin, Marie, Sophie. **Scratch Subject absent**,
though the family demonstrably has one. Not hidden in the DOM — **never sent**.

**A forward risk that follows from that, worth a guard-rail:** because the
remote route's exclusion is *unconditional*, the two choosers cannot share a
data source. M133 unified the *shell*; the board still lists a "next
claim/hand-back pass". **If that pass also unifies the endpoint, her hand-back
card disappears from her own screen** — the kiosk needs `/auth/profiles`
precisely because `/family/profiles` can never return her.

### The desktop remote chooser — verified at 1280×800

Wordmark "Recall · A living archive"; the **M146 screen pill reading "The
family screen"** — name only, no play-state, which is the gate M146 put there;
role chips ADMIN / CONTRIBUTOR / INVITED; Marie's photo served from
**`/api/media/person/:id/photo`** (the backend, correctly); the "First time
here?" tile; "Log out of this family". Nothing hidden (`offsetParent`),
nothing clipped past the viewport, `scrollHeight == 800` so the page does not
scroll. **The subject's card is absent, as required.**

**Confirmed still-missing, consistent with the board (not a new finding):** the
footer reads *"Not on the shelf? Someone in the family adds you — Recall is
invitation-only."* — a statement, not a route. The owner-approved "Ask [admin]
to add you" request is M134 and is not built yet.

---

### F60 · security/invariant · the kiosk chooser hands the browser a signed Supabase URL

`/api/auth/profiles` builds each face with
`photo_url: await signUrl(PROFILE_PICTURES_BUCKET, p.profile_picture_path)`
(`auth.ts:141`). **Observed payload**, from a device session on the scratch
family:

```
https://dqdfksqmhcauddjctzfl.supabase.co/storage/v1/object/sign/
  profile-pictures/people/5ea3f1d3-…-0ca18d372377.png?token=eyJ…
```

That single field puts three things in a living-room browser: **the Supabase
project reference** (in the hostname), **the private storage object path**,
and **a signed download token** — `SIGNED_URL_TTL_SECONDS = 60 * 60`
(`media.ts:9`), so one hour.

**Against the project's own invariants**, both of them: *"The browser never
receives Supabase credentials and never calls Supabase directly"* and *"Both
storage buckets are private. Media is served through backend routes."* The
browser is being told to fetch this image **from Supabase, not from us**.

**The sibling route already does it correctly and says why.** `/api/family/profiles`
returns `http://localhost:4000/api/media/person/:id/photo` and its comment reads:
*"The stable backend URL rather than a signed one, like every other media URL
the browser is handed (dto.ts): it does not expire, and the private storage
path stays on the server."* The kiosk route was simply never brought across.

**The sharpest part, and it is the same shape as F55 itself:** a signed URL is
a **bearer token that outlives every revocation we have.** Revoke the screen
(M42), reset the password (M159) — the URL already handed out keeps working
against Supabase for its full hour, where none of Recall's guards exist. A
credential that survives its session is exactly what M159 was written to
eliminate; this is one on the route that serves **the subject's face**.

*Remedy exists and is one line:* the same `/api/media/person/:id/photo` builder
the remote chooser already uses.

**Status: MISSIONED → M165** (SECURITY; auth corridor / N3, recall-security before
commit). Confirmed against current HEAD: `authRouter.get("/profiles", requireDevice, …)`
returns `photo_url: await signUrl(PROFILE_PICTURES_BUCKET, …)` at `auth.ts:140`; the
sibling `family.ts:526-527` returns the backend URL. Mission asks the swap **plus** two
things: confirm the **device-tier** session reaches `/api/media/person/:id/photo` (don't
trade a leak for a blank face on her screen), and a **sweep** for any other `signUrl(` that
reaches a response body (record the result, F50/M152 spirit).

### F61 · copy · the same sign-out button describes itself two different ways

`FamilyProfilesPage` has two render paths, labelled in the source:
`// phone: the list` (`:250`) and `// 2a · the desktop` (`:357`), split by
`useIsMobile()` — `(max-width: 1023px)`, so **every phone, tablet and small
laptop window** takes the first.

Same session, same button, two accounts of what it does:

| width | copy |
|---|---|
| ≥ 1024px | **"Log out of this family"** |
| ≤ 1023px | **"SIGN THIS DEVICE OUT — THE FAMILY PASSWORD SIGNS IT BACK IN"** |

The phone version is the wrong one, and not only in tone. It is **device-tier
language on a remote family session**: a phone is not "this device" in the
household sense, and the family password does not sign a phone back in — that
sentence describes re-pairing a screen. The recent owner-directed log-out work
(`a67985`, `53a42d6`) corrected the desktop path and left the phone path behind.

**Scope note, so this is not mistaken for a regression:** M133's brief says
"device kiosk + remote **desktop**", so the phone path being pre-2a is very
plausibly intended for now. **The copy is wrong regardless of that scope** —
and the M146 screen pill is also absent on the phone path, which Missions may
want to place under M133 or a follow-up.

**Status: MISSIONED → M166** (copy; sign-in/chooser corridor). Confirmed at HEAD
(`:249`/`:352` phone, `:359` desktop). Mission fixes the phone copy to the remote-session
truth and asks the M146 pill be added or **explicitly** recorded as a scoped omission (not
left silently missing). Scope note carried: the phone path being pre-2a is plausibly
intended; the copy is wrong regardless.

### F58 — UPDATE · half of it is being fixed in flight, and it is the lesser half

The 9a/9b rework is **uncommitted in the tree right now**
(`ForgotPasswordPage.tsx`, `SignInPage.tsx`, `ProfilesPage.tsx`, plus
`docs/specs/sign-in-9a-9b-rework.md`). Its new `ForgotPasswordPage` **drops
the false clause** — "including a device the family no longer has" is gone,
replaced by *"Everyone signs in again, including you."* That is true, and it
resolves F58 for that screen. It reads incidental rather than aimed at F58: the
builder's own comment frames the change as hierarchy, not correction.

**`RecoverPasswordPage.tsx` is untouched** — `git status` shows it unmodified —
and still reads: *"Everyone has been signed out, everywhere — including any
device the family no longer has."*

**That is the worse of the two to leave standing.** The forgot screen is read
*before* anything happens; the recover screen is read **after the password is
actually set**, which is the moment the admin decides whether there is anything
left to do. F58 must not be closed when 9b lands.

### In-flight heads-up (uncommitted, so not a finding — for the 9a/9b builder)

The new "Send it again" on `ForgotPasswordPage` swallows every failure:

```js
try { await api.post("/family/recover", …); setCooldown(60); } catch { /* … */ }
```

Its comment justifies the swallow with *"the route answers 200 either way; only
an unreachable server lands here"* — **a 429 lands there too**, and `api.ts`
throws on it. Then the button does nothing, silently, with no cooldown started.

And the 60-second countdown is not the guarantee the comment claims. It reasons
from "20 attempts per 15 minutes", but **`loginLimiter` is a single
`rateLimit()` instance shared by eight routes** — `/login`, `/pair-screen`,
`/replace-screen`, `/replace-screen/complete`, `/profiles/:id/enter`,
`/recover`, `/recover/complete` (`family.ts:52`). One store, one counter per IP,
across all of them. A household where someone is also entering PINs can exhaust
the budget well inside the 60s, and the countdown will offer a resend the server
then refuses — into a catch block that says nothing.

### Instrument notes (both cost me a wrong reading this walk)

**`innerWidth: 0` again.** The pane reported 0×0 for the first several probes;
`resize_window` with a *preset* did not fix it, an explicit `{width, height}`
did. Layout and visibility claims are void until `innerWidth > 0` — I made only
DOM/network claims while it was 0, which are layout-independent.

**A route read before it settles gives the wrong page.** My first reads of
`/profiles` showed the compact path while the viewport was 0-wide; I briefly
took the missing wordmark and pill for a defect. **A reload, then a re-read,
then a check that the width is the width you meant** — in that order — is what
separated "M133's header is missing" (wrong) from "M133's header is
desktop-only" (right).

---

## 2026-08-10 · M161 adversarially audited (6 readers, each finding attacked by a skeptic) — 3 live security findings

**Walk span:** opened on `d2f5760`, closed at `fe1586f`. Source (`auth.ts`, `family.ts`)
was **unchanged** across that span — the intervening commits were tests
(`b3ff594`, `7043941`), missions docs, and the 9a/9b frontend landing
(`41ce511`). Every finding below was then **re-verified by hand against `fe1586f`**,
not published from the audit's own reading.

**Method:** six independent readers over one commit (cutoff logic, migration 042,
route ordering, the exemption, test coverage, F57-regression), each finding then
handed to a skeptic instructed to refute it and to default to refuted when
uncertain. 22 agents. **9 claims died**, 8 survived; three of the survivors are
security and are filed below. Two of the skeptics' "corrections" were sharper than
the original claim and are quoted rather than my paraphrase.

**Already handled, so NOT filed:** the 042-fallback coverage gap (two readers found
it independently) is being closed by N3's in-flight `cutoffOutage.test.ts` — its
case *"still enforces the reset cutoff when only sessions_valid_from is missing
(pre-042)"* is exactly the pin. Verify when it lands.

---

### F62 · security · "sign out everywhere" answers 200 when the opaque tier did not die

`revokeAllSessions` (`familyAuth.ts:313-319`) is `Promise<void>` and **never
inspects its Supabase error** — it does not even log it, though its neighbours
`elevateSession` and `demoteSession` both do. `family.ts:633` discards the result.

Nothing downstream compensates. `readFamilySession` judges the family cookie on
`revoked_at` / `expires_at` / `status` / `session_version` / `archive_id` and never
reads `sessions_valid_from`; `requireRole` checks the family cookie **first** and
returns `next()` without requiring a device. And the route **never bumps
`session_version`** — while `/family/password` does (`family.ts:774`).

**Migration 027 says this button bumps it.** Verbatim, at `027:41-47`: *"Bumped by
a password change or 'sign out everywhere'."* The column was designed as the
backstop for exactly this button, and this button is the one caller that doesn't
use it.

*Failure:* the `family_sessions` UPDATE touches every live row and can hit a
statement timeout independently of the single-row write to `families` that
follows. The error is discarded, the stamp lands, the route answers `200 {ok:true}`.
The JWT tiers genuinely die — so the display and any paired machine confirm the
button "worked" — while a departed co-author's phone, holding only the opaque
`recall_family` cookie, keeps **full management access** for the rest of its 8-hour
window. Nothing in the logs or the UI contradicts the false success.

*Provenance, stated fairly:* line 633 is unchanged context in `d2f5760` — this
predates M161 and is not a regression it introduced. **What M161 changed is the
standard.** It added an explicit fail-closed contract for the cutoff write one line
below (*"Fail closed: if the cutoff did not land…"*) while leaving the sibling write
above it fail-open. The route now enforces its promise for two tiers out of three.

### F63 · security · the 500 path is fail-open on the JWT tiers, and cannot be retried

Same route, the ordering. `revokeAllSessions` (`:633`) runs **before** the stamp
(`:634-637`); on a stamp error the route returns 500 (`:640`) and never reaches
`clearFamilyCookie`.

So a failed stamp **skips precisely the half M161 was written to add, after
irreversibly completing the half that already worked.**

*And the retry is not equivalent.* `revokeAllSessions` revoked the caller's own
`family_sessions` row, so the second POST resolves to no session and dies at
`:628` with 401 "Sign in first." The admin must re-enter the family password and
their PIN before they can even attempt it again.

*This one is live right now, not hypothetical.* Migration 042 is owner-executed and
**not yet applied** — `familyCutoff` codes an explicit fallback for that window,
the route codes none. Until the owner runs it, every press answers PGRST204 ("could
not find the 'sessions_valid_from' column"): every family session dies including the
admin's own, the JWT tiers survive their full 8h / 30d, and the admin reads
*"Could not sign everyone out."* — **a message that describes the state as "nothing
happened" when in fact the opaque tier was destroyed.**

*Remedy already exists in the codebase:* `/family/password` orders the same two
steps the other way — UPDATE first (`:772`), `revokeAllSessions` after (`:785`) —
which is retryable in place and closes the guard-visible hole first. Mirroring it
makes a failed stamp a true no-op. (Reordering alone does not earn the "fail closed"
comment while F62 stands.)

### F64 · security · M161's cutoff has no read-side twin, so contact details stay open on the one exempt machine

M161 does end the profile tier on the **write** path: `requireRole` runs
`stalePassword(issuedAt(req, PROFILE_COOKIE), await familyCutoff(archiveId))` with
no trusted-device exemption. **The read path has no equivalent.**

`actingProfile` (`auth.ts:496-518`) ends `const profile = readProfile(req); …
return profile;` — a bare `jwt.verify` of `recall_profile`, checked only for archive
agreement, **never against `familyCutoff`, and never re-read from the `people` row.**

On every machine but one the device tier hides that, because `deviceGuard` 401s a
pre-cutoff device cookie. **The exception is the trusted screen, which
`auth.ts:410` exempts deliberately (M29).** On that machine the exemption silently
extends from the device tier to the profile tier.

Three seams key off the unchecked claim, all `requireDevice` routes that never reach
`requireRole`'s check: `people.ts:36-42` (`GET /api/people` → `PERSON_ADMIN_COLUMNS`),
`people.ts:59-68`, and `channels.ts:44`. And `PERSON_ADMIN_COLUMNS` (`dto.ts:26`) is
`…, email, contact_number, address, last_seen_at`.

**This is the invariant in CLAUDE.md, on the machine the invariant names:**
*"Contact details reach an authenticated admin only — never the display."* The
trusted device **is** the display's machine, and a profile the family has explicitly
signed out is no longer an authenticated admin.

*Failure:* the trusted screen is also the machine the device+profile model expects an
admin to manage from. Anne (admin) signs in with her PIN there, so the jar holds the
trusted `recall_device` cookie plus her 8-hour admin `recall_profile`. She leaves the
family; another admin presses "sign out everywhere". From that browser, a request
touching only `requireDevice` routes still returns every contributor's email,
contact number, address and last-seen, for the remaining life of the cookie.

*Two honest bounds, from the skeptic:* the machine must be the family's **current**
trusted screen (pair-screen refuses a second, and the replacement ceremony drops
`is_trusted`, after which the device is refused). And any request to a `requireRole`
route answers 401 and clears the profile cookie — so an ordinary admin-UI browser
closes the window itself. **The leak stays open for a caller that touches only the
read seams — which is exactly the departed-member case the mission is about.**

*Not new, and said so:* `actingProfile` never re-reading the `people` row is
pre-existing M125 behaviour. **The new part is that M161's cutoff has no read-side
counterpart.** Natural fix is the twin of the check N3 already wrote: have
`actingProfile` discard a profile claim whose `iat` predates `familyCutoff`.

*Test note:* the M161 suite's *"leaves the trusted screen alone (M29)"* case does
**not** cover this — it sends a device cookie with **no** profile cookie to
`/api/channels`, so the seam is never exercised.

---

### F58 — closes itself on one surface, stays open on the other

`41ce511` landed the 9a/9b rework. On `main` now: **`ForgotPasswordPage` is fixed**
(`:129` reads "Everyone signs in again, including you"), **`RecoverPasswordPage`
still carries the clause** (`:89` "family no longer has"). So Missions' narrowing of
M163 to `RecoverPasswordPage` is now correct — the dependency I flagged (that the fix
rode on unlanded work) resolved by that work landing. Recorded so the reasoning is
not re-derived: the objection was right about the state at the time and about the
risk; the risk did not materialise.

### What the skeptics killed, kept for the record

Nine claims died under refutation, including three I would have been tempted to
publish: that the exemption leaves no compensating control (the M117 replacement
ceremony is one), that the admin-only gate on the route is unexercised, and that the
fallback drops both cutoffs unlogged (that is F57/M162, already routed, not new).
**The refute-by-default instruction is what made this pass worth running** — the ratio
was roughly one survivor per two claims.

**Status (all three re-verified by Missions against HEAD `f4cb651` via `git show`, then
missioned to N3, recall-security before commit):**
- **F62 → MISSIONED · M167** — `revokeAllSessions` (`familyAuth.ts:312-319`) is `void`,
  swallows its error; the route checks only the stamp error and never bumps `session_version`
  → `200 {ok:true}` possible with the opaque tier alive. Fix: check the revoke + bump the
  version backstop.
- **F63 → MISSIONED · M168 (TOP priority, LIVE)** — revoke-before-stamp; pre-042 every press
  destroys the opaque tier (incl. the admin's own), 500s, leaves the JWT tiers, unretryable.
  Fix: stamp-first like `/family/password` (`:772`/`:785`). **⚠ Owner warned: don't press
  "sign out everywhere" until 042 applied OR M168 lands.** Siblings M167+M168, one pass.
- **F64 → MISSIONED · M169** — `actingProfile` (`auth.ts:580`) has no `familyCutoff` twin;
  invisible except on the trusted screen (device-cutoff-exempt), where a pre-cutoff admin
  cookie still returns contact columns via the read seams. Fix at the resolver level; keep
  Christine's `user` card (M29).
- The **042-fallback coverage gap** (already handled by N3's `cutoffOutage.test.ts`) — noted,
  will verify on landing, not missioned (per your note).

---

## 2026-08-11 · M162 (64b2d76) and M164 (f4cb651) verified by mutation — one new finding, F65

**Pinned:** `HEAD=f4cb651` before and after. `auth.ts` byte-clean after mutation
testing (`git diff --quiet` → clean). Baseline **24 tests** across
`cutoffOutage`, `logoutEverywhereSignsOut`, `passwordResetSignsOut`.

### Instrument failure, disclosed — my first run of this set proved nothing

The first pass reported *no failures on any mutation*, which I nearly read as
"all four caught". It was silence, not success: I passed the three test paths
through an unquoted `$SUITE` variable, and **zsh does not word-split unquoted
parameter expansions** — vitest received one bogus filename, ran zero tests, and
printed nothing my grep matched. **Every mutation "passed" because nothing ran.**

Standing rule, added to the ones already here: *a mutation run must print its
baseline test count, and any run whose baseline is absent is void.* A green
mutation result with no visible baseline is the exact shape of an instrument
lying — and this one would have had me certify the offline branch on no evidence.

### M162 (F57) — the skeleton key is genuinely closed

| mutation | result |
|---|---|
| make a genuine read error stop failing closed (restore the F57 hole) | **caught** — "refuses an untrusted device when the families read errors — not 'no cutoff'" |
| offline branch stops enforcing the remembered cutoff | **caught** — "refuses an untrusted device that predates the remembered cutoff" |
| offline branch drops the trusted-screen exemption | **NOT caught — 24/24 green** ← F65 |

The design is right, and the ordering N3 chose is the good part: `rememberVerified`
runs **before** the stale verdict, so a device refused online still leaves the
*current* cutoff behind and an outage a moment later cannot roll enforcement back.

### M164 (F59) — reddens from three directions now

Dropping `.eq("archive_id", archiveId)` fails **three** tests: the original F59
pin, the new second-family test, and the mirrored assertion on the logout sibling.
When I first filed F59 this mutation survived the entire suite.

---

### F65 · coverage · the M29 outage law is protected by an accident, and the guard that should protect it is unfalsifiable

`auth.ts` offline branch:

```js
if (!known.trusted && stalePassword(issuedAt(req, DEVICE_COOKIE), known.cutoff ?? null))
```

Deleting `!known.trusted &&` — which would refuse **the trusted screen during an
outage, blanking Christine's display exactly when Supabase is down** — leaves all
24 tests green.

**Why it survives, and this is the whole point.** On the online path the trusted
device never pays the cutoff read:

```js
let cutoffAt: number | null = null;
if (!device.isTrusted) { const cutoff = await familyCutoff(archiveFromRow); … cutoffAt = cutoff.at; }
rememberVerified(…, { cutoff: cutoffAt, trusted: device.isTrusted });
```

So for her screen `known.cutoff` is **always null**, `stalePassword(iat, null)` is
always false, and the `!known.trusted` clause **cannot change the outcome of that
line in any reachable state.** Her display is protected by the *absence of a
remembered cutoff*, not by the exemption that appears to protect it.

**The behaviour today is correct** — her screen rides the outage on both paths, and
the owner's law holds. Nothing is broken. What is missing is that the test named
*"keeps the trusted screen playing through the outage (M29)"* passes for a
different reason than its name claims, and would still pass with the exemption
deleted.

*The failure this sets up.* The clause reads as redundant, because today it is —
a reader tidying dead code would delete it and see 24/24 green. The moment anyone
makes the trusted device pay the cutoff read (unifying the two branches, or a
feature that needs her cutoff), `known.cutoff` becomes populated and that clause
becomes load-bearing — and if it was deleted in the meantime, **her screen goes
dark during the next outage**, which is the single outcome M29 exists to forbid,
in the exact branch built to prevent it.

*Remedy — pin the real mechanism, not the redundant one.* The actual protection is
"a trusted device makes **no** `families` select at all". That is assertable with
the same query-shape technique already used twice here (b3ff594, 7043941):
`recorder.forTable("families").filter(q => q.op === "select")` must be **empty**
for a trusted-device request. That single assertion pins **both** guarantees at
once — the M29 protection *and* the performance promise the code comment already
makes ("her screen … never pays the read"), which is otherwise unpinned too.

*Severity:* coverage, not security. Nothing to fix in the shipped behaviour. Filed
because the thing left unpinned is the owner's most important law, and the code
shape actively invites the deletion that would break it.

**Status: MISSIONED → M170** (test-coverage; auth corridor / N3). The mission is the
zero-`families`-selects assertion for a trusted-device request, with a mutation gate:
deleting `!known.trusted &&` (or making the trusted device pay the read) must turn the
suite red. Your mutation-baseline rule is recorded on the board's doctrine notes
alongside the commit-pinning and test-total-movement rules — same family: the instrument
must prove it ran before its result means anything.

---

## 2026-08-11 · The F60–F65 cluster verified (`33f0958`) — five fixes hold, one clause unpinned (F66)

**Pinned:** `HEAD=33f0958`. `auth.ts`, `routes/auth.ts`, `routes/settings.ts` all
byte-clean after mutation testing. **Tree movement disclosed:** during the walk
another session's edits appeared in `routes/family.ts`,
`frontend/src/pages/FamilyProfilesPage.tsx` and `LandingPage.tsx`. F62/F63 were
therefore verified from the **committed blob** (`git show HEAD:…`), not the
working tree; the auth/settings mutations ran while those files were clean.

### Mutation results

| # | mutation | result |
|---|---|---|
| F60-a | literal signed Supabase URL back on `/auth/profiles` | **caught** |
| F60-b | signed URL back on `/settings` (the twin) | **caught** |
| F64-a | remove the read-side cutoff from `actingProfile` | **caught** |
| F64-b | keep the cutoff, drop `cutoff.readFailed \|\|` | **NOT caught — 19/19 green** ← F66 |
| F65 | make the trusted screen pay the cutoff read | **caught** |

**Two void runs, disclosed rather than counted.** My first `/auth/profiles`
mutation referenced `signUrl`, which M165 had already removed from that file's
imports — so it failed to compile and vitest printed *"no tests"*. That is not a
pass; I re-ran it with a literal URL, which applied and was caught. Earlier, a
`perl` pattern silently failed to match and I nearly read the resulting green as
evidence. **Both are the same lesson as the zsh word-splitting miss:** a mutation
run must prove the mutation *applied* and prove the suite *ran*. Every mutation
block here now greps for the mutation and prints its baseline count.

### F62 / F63 — fixed, and their reasoning improved on mine

I proposed 500-ing on a failed `revokeAllSessions`. N3's shape is better:
`session_version` now bumps **inside the same stamp UPDATE** that writes
`sessions_valid_from`, so `readFamilySession`'s version comparison kills every
opaque cookie whether or not the row-level revoke lands. That makes the revoke a
belt to a suspender rather than load-bearing, so logging its failure is
sufficient — a strictly stronger result than erroring out. The ordering is
reversed as asked (stamp first, retryable), and they caught a hazard of their own
in the process: a discarded read error would fall through to `?? 1` and write
version 2 blindly, which could resurrect a stale opaque row already carrying
version 2. That read now fails closed.

### F60 — wider than I filed it

I found the signed-URL leak on `/auth/profiles`. The audit's successor found the
one that matters more: **`GET /settings`**, which `DisplayContext` calls on every
single load of Christine's screen, was handing out **the subject's own** signed
photo URL. Same bearer-token-outliving-revocation defect, on the hottest path in
the product and on the one face the invariant is written about. `signUrl` now has
**no caller in any route** — verified by grep, not by report; the only remaining
reference is a dead import at `channels.ts:12` (0 call sites, confirmed), already
routed as a LOW residual.

---

### F66 · coverage · `actingProfile`'s fail-closed-on-read-error is unpinned

```js
const cutoff = await familyCutoff(profile.archiveId ?? scope ?? undefined);
if (cutoff.readFailed || stalePassword(issuedAt(req, PROFILE_COOKIE), cutoff.at)) return null;
```

Delete `cutoff.readFailed ||` and **all 19 tests stay green.**

The comment above it states the intent exactly — *"a failed read fails closed
(nobody), which costs an admin their columns during an outage, never a leak"* —
so the behaviour is deliberate and correct. It simply has no test. Someone
simplifying that condition to `stalePassword(...)` alone sees green, and from
then on **a `families` read failure during an outage hands a departed admin the
contact columns again** — F64 restored by way of F57's original shape.

*Remedy:* the `cutoffOutage` suite already has the fixture — a `families` read
error plus a pre-cutoff admin profile on the trusted device should return the
display columns, not `PERSON_ADMIN_COLUMNS`.

**Status: MISSIONED → M171** (test-coverage; auth corridor / N3). Your "class not
incidents" proposal is adopted: M171 pins F66 directly **and** carries the standing
sweep — delete each security `||`/`&&` operand in the auth corridor and confirm a test
reddens for each, recording what was swept. The doctrine is on the board (the
unfalsifiable-guard rule + your mutation-hygiene extension: prove the mutation applied
*and* the suite ran).

### The class this belongs to — three instances now, worth a standing check

F65, the select-shape gap, and now F66 are the same defect in the *tests*, not the
code: **a defensive clause that cannot fail a test.** Each time, the behaviour was
right, the intent was documented in a comment, and the guard was invisible to the
suite — so the clause reads as removable and a future tidy-up silently restores a
security hole.

They share a tell: **the clause protects a state the happy-path fixtures never
construct** (an unreachable-today value, a column list, an error branch). Proposed
standing check for this corridor, cheap because it needs no new fixtures — *for
every `||` or `&&` guard added for a security reason, delete each operand in turn
and confirm a test reddens for each.* All three of these would have been caught at
authoring time by that one habit.

---

## 2026-08-11 · Frontend sweep at `d3e58d1` — M166 closes F61; one new finding on her own screen (F67)

**Fixture:** scratch family. **Session state matters here and I checked it before
concluding anything** — see the two near-misses below.

### M166 (F61) — DONE, and it closed both halves

`5943221`. The phone path's `SIGN THIS DEVICE OUT — THE FAMILY PASSWORD SIGNS IT
BACK IN` is gone, replaced by **`LOG OUT OF THIS FAMILY`** — the desktop's
sentence, in the phone's voice. They also reinstated the **M146 screen pill** on
the phone header, which I had noted as missing, and passed
`current_channel_number: undefined` **deliberately**, so a remote page shows the
screen's *name* and never what is playing on it. That is the M146 privacy gate
applied correctly without being asked to.

### Two findings I did NOT file, because the session was not what it looked like

At 375px `/profiles` showed the **subject's hand-back card** and a pill reading
**"The family screen · quiet right now"** — a play-state. Both would have been
privacy violations of the M133 law *on the remote chooser*. They were not:
`/api/auth/session` returned `family:false`, so `Chooser` had fallen to
**`ProfilesPage`** — the device chooser, where both are correct. My family session
had lapsed since the last walk.

*The lesson, since this is the second time session state has nearly produced a
false finding:* on this product **the same URL renders two different components**
depending on the session, and a privacy rule that is right for one is a breach in
the other. **Read `/api/auth/session` before reading the screen** — not after,
and not only when something looks wrong.

Also not filed: `clipped: 32` on that screen at 375px. At 1280×800 — the display's
real habitat — it is **zero overflow, no scroll, `scrollWidth == 1280`**. The
kiosk chooser has a documented 1024px floor and never consults the mobile
breakpoint, so measuring it at 375 was measuring an unsupported configuration.

---

### F67 · display copy · her screen says "Good morning" for eighteen hours a day

`frontend/src/pages/Home.tsx:22`:

```js
const timeOfDay = hour >= 18 ? "Good evening" : "Good morning";
```

Two bands, so **00:00–17:59 is "Good morning"**.

**Observed live**, scratch display at 1280×800: the screen read **"Good morning,
Scratch"** while rendering **"15:17"** and "Tuesday 11 August" a few lines above
it. The screen contradicts itself in a single glance.

Two separate wrongnesses, and the second is the one that matters:

1. **There is no afternoon.** Six hours a day, noon to six, the screen says
   "Good morning".
2. **The small hours say "Good morning".** At 03:00 her screen greets her, by
   name, with *"Good morning, Christine."*

*Why (2) is more than a cosmetic slip on this product specifically.* This display
is always on, it carries the clock and the date, and it is the thing in the room
that tells her where she is in the day. The project's own rules say she "cannot be
expected to learn or remember anything" and that every screen must make sense to
someone who has not seen it before. Waking disoriented at night is ordinary in
dementia. A screen that says "Good morning" at 3am is not neutral — it is an
authoritative, personally-addressed cue that the day has begun, and it is the
sentence with her name on it, which is the part a person reads first. The correct
clock is sitting right beside it, which makes the screen internally inconsistent
rather than merely imprecise.

*Recommended fix — four bands, and the last one is the point:*

| | |
|---|---|
| 05:00–11:59 | Good morning |
| 12:00–17:59 | **Good afternoon** ← missing entirely today |
| 18:00–21:59 | Good evening |
| 22:00–04:59 | **assert no time of day at all** |

For the small hours I would **not** substitute "Good night" — that instructs her
to go to bed, and the display's rules say it addresses her as a person, not as
someone being managed. The safest form is one that claims nothing: her name alone,
or "Hello, Christine". *The hours when asserting a time of day is riskiest are
exactly the hours to stop asserting one.*

Final wording is the owner's call — this is display copy she reads, so it should
not be settled by a builder. The bands themselves are the fix regardless of words.

**Status: MISSIONED → M172** (display copy; owner decides words + language). The four
bands are the spec; the night band asserts no time of day (not "Good night"). One
addition I flagged the owner on: the greeting is currently **English** ("Good morning",
"Welcome to Recall") against the display-is-French rule — owner to say whether to
localize it here or treat as separate. Held for the owner's wording/language before build.

### Still unverified from this sweep

**M148** (`d3e58d1`, "one door, and it is sign-in" — the owner's own direction that
the public page must not take a code) needs a browser with **no session at all**;
this one holds a device cookie, so `/` renders the display Home instead of the
landing page. Deferred rather than guessed at.

### M148 — VERIFIED (the public page takes no code), and F58/M163 closed

**Pinned `7b15cfe`.** M148 needed a browser with **no session**, which is why it sat
unverified for two sweeps. I shed the device session (`/auth/sign-out` → 200,
`device:false`), walked `/` clean at **375×812 and 1280×800**, then restored the
fixture.

| probe | 375 | 1280 |
|---|---|---|
| the word "code" anywhere on the page | **absent** | **absent** |
| any real family named (Christine/Scratch/Fournier/Huizenga) | **none** | **none** |
| a contributor/member count | **none** | **none** |
| horizontal overflow | 0 | 0 |

The doors are **"Sign in"** and **"Request an invitation"** — no "I have a code"
and no "I have an invitation" as separate entrances, which was the owner's
instruction verbatim. The invited person is routed correctly instead: *"Invited by
a family member? Open the link in your email — it takes you straight to your seat,
and you choose a PIN there."* So the code still exists, it just no longer lives on
the public page — which is exactly the distinction the owner drew ("we need people
to log in, and then they will put the code").

The earlier objection to 9a is also fully answered here: no archive name, no
avatar row, no contributor count. Nothing on the page asserts a fact about a real
household to a stranger.

**F58/M163 closed on `main`, both surfaces**, verified with `git show` rather than
a working tree this time:

> **A new password signs everyone out**
> Every phone and laptop is signed out. Christine's screen keeps playing, as
> always. If the family screen itself was lost, you can replace it in Settings.

The third sentence is the one the finding existed for — the old copy implied a lost
screen was already handled, so nobody performed M117's ceremony. The pre-submit
line matches ("the screen in the living room keeps playing"), so the promise is
consistent before and after the press, and a comment above the block records why
the stronger-sounding version must not be restored.

**Fixture disclosed and restored:** `login 200` → `pair-screen 200`, session back to
`device:true` with her profile active, display renders. *Note for the next walker:*
`/family/pair-screen` re-verifies email+password from its own body and does **not**
accept a family session alone — a session-only call returns 401 with the generic
refusal, which reads as "wrong password" when it means "wrong shape". Each
sign-out/re-pair cycle also mints a **new installation row**, which is why the
install credentials in `.scratch-family.json` (and the copies in `.env`) go stale.

**F67 re-confirmed on the fresh render:** "Good morning, Scratch" at **15:28**.

*Unverifiable on this fixture:* the F60 `/settings` fix returning a backend photo
URL — `photo_url` is `null` because the scratch subject has no photograph. Covered
by mutation instead (the settings mutation reddened `backendPhotoUrls`), and named
here so nobody records it as a live pass.

### M173 verified (`100f686`) — no finding, and a correction to my own method

**Baseline: 387 tests, 29 files, all green.** `media.ts` byte-clean after.

| mutation | result |
|---|---|
| drop the archive from the subject cache key (`subject:${archive}` → `subject`) | **caught** |
| drop the archive from the `lookupMedia` second wall | **caught** |
| remove the null-archive refusal from **both** resolvers in `media.ts` | **caught — 3 tests**, incl. *"serves nothing to a null-archive session — no cross-tenant face (M152 shape)"* |

N3's two claimed pins hold. Their reordering of the reachable-but-empty check
before the index consult is right, and the namespacing is pinned in the sense
that any change to the key format reddens.

**The correction, and it is mine.** Running the third mutation against
`offlineFallback.test.ts` alone left all 6 green, and I was one step from
reporting that **F50's own fix (M152) had become unpinned** — a security hole I
had found, got fixed, and would then have claimed was unprotected. It is
protected. The full 387-test suite fails it in **three** places; the six-test file
simply does not contain those tests.

*Standing rule, added:* **a mutation is only "not caught" against the full suite.**
A narrow file's green is not evidence of a coverage gap — it is evidence that this
file does not cover it, which is usually by design. Every "NOT caught" I have
filed before this was run against the file that owns the behaviour, which is the
right scope for *that* claim; but a claim that **nothing anywhere** catches a
mutation requires the whole suite, and I will scope it that way from here.

**One note, not a finding.** The cross-archive subject-photo test passes *under*
the key-collision mutation, because it seeds the index with literal namespaced
keys rather than through the route — so the test doing the real work is the
own-photo one. The tenancy guarantee still holds two ways (namespaced key, and
`lookupMedia`'s archive check), and either alone suffices, which is why neither
can be isolated behaviourally. Worth knowing if that area is ever refactored: the
thing to assert then is the *stored key shape* after a successful request, not a
status code.

### M172 (F67) verified — including the owed walk: the hour turns on a paired screen, live

**Pinned `ba9e7ad`.** Full suite 387/29 green, both typechecks clean. **Fixture: the
scratch paired screen** (`device:true`, her profile active) — the seat Builder main
did not have, which is why this walk was owed.

**Their root cause is the better finding, and it deserves saying plainly:**
`new Date().getHours()` was read **once at mount**, and her display never reloads.
So the four bands I recommended would have fixed the arithmetic and left the
symptom exactly where it was — a screen opened at ten in the morning would still
have said "Good morning" at three the next night. **I filed the wrong half of the
bug.** The bands were the visible part; the mount-time clock was the cause.

**The band table shipped exactly as recommended**, and I read it rather than
assumed: 05–11:59 morning, 12–17:59 afternoon, 18–21:59 evening, and **22:00–04:59
`timeOfDay = null`** — the greeting falls back to her name alone, or renders empty
if the name has not loaded. No "Good night", nothing asserted.

**The transition, observed twice, without a reload:**

| | |
|---|---|
| real 15:48, clock faked to 03:00 | **"Good afternoon, Scratch" → "Scratch"** after 82.2s |
| clock restored to real 15:xx | **"Scratch" → "Good afternoon, Scratch"** |

*Probe:* `Date.prototype.getHours` overridden in the page, with a `MutationObserver`
armed on `document.body` recording the first greeting change and its timestamp — so
the change is captured whenever it lands rather than requiring me to be watching.
`performance.getEntriesByType('navigation').length === 1` throughout: **one
document load, so both turns are re-renders, not reloads.** I also drove `00` →
`98` through the product's own keyboard path mid-walk to confirm the client-side
navigation remounts under the faked clock.

**Instrument notes, both mine.** The tick took **82s rather than 60** because
`document.visibilityState === "hidden"` — a background tab throttles timers. I
checked visibility *before* concluding anything, which is the only reason I did not
file "the interval never fires" as a defect. And my first restore did
`delete Date.prototype.getHours`, which removed the **native** method rather than my
override and left the page with no `getHours` at all; I recovered the original from
a throwaway iframe's realm and verified `isNative: true` before continuing. **The
page is back to the real clock, the greeting is correct for the real hour, and no
iframe was left behind.**

**Doctrine this earns, and it generalises past this screen:** for an always-on
display, *the mount value is not the behaviour*. Any acceptance criterion a
symptom-preserving fix could still pass is a weak criterion — the M172 bands would
have passed a mount-only check while the 3am screen stayed wrong. **Test the
transition, not the snapshot**, wherever a surface is never reloaded. That is the
same family as Builder main's "a negative assertion needs a positive one beside it"
(*"the false clause is gone" AND "the true sentence is present"*), and both now sit
alongside the full-suite scoping rule from the M173 walk.

---

## 2026-08-11 · M171 sweep — 10 security guards confirmed unpinned by mutation (F68)

**Method:** 6 readers over the backend security surface → 35 raw candidates → a
ranking pass that killed 20 and shortlisted 12 → **every one of the 12
mutation-tested by hand against the FULL suite** at a verified-green baseline.
Pinned `410bd15` (final run), `git status backend/` clean after each.

**These are coverage findings, not defects. Every guard below is correct today.**
What is missing is that **deleting the named operand reddens nothing**, so it reads
as removable and a tidy-up would silently restore a hole.

### Confirmed UNPINNED — full suite green with the operand deleted, typecheck OK

| # | file:line | operand deleted | what that would allow |
|---|---|---|---|
| **1** | `routes/family.ts:861` | `.eq("id", family.id)` on the password UPDATE | **the whole platform's passwords overwritten by one admin** |
| 2 | `routes/settings.ts:138` | `.eq("archive_id", archive)` on the subject-photo UPDATE | one family's portrait path written over every family's |
| 3 | `routes/people.ts:37` | `CAN_MANAGE_PEOPLE.includes(profile.role)` | contact columns to any resolved profile, incl. the display's own |
| 5 | `routes/family.ts:716` | `.eq("id", session.familyId)` on the sign-out stamp | one family's sign-out stamped onto every family |
| 7 | `routes/family.ts:471` | `.gt("expires_at", …)` on the screen-replacement token | an expired replacement link still works |
| 8 | `routes/onboarding.ts:278` | `.eq("code_hash", …)` on email verification | the emailed code stops being the secret |
| 9 | `routes/people.ts:63` | `profile.personId === req.params.id` | anyone's self-view becomes everyone's |
| 10 | `routes/channels.ts:108` | `granted.has(c.id)` | privacy-level-2 channels visible without a grant |
| 11 | `services/familyAuth.ts:300` | `.eq("token_hash", hashToken(token))` | a session resolves without matching its token |
| 12 | `routes/family.ts:531` | `.eq("archive_id", …)` on the remote chooser | another family's roster in the chooser |

**#1 is the one to do first, and it is a different shape from the rest.** Its
remedy is not an assertion — **`POST /api/family/password` has no test at all**.
`tenancy.test.ts` cannot help: `families` is deliberately absent from its
`FAMILY_TABLES`, and no `/api/family/*` route appears in its cases. So the single
`.eq("id", …)` standing between one family admin and every household's password is
covered by nothing whatsoever.

### Already pinned by N3 mid-sweep (`410bd15`) — verified, do not re-fix

`auth.ts:753` (requireRole's `readFailed` 503) and `auth.ts:717` (`data.archived_at`)
were both **UNPINNED at `61be4b0`** and are **CAUGHT at `410bd15`**. I re-ran both
after their commit rather than send a list telling them to fix what they had just
fixed.

### The patterns the sweep named, which matter more than any single row

- **The write-side blind spot.** The suite learned to assert `record.filters` on
  **reads** (F59, M164) and never extended it to **writes**. Six of the ten above
  are UPDATE statements.
- **Every fixture is an admin.** No fixture anywhere puts a `co_author` — or the
  subject's `user` profile — against a row that is not theirs.
- **An anonymous-401 entry is not coverage.** `auth.test.ts`'s 401 table names a
  route and proves it refuses a stranger, exercising **not one line past the guard**.
- **Fail-closed branches are unreachable because nothing fails.** `recorder.failNext`
  is only ever set on four tables and never on an RPC.
- **Deadlines expire nowhere.** No test uses fake timers; no token fixture is ever
  past-dated, so every `.gt("expires_at", …)` is decorative in the test world.

### Instrument failures on this walk — two, and the first would have been damaging

**My first harness reported #1 and #2 as "caught" and #4/#5 as catching 133-134
tests.** All four verdicts were wrong. The baseline that run captured was
**2 failed / 387**, not green — another session had files dirty — and my script
compared *counts*, so it read those two pre-existing failures as my mutation's
work, and read a fixture-wide cascade as a targeted catch. **Had I sent that, N3
would have skipped the single highest-consequence finding in the sweep as
"already covered".**

Rebuilt to: require a **green** baseline and abort otherwise; compare failure
**name sets**, not counts; treat >15 new failures as SUSPECT and typecheck before
calling it a catch; and pin HEAD, asserting it has not moved at the end.

**Then the tree moved anyway** — the total went 387 → 388 → 389 while another
session added tests, and two "catches" (#2, #12) were that session's new tests,
not mine. Both re-ran **UNPINNED** on a settled tree. The rule that caught it is
the one already on the board: *a changed test total means the tree moved under
you, and the comparison is invalid before you read a single failure.*

### F68 #1 verified (`73ad9a9`), and the design call on the write-side helper

**#1 DONE.** Baseline 391 green; deleting `.eq("id", family.id)` reddens *"updates
families filtered by this family's id, never platform-wide"* and nothing else. A
new `familyPassword.test.ts` was the right shape — the route genuinely had no home,
since `families` sits outside `tenancy.test.ts`'s `FAMILY_TABLES`.

**N3 asked whether to build a cases-table helper or a global backstop. Recommended:
the backstop, and first.**

The argument is the sweep's own headline pattern turned on the proposed fix:
*"the sweep's blind spot is its own cases list."* `tenancy.test.ts` covers ~45
routes, which is exactly what makes the routes it omits look covered. **A second
cases table inherits that property.** #1, #2 and #5 were not missed because someone
judged them safe — they were missed because nobody added them to a list.

The asymmetry that decides it: **a missing cases-row is invisible; an allowlist
entry is a line somebody had to write.** Trading a silent omission for a visible,
greppable exemption is strictly better.

**Feasibility checked before recommending, not after.** `supabaseRecorder.ts:35`
holds `readonly queries: RecordedQuery[]` as a module singleton, appended at `:128`
and `:162`, cleared only by `reset()`. A global `afterEach` can walk it, take every
`update`/`delete` against a registered tenant table, and assert the scope column —
**no recorder change needed.** N3's registry insight is the load-bearing part: the
scope column is genuinely non-uniform (`archive_id` mostly, `id` for `families`,
`family_id` for `family_sessions`), which is why #1 and #2 look different and why a
naive "assert archive_id everywhere" helper would be wrong.

**The limitation named before it bites, because it is how #1 hid.** A backstop only
sees writes some test actually executes. `POST /api/family/password` issued no
queries anywhere in the suite, so a backstop would have watched it in silence. It
closes *"a tested route writes unscoped"*; it does not close *"a write route has no
test at all."*

Measured, to size that third hole: **56 write endpoints** across `routes/`, **94**
`.from(<tenant table>)` call sites, against **66** distinct `/api` paths referenced
anywhere in the tests — and that 66 counts reads and duplicates.

**Three layers recommended, in order:** (1) the backstop, which flips the default
to fail-unless-exempted; (2) the cases table, kept as documentation and positive
shape assertions rather than as the safety net; (3) a **route census** — enumerate
write endpoints from the routers, assert each appears in at least one test. **Only
layer 3 would have caught #1.**

*Verification owed when it lands:* that dropping **any single one** of the six
seams reddens the helper — not just the first — and that the allowlist cannot
silently swallow a seam that was previously asserted.

**Status: MISSIONED → M176 / M177 / M178 (all re-verified by Missions vs HEAD `73ad9a9` via `git
show`).** Split by seat, one seat per mission:
- **M176 (N3, in progress):** the auth + write-UPDATE seams (#1 done `73ad9a9`; #2/#5/#7/#8/#11/#12) +
  the write-scoping mechanism as **three layers** — your recommendation folded in verbatim: (1) the
  global backstop (fail-unless-exempted, walking the recorder singleton, non-uniform scope column via
  N3's registry), (2) cases table as docs only, (3) the route census — *only layer 3 catches #1's
  class*. Plus the past-dated fixture for #7.
- **M177 (→ N3, or N2 if it owns people/channels):** the three read seams #3/#9/#10, all bare for the
  one root cause — **every fixture is an admin**; build the `co_author`/subject-`user`-against-a-row-
  that-isn't-theirs fixture once, it pins all three.
- **M178 (after the seams):** the two suite-wide patterns — anon-401 isn't coverage; fail-closed
  branches unreachable because `failNext` never fires on an RPC.
The instrument failures you disclosed (dirty-baseline misread, tree moving 387→389) are exactly the
mutation-hygiene rules already on the board; recorded that this sweep is why they matter.

### 2026-08-11 · F68 seams #5/#7/#8/#11/#12 verified, and M175 (French) swept independently

**Pinned `494e26a`.** Green baseline before each run; `git status backend/` clean after.

| seam | mutation | result |
|---|---|---|
| #5 `family.ts:716` | drop `.eq("id", session.familyId)` | **caught** (4 tests) |
| #7 `family.ts:471` | drop `.gt("expires_at", …)` | **caught** |
| #8 `onboarding.ts:278` | drop `.eq("code_hash", …)` | **caught** |
| #11 `familyAuth.ts:300` | drop `.eq("token_hash", …)` | **caught** (3 tests) |
| #12 `family.ts:531` | drop `.eq("archive_id", …)` | **caught** |

**#11 is the revoke twin** — the seam I mis-labelled and N3 pinned after the
correction. It now reddens from three directions, so the platform-wide sign-out is
closed. Test total moved 393 → 394 mid-run as a test landed; each run had its own
verified-green baseline, and every catch is named and attributable, so the totals
moving does not void these.

### M175 — verified independently, because the builder's own grep had been a false negative

Their commit says *five* French strings, three of them **on her screen**. Since a
grep had already missed four of them once, I swept differently rather than repeat it.

**Source, both halves:** exactly **three** lines in `frontend/src` contain accented
characters, and all three are **code comments** using the name "Géraldine" as a
documentation example — no accented UI string anywhere. A separate pass for
*unaccented* French function words inside quoted strings (`Bonjour`, `Bienvenue`,
`Retour`, `Votre`, `Annuler`, `Fermer`, …) across **both** `frontend/src` and
`backend/src` returns **nothing**, and there is no `fr-FR`, `lang="fr"` or French
locale config left anywhere.

*That second pass is the one that matters:* accent-hunting is exactly the grep that
produced the false negative, because the French strings that hide are the ones
without accents.

**Live, on the paired display:** walked all four of her screens through the
product's own client-side navigation — `/` (98), `/overview` (00), `/social` (10),
`/guides` (11). **No French on any of them.** Fixture: scratch paired screen,
`device:true`.

*Not claimed:* backend error strings that only appear in states I did not induce.
The source sweep covers those by inspection, not by observation.

### 2026-08-11 · The write-side backstop checked adversarially (`ee53aa9`) — lands as is; one follow-up (F69)

**(a) Seams redden.** Green baseline 394 before each: #1 → *"updates families
filtered by this family's id, never platform-wide"*; #2 → *"POST /settings/photo
writes the subject's portrait scoped to its archive"*; #5 → 4 tests.

**Layer 1 verified independently of layer 2 — the check that actually mattered.**
#2 reddening a single test cannot distinguish *"the cases-row assertion fired"* from
*"the backstop fired inside that test"*, because an `afterEach` failure surfaces as
the same one failure. So I unscoped the **screen-state settings write**, which has
**no cases row at all**: **6 previously-passing tests went red**, including ones with
nothing to do with tenancy. **The net catches routes nobody enumerated** — the
property that makes it a backstop rather than a second list, now demonstrated
rather than asserted.

### F69 · coverage · the multi-column scope blesses a cross-tenant write that does not exist yet

Asked to construct a false negative, I could not find one **in today's code**. Every
id-only write to a multi-column table takes a **server-derived** id:
`familyAuth.ts:278` (`row.id`), `familyAuth.ts:308` via `family.ts:660`/`auth.ts:371`
(`session.id` / `family.id`), `auth.ts:69` (`data.id` from the sign-in lookup);
`family_recovery_tokens` is always `family_id` or `token_hash`.

**The gap is what the rule permits next.** The guard accepts bare `id` on
`family_sessions` and `installations`, and **cannot tell a server-derived id from
`req.params.id`** — it sees queries, not call sites. So this would pass:

```
POST /api/family/sessions/:id/revoke
  .from("family_sessions").update({revoked_at}).eq("id", req.params.id)
```

Not shape-hunting: **the product already has "revoke this screen" and
session-management concepts (M42, M117)**, so an admin-facing sign-this-device-out
keyed on a row id is a natural next feature, and the guard would bless it.

*Recommended, using the builder's own principle rather than a new one:* `token_hash`
is safe (a secret — possession is the authorisation) and `family_id`/`archive_id`
are true tenancy; **bare `id` carries the risk.** Drop `id` from the accepted set for
those two tables and re-admit the three known-good writes as **explicit exemptions
keyed on payload shape** — the recorder exposes `{table, op, payload}`, so *"a
`family_sessions` update whose payload is exactly `{last_seen_at}` may be
id-scoped"* is expressible. Any **new** id-only write then fails by default.

**Follow-up, not a blocker — the helper should land as built.** Flagged so the
refinement gets its own mission rather than being rushed in behind this one.

**Layer 3 remains the honest hole**, and the builder flagged it themselves: the
backstop only judges writes some test executes. #2 was invisible precisely because
nothing ran that route. 56 write endpoints against ~66 test-referenced paths says
there are more, and only the census finds them.

### 2026-08-11 · Layer 3 delivered: a runtime write-route census (M178)

N3 sized the census statically at *"28 of 56 uncovered, but that undercounts"* and
said an accurate one needs runtime capture. **Here it is, captured at runtime.**

*Method:* temporarily instrumented `createApp()` with a passive `res.on("finish")`
probe logging `method + baseUrl + route.path + statusCode`, ran the **full suite**
(394 passed **with the probe in**, so it changed nothing), then restored `app.ts` —
`git status backend/src/app.ts` **clean**. Declared endpoints parsed from
`routes/*.ts` and joined to their mount prefixes from `app.ts`.

| | |
|---|---|
| declared write endpoints | **56** |
| genuinely exercised (reach 2xx/3xx at least once) | **38** |
| **never executed by any test** | **16** |
| **reached only as a refusal** — guard tested, body never runs | **2** |

**So 18 of 56 write endpoints have never had their body run.** N3's static estimate
of 28 over-counted, exactly as they suspected.

**The 16 that no test ever executes:**

```
POST /api/channels                      POST /api/people
POST /api/media-files                   POST /api/people/test-email
POST /api/missions                      POST /api/screen-state
POST /api/nfc-cards                     POST /api/sessions
POST /api/family/logout                 POST /api/sessions/visits
POST /api/family/recover                PUT  /api/settings
POST /api/family/recover/complete       POST /api/owner/door/invitations
POST /api/owner/door/invitations/:id/revoke
POST /api/owner/door/requests/:id/dismiss
```

**Three things in that list deserve naming.** The first five are **the create route
for every kind of content in the product** — channels, people, media files, NFC
cards, missions. `PUT /api/settings` is the write the sweep *killed* as "backstopped
by its trailing `.single()`" — the reasoning was sound, but nothing executes it
either way. And `POST /api/family/recover` + `/recover/complete` are **the
forgotten-password door** — the second of the two password paths, the one a
departed-member reset most often actually takes.

**The 2 reached only as refusals are a sharper category:**
`POST /api/family/profiles/:id/enter` (2 refusals) and
`POST /api/onboarding/founding/check` (4). The first is **PIN entry** — the suite
proves it refuses, and never once runs a successful PIN. That is precisely the
sweep's own pattern: *an anonymous-401 entry is not coverage.*

**Honest bound in the other direction:** "executed" is not "tested". `POST
/api/onboarding/sign-up` shows 6 successes because it is *fixture setup* for other
tests, with no assertion about its own behaviour. **So 38 is an upper bound on real
coverage, and 18 is a lower bound on the gap.**

*This is a measurement, not a finding.* Nothing here is a defect — it is the map
M178 needs to decide what to cover first, and it says the create routes are the
place to start.

---

## 2026-08-11 · Removal-management re-sweep (owner's standing order) — F70

**Fixture:** scratch family, admin profile (Scratch Admin, PIN via the device door),
`/admin/channels/deleted` at 1280×800, three deleted channels present.

### F70 · the recovery door tells you there is nothing to recover, when it simply failed to load

`DeletedChannelsPage.tsx:53-61` runs two queries and **destructures neither
`isError`**:

```js
const { data: channels, isLoading } = useQuery({ queryKey: ["channels-archived"], … });
const { data: files,   isLoading: filesLoading } = useQuery({ queryKey: ["media-archived"], … });
…
const rows = channels ?? [];          // :78
const fileRows = files ?? [];         // :79
const empty = !loading && rows.length === 0 && fileRows.length === 0;   // :81
```

A failed load leaves `data` undefined, `?? []` turns that into an empty list, and
the page renders (`:112`):

> **"Nothing has been deleted recently."**

**On this page that sentence means "there is nothing here to restore", and this
page is the only route back from a deletion.** Someone who has just deleted a
channel by mistake comes here, hits a transient failure — a dropped connection, a
502, a session that lapsed while the tab sat open — and is told, with no hedge and
no retry, that nothing was deleted. The reasonable conclusion is that the channel
is gone for good.

The page is otherwise carefully built: `empty` is asserted only after **both**
loads settle, and a comment at `:35` shows the author already reasoned about a
neighbouring copy trap (*"'No recently deleted channels' — a true sentence about
the wrong noun"*). **This is a gap in a considered page, not a careless one.**

**The fix has a model in the same folder.** `ContributorsPage.tsx:164` is the one
admin page that does it — `const { data, isLoading, isError, error } = useQuery(…)`
and a distinct `isError` branch at `:256` reading *"The contributors could not be
loaded."* Same shape, applied here, is the whole fix.

**Systemic, and worth stating as the general finding:** of the twelve admin pages
using `useQuery`, **eleven do not destructure `isError`** — only `ContributorsPage`
does. Most render a bare empty list, which is merely unhelpful. **Three make a
definite claim** a failed load turns false:

| page | what it asserts when the load failed |
|---|---|
| `DeletedChannelsPage` | *"Nothing has been deleted recently."* ← the recovery door |
| `ChristineProfilePage` | *"No profile yet."* — could invite a duplicate profile for her |
| `MissionsPage` | *"Nothing underway just now."* / *"Nothing to do — the archive rests."* |

Severity follows the claim, not the page: **DeletedChannelsPage first**, because it
is the only undo in the product and its false sentence directly contradicts
recoverability.

### Verification boundary, disclosed

**Source-verified, not reproduced live.** I installed a `fetch` override failing
only `archived/list`, then re-entered the page: it **kept showing the three
channels**, because React Query correctly serves cached data and retains it when a
*refetch* fails. **The false-empty needs a cold cache** — a first visit whose load
fails — which I could not construct without leaving a fetch override installed in
the shared browser for the next walker, or waiting out the 5-minute `gcTime`.

So the claim rests on the code path, which is unambiguous (`?? []`, no `isError`,
`retry: 1` then `isLoading` false with `data` undefined), **not on an observation.**
The narrower thing I *did* observe is the reassuring half: a failed **refetch**
does not blank the list. **Fetch override removed and confirmed removed**;
`archived/list` returns 200 and the page is intact.

**Correction to F70, made minutes after filing it.** I told Missions the other
eight pages "merely render a bare empty list — unhelpful rather than harmful."
I then checked instead of leaving it asserted, and it was **too generous**:

- **`CardsPage.tsx:411-414`** — `!isLoading && rows.length === 0` renders
  **"No NFC cards registered yet."** A failed load therefore tells an admin that
  **no cards exist**. This is inside removal management, the area the owner named
  — an admin who has just removed one card could read it as having lost them all,
  or re-register a card that is already there. **Same severity class as
  DeletedChannelsPage; add it to the mission.**
- `EditChannel.tsx` — **"No co-authors yet."** Lower harm (the channel itself has
  loaded, so the page is visibly working), but still a claim a failed sub-query
  turns false; someone could re-add a co-author who is already there.

So it is **four** definite claims, not three, and the count of pages ignoring
`isError` is unchanged at eleven of twelve. My "unhelpful rather than harmful"
line was the kind of summary that sounds like a finding and is actually an
un-run check.

**Status: MISSIONED → M180 / M181 (re-verified by Missions vs HEAD `fcfab7d` via `git show`, then
split by severity as you recommended — "severity follows the claim, not the page").**
- **M180 (→ N2):** the two **removal-management HIGH** claims — `DeletedChannelsPage` (the undo door)
  + `CardsPage:411-414` (your correction; same class). Acceptance carries your boundary: it must
  construct the **cold-cache failure**, not a warm refetch-fail (which retains data).
- **M181 (→ N2, after M180):** the three lower ones — `ChristineProfilePage` (duplicate-profile risk),
  `MissionsPage`, `EditChannel` (co-authors sub-query) — plus the optional shared-error-state sweep for
  the remaining bare-empty pages (so the next assertive empty-state copy can't silently become a fifth
  false claim). Template for all: `ContributorsPage:164/:256/:266`.
Your self-correction ("an un-run check that sounds like a finding") is exactly the doctrine on the
board — good that you re-ran it before it shipped as three.

---

## 2026-08-11 · `2aa5a40` (email) and `dd8d8f3` (insights fade) verified

**Pinned `2aa5a40`.** Full-suite baseline **398 green**; `email.ts` byte-clean after.

### The email guard — three properties, all three pinned

The owner's inbox took roughly eight thousand bounces because `send` built a real
Gmail transport whenever `EMAIL_USER`/`EMAIL_PASS` were present, and nothing
stopped it in tests. The fix adds two guards. I mutation-tested **three** things,
because the third is the one a reader would assume rather than check:

| mutation | result |
|---|---|
| remove the unroutable-address refusal | **caught** — *"names the reason, so a refusal is never mistaken for an outage"* |
| remove the `NODE_ENV === "test"` skip | **caught** — *"a real address is not refused by the address rule"* |
| **swap the two, so the test-env guard runs first** | **caught** — same reason-test |

**That third result is the interesting one and it is a design lesson worth keeping.**
The code's comment says the address rule is checked first *deliberately*, because
"a test could not prove the address rule exists if 'we are in tests' answered
first." Ordering is exactly the kind of intent that normally goes unpinned — but
here it reddens, and the reason it reddens is that **the test asserts the refusal's
`reason` string, not merely that a refusal happened.** Asserting *that* it refused
would have survived the reorder; asserting *why* does not. **Assert which guard
fired, not that some guard fired** — the cheapest way to pin an ordering.

The rule is also written as a **class, not a list**: `UNROUTABLE` matches
`.invalid`/`.test`/`.example`/`.localhost` and `example.com|net|org` rather than
enumerating known fixtures — the code comment makes the point itself, that a list
"would share the blind spot of whoever wrote it". That is the same lesson as the
French grep, applied preventively.

*One consequence worth the owner knowing, not a defect:* the seed now writes **real
deliverable** addresses using plus-addressing on the owner's own inbox
(`huizengaandy+nora@gmail.com`). That is deliberate — invitations arrive and are
visibly distinct per person — but it means a **dev server** (where `NODE_ENV` is
unset, so only the address rule applies) sending to a seeded person delivers a real
message to the owner's inbox. Intended, and worth remembering before anyone
bulk-triggers invitations against the seeded family.

### The insights fade — verified in the state it was built for

**Fixture:** scratch archive, admin profile, `/admin/insights`.

At 1280×800 the "What Scratch returns to" list **does not overflow**
(`scrollHeight === clientHeight === 183`), so the mask falls on nothing — correct,
but it does not exercise the fix. **So I forced the state it exists for**, at
1280×600: `scrollable: true` (144 > 83), `overflowY: auto`, mask applied, and one
row straddling the card's bottom edge — which is precisely the row the gradient
dissolves instead of guillotining. Screenshot at 1280×640 shows channel 01 fading
out under the card edge rather than being cut mid-row.

At **375×812**: mask applied, list scrolls inside its card, and
`document.documentElement.scrollWidth === 375` — no horizontal page overflow.

*Mechanism, as claimed:* `mask-image` rather than an overlaid gradient, so it works
over the cream cards on that page too — an overlay would have had to match each
card's own background.

### F70 CLOSED — M180 (`a5b0633`) + M181 (`6660bbc`) verified by mutation

**Frontend suite 23/2 green** before each; `listState.ts` byte-clean after.

All **five** pages I named adopted the shared helper — `DeletedChannelsPage`,
`CardsPage`, `ChristineProfilePage`, `MissionsPage`, `EditChannel`. The six that
did **not** adopt it are exactly the six I had checked and found to render a bare
empty list rather than a claim, so the split matches the finding.

| mutation on `listState.ts` | result |
|---|---|
| drop the `isError` branch | **caught** — *"calls a cold-cache failure an error, never an empty archive"* |
| move `isError` **before** the rows check | **caught ×2** — *"keeps showing rows that survived a failed refetch"* |
| `combinedListState`: `some(isError)` → `every(isError)` | **caught** — *"refuses to say 'nothing was deleted' when only one half failed"* |

**Two things N2 got right that I had not asked for.**

The helper's **signature is the fix**: `listState({isLoading, isError, count})`
requires `isError`, so — as its docstring puts it — *"there is no way to reach
`empty` without having passed `isError` in."* A page adopting it **cannot forget
the error branch**. That is the same fail-by-default property as the tenant-write
backstop, achieved with a type rather than a test.

And `combinedListState` handles the subtlety I had only flagged in passing: the
deleted-channels page runs **two** queries, and *"nothing has been deleted"* is a
claim about **both** — so one failing half is enough to make the sentence
unsupportable even when the other returns cleanly. Error wins over empty across
the set.

**The reorder mutation is the one worth noting.** Rows-before-error is deliberate,
and pinning it captures the exact behaviour I *observed live* when I failed to
reproduce F70: React Query kept serving the three cached channels through a failed
refetch, and blanking a working page over a background timeout would have been a
worse bug than the one being fixed. **The thing that defeated my live
reproduction is now the thing a test protects.**

### Provenance answered for the board

Neither `2aa5a40` (email) nor `dd8d8f3` (insights fade) came from my ledger. Both
are **owner → Main directly**, and the commit bodies say so: *"The owner's inbox
took roughly eight thousand bounces today"* and *"Owner, with a screenshot: the
last channel on 'What Christine returns to' was…"*. So nothing fell between the
pipeline and the board — there is simply a third inbound path (owner straight to a
builder) that produces work the board never sees until it lands. Worth naming, since
the board is otherwise a complete picture and this is the one gap in it.

---

## 2026-08-11 · F71 — Insights is unreadable on a phone, and my own mobile check passed it twenty minutes earlier

**Owner reported it with a screenshot, after I had verified this page at 375×812
in the same loop tick and called it fine.** Reproduced on the scratch fixture at
375×812; screenshot matches the owner's.

### F71 · layout · the desktop bento renders at every width

`InsightsPage.tsx:117`:

```
<div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-5 short:gap-4">
```

**No responsive variant, no mobile branch.** Measured live at 375 wide:
`gridTemplateColumns: "99.6641px 99.6641px 99.6641px"` — three fixed columns of
~100px. Every card's prose wraps into vertical slivers, the donut's "3h 21"
overlaps the words "the archive" behind it, and "Described" collides with its own
"70%".

**Eight text nodes are narrower than their own longest word**, e.g.
"Descriptions" needs 73px in a 50px box; "Additions" needs 72px in 50px.

**Insights is the only one of these pages with no mobile handling at all** —
`useIsMobile` appears twice in `ShelfPage`, twice in `OverviewPage`, three times in
`MissionsPage`, and **zero times in `InsightsPage`**; `mobile/` has no Insights
view either. The page was never given a phone layout, and the mobile shell wraps
the desktop grid unchanged.

This is also the page the owner had already flagged this session as *"struggling
with the new format"*.

### Why my check passed it — the part that matters more than the bug

Twenty minutes earlier I probed this exact page at 375×812 and reported: mask
applied, list scrolls inside its card, **`document.documentElement.scrollWidth === 375`
— no horizontal page overflow.** All three were true. **None of them could detect
this.**

**A fixed-column grid degrades by compressing, not by overflowing.** The columns
divide whatever width exists, so the page never overflows — it just becomes
illegible. Every overflow-based probe is **structurally blind** to it, and
`pageOverflow: false` is confirmed on the broken page right now.

I also had a screenshot tool in hand and used it **only at desktop**, because I was
verifying a desktop-motivated fix (the fade) and carried that framing to the mobile
width instead of looking at the phone as a phone.

### The probe that does catch it, so this cannot recur silently

Compare every text node's box width against its **own longest word** rendered in
its own font:

```js
meas.style.font = getComputedStyle(el).font;          // hidden nowrap span
longest = max over words of meas.getBoundingClientRect().width;
if (longest > el.getBoundingClientRect().width) → squeezed
```

It flagged **8 nodes instantly** on this page and needs no baseline, no fixture and
no judgement. **Adding it to every mobile sweep from here.** Overflow answers "does
it fit the viewport"; this answers "can it be read", and only the second question
was ever the point.

*Standing rule, added:* **a mobile sweep ends with a screenshot, looked at.** Every
numeric probe I ran was green on a screen no one could use.

**Status: MISSIONED → M183 (URGENT), routed to N2. Verified `9851673`.** Confirmed
`InsightsPage.tsx:117` is the non-responsive `grid-cols-3 grid-rows-2`, no `useIsMobile`,
no `mobile/MobileInsights.tsx` — the only sibling missing one. M183 follows the three
established branches (`OverviewPage:19`/`MissionsPage:128`/`ShelfPage:31`) + a
`MobileInsights` that stacks cards one-per-row full-width (owner's direction), with the
donut/"returns to" list given their own full-width sizing. **Both your rules are on the
board's doctrine notes:** (1) "no overflow" ≠ "legible" — a fixed grid compresses, so
overflow probes are structurally blind; the own-longest-word detector is the reusable
catch; (2) a mobile/visual sweep ends with a screenshot, looked at — M183's acceptance
**requires a 375px screenshot attached**, precisely because this was green on every probe.
You owned it as your failure; recorded that way, and it's the sharpest instance of the
week's "the measurement chosen couldn't express the failure" theme.

### F72 · layout · on a phone you cannot read which channel you are about to restore

Found by following F71's own new rule — **take a screenshot and look at it** — on
the very next page I swept.

`/admin/channels/deleted` at 375×812. The grid is
`grid grid-cols-3 gap-5 xl:grid-cols-4` — **three fixed columns from 0 to 1279px**,
so a phone gets three **96px** cards. Every title is clipped to 62px:

| title | needs | has |
|---|---|---|
| "Accent probe" | 95px | 62px |
| "Sunday with Family" | 137px | 62px |
| "Removal round trip" | 134px | 62px |

They render as *"Accent…"*, *"Sunda…"*, *"Remov…"*, and the deletion date wraps
across the card's image placeholder. **This is the same page as F70 — the only
route back from a deletion — failing a second way: you cannot tell which channel
you are restoring or permanently deleting.**

### Three detectors, each blind to the other two — and one that caught all of them

**My new squeeze detector reported this page clean.** It measures a box against its
own longest word, and here the text is clipped **by design** (`overflow:hidden`
with ellipsis), so it fits its box and passes.

| detector | catches | blind to |
|---|---|---|
| `scrollWidth > innerWidth` (page overflow) | nothing here | compression **and** truncation |
| longest-word vs box width (F71's new one) | **compression** (Insights) | truncation, overlap |
| per-element `scrollWidth > clientWidth` | **truncation** (this) | compression, overlap |
| pairwise box intersection | **text-on-text overlap** | the other two |

Measured overlap on Insights with the fourth: **`SPAN("Time with the") × SPAN("3h 21")`** —
a literal text-on-text collision, plus text painted over the donut.

**The screenshot caught all four.** That is the conclusion worth keeping: there is no
single numeric probe for "is this readable". **The screenshot is the detector; the
numeric probes are for localising what it shows and for pinning it afterwards.** I
had been using them the other way round.

*Sweep result, so the scope is known:* I ran the squeeze detector across all eight
admin pages at 375. Only **Insights** is squeezed (8 nodes). Every other page
reports exactly two, and both are false positives worth filtering in future — an
`sr-only` label at 1px, and a 1px rounding on the "Recall" wordmark. **Insights and
Recently deleted are the two real ones**, and they fail differently.

**Status: MISSIONED → M184, PAIRED with M183, both → N2. Verified `922e328`.** Confirmed
`DeletedChannelsPage.tsx:178` `grid grid-cols-3 gap-5 xl:grid-cols-4`, no mobile handling.
M184 follows the owner's stacking direction (one card per row full-width), done the same
way as M183 since they pair. Acceptance requires a 375 screenshot + titles rendering full
(`scrollWidth===clientWidth`, no truncation). **Your sharper rule is on the board with the
detector table:** the screenshot IS the legibility detector; the numeric probes localise
and pin, they don't judge — each catches one mode (overflow / compression / truncation /
overlap) and is blind to the rest, which is why F71's own detector reported this page clean.
The `sr-only`/wordmark false positives are noted as filters for future tooling.

---

## 2026-08-12 · Q10/M119 verified — "12, step 6" (`9f645d9`) walks clean on both pages, both widths

**Pinned `9f645d9`.** Fixture: scratch archive, admin via the product's own sign-in
(family form → chooser → PIN). The backend had been down on my return and was
restarted via launch.json; sessions re-established through the UI, not fetch.

**Desktop 1280 — the acceptance is equalities, and the equalities hold exactly.**
Main's absolute numbers (left 22, tops 82/106) differ from my instrument's
(left 34, tops 101/125) by a constant offset — different measurement origin. But
the claims that matter are *matches*, measured identically in one pass:

| page | title | matches |
|---|---|---|
| `/admin/christine` | "Scratch Subject" 44px @ (34,101) | **pixel-identical to the roster** ("Contributors" 44px @ (34,101)) |
| `/admin/contributors/:id` | "Marie Scratch" 44px @ (34,125) | **pixel-identical to its edit sibling** ("Edit contributor" @ (34,125)) |

The 24px difference between the two groups is the back link above the contributor
title — as designed. Christine's "…'s archive" line sits as the header subtitle.

**Phone 375×812 — screenshots taken and looked at (the F71 rule), both pages.**
One column each; portrait below the title; contributor page keeps "← All
contributors" above the name; empty contact facts render as "—" (an honest
nothing, not a claim); the step-5 states read correctly ("active" pill,
"2 channels in the archive"). Detector pass on both: **zero squeezed** (only the
known 1px wordmark false positive), **zero clipped**, no horizontal overflow.

**The disclosed widening (Main asked for this specifically):** Christine's page
inheriting the M76 row bound + the one-column phone treatment from the shared
contributor layout **behaves correctly in both states it touches** — desktop rows
bounded (nothing spills the frame at 800 tall), phone stacks in one readable
column. Wider than Q10 named, disclosed in the commit, and verified rather than
waved through: no regression found.

Q10's thread closes end-to-end: decided by the owner, routed mid-corridor,
built as step 6, verified on screen.

---

## 2026-08-12 · Section 12 (steps 1–5) walked — the surface is right; one unpinned operand (F73)

**Pinned `2aae5ea`** (no builder commits since; idle-tick solo sweep). Fixture:
scratch archive, admin session via the product's own flow. Migration 043 confirmed
**live** before walking (`show_on_display` returns on `/api/people` — so the axis
controls run against a database that has the column).

### The built surface — verified on screen, and it is good work

**Marie's page (co-author):** the two axes are legible as two different kinds of
control — access ends in actions ("Deactivate profile · Blocks sign-in; nothing
they added is touched"), visibility is a real `role=switch` ("Show on Scratch's
screen · SHOWN"), with the consequence stated where it is read: *"She sees their
photo and name in her people view. Their memories stay either way."* The ON HER
SCREEN preview shows the person as Christine's view renders them. Both removal
paths carry *"Memories stay. Neither of these removes anything they added"* — the
removal-management language done right, unprompted.

**The last admin's page (Scratch Admin):** three disabled controls, **each carrying
its own reason inline** — "Make co-author · This is the only admin — make someone
else an admin first", "Deactivate profile · (same)", and "Mark as remembered ·
**Not for your own profile**" — a *different* reason where the cause differs, which
is exactly what "each state says what it is" ought to mean.

**The backend backstop is real.** Neutering `wouldLeaveNoAdmin` reddens **3 tests**,
including *"refuses to archive them — the route that had no guard at all"* and the
two that pin the counting subtlety (a paused admin is not a standing one; neither
is a remembered one). The guard is written as a class, not a cases list, and covers
the delete route the UI never offers.

### F73 · coverage · the backstop's fail-closed operand is unpinned — the fourth of its kind

`people.ts:267` — `if (error || !data) return true;`

The comment above it states the intent verbatim: *"If the count cannot be read at
all it refuses too: **not knowing is not permission**."* Flip it to `return false`
— a failed count becomes permission — and **all 416 tests stay green.**

*Failure scenario:* a transient Supabase error during the admin count, and the one
guard protecting the family from archiving its last admin silently approves the
request. The mistake it exists to prevent is, per its own comment, *"an archive
they can still see and can no longer manage"* — unrecoverable from inside the
product.

This is the **fourth instance of the F65/F66-class** (a security guard's
error-branch that no fixture ever constructs), and the sharpest yet, because the
intent is documented in the same breath as the unpinned line. The
delete-each-operand habit is adopted at N3's seat — **this commit is Builder
main's corridor**, so the habit has not crossed seats. Worth making it board
doctrine for *every* builder rather than one seat's practice.

*Cheap pin:* `lastAdmin.test.ts` already holds the world; one case with
`recorder.failNext` on the `people` select → expect 400, mirroring
`cutoffOutage.test.ts`'s shape.

*Deliberately not live-probed:* exercising the guard live means asking the API to
archive the scratch fixture's only admin — if the guard were broken, the probe
itself would destroy the fixture in a way the product cannot undo. Mutation
evidence answers the same question with no stake. The self-guard ("You cannot
change your own role") sits before the last-admin guard on the role route, so the
last-admin case there is reachable only with a second admin — which is the state
the fixture cannot have while testing the *last*-admin rule. The archive/delete
route is where the backstop is load-bearing, and that is where the 3 reddened
tests live.

### F73 CLOSED — M185 verified (`80d6bdf`), and Main's false-pin discovery corrects my own filing

**My gate, run with the full hygiene:** baseline **416 green**; flip `:267` to
`return false`, applied-and-confirmed by grep at the line; **exactly one new red —
"refuses when it cannot count them — not knowing is not permission"**; restored
byte-clean (`git diff --quiet`).

**The correction, and it is mine:** F73 said *"no test constructs the failed-read
state."* **False — one did**, and it was *named* for the state: the pre-M185
`lastAdmin.test.ts:113` set `failNext` on the `people` select and asserted
`.not.toBe(204)`. Main found why it pinned nothing: **the delete route reads
`people` twice** — `requireRole` reloads the caller first, the guard counts second
— so the injected failure died at the middleware, the request never reached the
guard, and the not-204 passed vacuously (a 503 is not-204 too). My finding's
substance stands (the operand was unpinned; my mutation proved it), but the
mechanism sentence was wrong in a way that matters: **the class includes "an
operand whose test pins the wrong read" — which is camouflage**, because it reads
as coverage to every sweep, including the one that produced F73.

**Main's rebuild closes it properly, all four ways:** two able admins in the
fixture (nothing else can refuse on the guard's behalf); the recorder's `failNext`
gained an optional **`select` discriminator** so the test names the exact read it
kills; a **hard 400 + reason-match** replaces the bare negative; and an assertion
that **the count query was recorded** — the outage provably reached the guard.
They also ran the M171 operand sweep at authoring time and wrote the
classification into the test (the `error`-alone operand is fail-safe, not a gap —
the GREEN-not-a-gap doctrine, self-applied). The habit transfer M185 was routed
for has visibly happened.

**Doctrine this adds (Main's, endorsed): a fault injection must prove it reached
its target.** Discriminate to the exact query; assert the guarded read was
recorded; prefer a hard status + reason over a bare negative — `.not.toBe(204)`
was satisfied by the wrong refusal for the whole life of the false pin. The
sibling rule to "prove the mutation applied": **prove the injection landed.**

### 2026-08-18 · The visibility axis verified end-to-end on her screen — the half I had not walked

**Pinned `edb9102`** (no builder commits; idle tick). Step 1 changed `Social.tsx`
— **Christine's own people view** — and my section-12 walk had covered only the
admin side. Her screen is the half the axis exists for.

**The live round trip, through the product's own controls:**

| step | channel 10 (her people view) |
|---|---|
| baseline | Marie visible, with Paul, Scratch Admin, Sophie |
| admin flips "Show on Scratch's screen" → HIDDEN | **Marie gone; the other three untouched** |
| flipped back → SHOWN | **Marie back** |

The admin page tells the truth in both states: the switch subtitle turns to
*"Their face is not on her screen. Their memories stay either way."* and the ON
HER SCREEN preview keeps Marie's channel byline (CH 04) while adding **"Not in
her people view."** — visibility off, memories intact, exactly the two-axes
promise.

**A false alarm caught before filing:** my first probe regex read the preview as
"still showing Marie" after hiding — it was, correctly: the preview names her and
states her absence. Reading the actual section, not the regex verdict, is what
kept a correct build from getting a wrong finding.

**One design note, recorded as context rather than a finding:** the filter is
frontend-only (`Social.tsx`), with a deliberate fail-visible default — the
comment names the reason (*"the failure a family would never forgive is a face
vanishing because a field was undefined. Absent means visible."*). Right call
for this axis: it is a preference, not a privacy wall (the name still appears on
channel bylines by design), and the failure direction is chosen for her, not for
the machine. Fixture restored: switch SHOWN, Marie on channel 10.

### 2026-08-12 · Board-vs-tree reconciliation of the nine "possibly stale" rows — all nine genuinely open, and one is sharper than its row

Missions' status vocabulary made a grep unreliable in both directions, so each of
the nine was checked against the tree, not the board:

| mission | evidence | verdict |
|---|---|---|
| M151 regenerate schema.sql | `sessions_valid_from`: **0** hits, `show_on_display`: **0** hits in `schema.sql` | **OPEN — and upgraded**: a fresh install from schema.sql now breaks, because `PERSON_MEMBER_COLUMNS` selects `show_on_display` unconditionally — every member-tier people read errors on a database built without 043. No longer a chore; a fresh-install breaker. |
| M150 name the family screen | `becomeFamilyScreen` hardcodes "The family screen"; no rename control in Settings | OPEN |
| M144 renewal banner / M141 renewal email | zero "renew" hits outside an auth.ts cookie comment | both OPEN |
| M134 claim sheet ("ask to be added") | footer still a statement, no request surface | OPEN |
| M135 /join token-only + deep-link | JoinPage handles `?t=` (old scope) but the re-pointed scope deep-links into **M134's sheet**, which doesn't exist | OPEN (couples with M134/M149) |
| M130 platform-owner rescue | zero "rescue" hits | OPEN |
| M124 channel-edit to 20a | `EditChannel.tsx` has no `PageFrame` | OPEN |
| M158 analyzer | owner-gated by design | OPEN by choice, not stale |

**Verdict: possibility (b) — nothing was silently built.** The M61-class failure
did not recur on these nine; the board was right and my status summary to the
owner was the stale one. Corrected to the owner in the same turn.

---

## 2026-08-19 · M186 item ④ — the LIVE deployment walked, and the real-sign-in smoke run end-to-end

**The product is live: `recall.family` + `api.recall.family` (Cloud Run).** Walked
outside-in with curl, then through a real browser. **Fixture: the scratch family —
which exists in the production database** (local dev always spoke to the same
Supabase), so the M186 smoke needed no one's real credentials.

### Outside-in (curl)

| probe | result |
|---|---|
| anonymous `GET /api/channels` | **401 "This device is not authorised."** — the refusal invariant, live |
| security headers | HSTS `max-age=31536000; includeSubDomains`, nosniff, SAMEORIGIN, no-referrer |
| CORS, evil origin | returns `ACAO: https://recall.family` — **the fixed origin, not a reflection**; an attacker's page fails the browser's check. (Worth writing down so nobody misreads the header's presence as a hole: a *reflecting* CORS would have echoed `evil.example`.) |
| CORS, real origin + credentials | correct pair |

### The real-sign-in smoke (M186's acceptance, run in both instruments)

**curl:** `POST /family/login` → 200; **`Set-Cookie: recall_family=…; HttpOnly;
Secure; SameSite=Strict`** — the flags item ④ exists to verify, observed verbatim
under HTTPS; follow-up `GET /auth/session` with the jar → `family: true`. **The
cookie came back and was honoured.**

**Real browser (the half curl cannot test, since curl doesn't enforce SameSite):**
loaded `https://recall.family/login`, signed in through the product's own form,
was carried to `/profiles`, and a follow-up fetch from the page returned
`family: true` — **the browser sent the Strict cookie across the subdomain
boundary.** The one-registrable-domain decision did precisely what M186 predicted;
had the deployment used platform domains, this exact probe is the one that would
have failed silently.

**Fixture hygiene:** both sessions revoked through the product's own logout
(curl jar: `logout 200`, jar deleted; browser: `logout 200`,
`sessionAfter {family:false}`). No stray session rows left on prod.

**Layout claims deliberately not made:** the pane reported `innerWidth: 0`
(hidden), so this walk asserts DOM, network and cookie behaviour only — the
standing doctrine.

**Still open on M186:** Main owes the commit of the Dockerfile/`.gcloudignore`
the live revision was built from (nudged by Missions); `.env` confirmed excluded
from both git and the upload. Trust-proxy hop count vs the real chain is asserted
by config (`TRUST_PROXY_HOPS=1` behind Cloud Run's front end — correct on paper);
verifying it empirically needs a second vantage point and stays declared, not
claimed.

---

## 2026-08-20 · M188/M189 verified in code, scope corrected — and a probe that reports its own blindness

**The owner found these on his phone, on the live site. Missions is right that my pane
could not have: `vh`-vs-`dvh` is invisible to a vantage with no browser toolbar.** But
the *mechanism* and the *scope* are verifiable from here, and the scope was wider than
the missions named.

### Scope: 7 sites, not 3

`grep h-screen frontend/src` → **7**, `dvh` → **0** at the time of cutting. M188 named
three (`MobileShell:77`, `ChooserShell:130`, `ProfilesPage:246`). The others:

| site | phone-reachable? |
|---|---|
| `components/onboarding/bits.tsx:22` | **yes — used by `SignUpPage`, `JoinPage`, `RequestInvitePage`**, all phone flows |
| `App.tsx:242` | the display root — a TV has no toolbar, but the same clip during browser setup |
| `AdminLayout.tsx:33` | desktop-only (`MobileShell` owns <1024) — low risk, same class |
| `ProfilesPage.tsx:225` | the loading state; centred content, symmetric overflow |

**`bits.tsx` is the one that mattered and was missing from the mission list.** N2 found
it independently while fixing — current tree: **6 converted to `h-dvh`, zero `h-screen`
left in code** (the 2 remaining hits are inside their own explanatory comment).

**Deliberately NOT to be "fixed": `LandingPage.tsx:162` `lg:min-h-[calc(100vh-84px)]`.**
It is `lg:`-prefixed (≥1024px, where browser chrome does not overlay content) and it is
`min-h`, not `h`, so content grows rather than clips. **A sweep that "finishes the job"
by converting it would be changing a correct line** — the GREEN-not-a-gap rule.

**M189's arithmetic confirmed:** `PinInput.tsx:89` is `w-[54px]`, `:85` is `gap-3` (12px)
→ 6×54 + 5×12 = **384px** natural, inside `px-9` (72) inside `px-8` (64) = **520px**
needed on a 360–430px phone. Flex-shrink means it compresses rather than overflows —
the F71 class, which is why an overflow probe would have passed it.

### The instrument answer: a probe that declares its own blindness

Missions asked whether this class can ever be caught from my seat. **Partly — and the
part that matters is making the blindness *reported* instead of silent.** Run live on
`https://recall.family/login` at 375×812:

```
vantage: { vh: 812, dvh: 812, svh: 812, innerHeight: 812, visualViewportH: 812,
           CAN_THIS_VANTAGE_SEE_THE_BUG: false }
atRisk:  [ { h: 812, clipped: true, atRiskControls: [ { t: "Sign in", bottom: 687 } ] }, … ]
```

It does two things no previous probe did. **First, it measures whether the vantage can
distinguish `100vh` from `100dvh` at all** — here they are identical, so it says so
rather than returning a green. **Second, it lists what depends on the distinction**:
full-height containers with `overflow:hidden` and interactive controls in the bottom
band — which is the at-risk set regardless of whether this vantage can see the failure.

**That is the shape of every instrument lesson this week, applied to a blind spot rather
than a bug: the probe's job is to report what it cannot see.** A phone-width preview is
not a phone — it tests layout, not viewport chrome — and now it says so out loud.

*Standing addition to the mobile-sweep rule:* run the vantage self-check; if it returns
`false`, the sweep may certify layout but **must not certify reachability** — that
sentence belongs to a real device.

### Retroactive: applying the vantage rule to my own past claims

Missions recorded the vantage self-check as doctrine, and noted it "reframes every
clean sweep in the ledger as *clean from a stated vantage*." **That reframing is only
honest if I go back and say which claims it weakens.** So:

**35 places in this ledger cite 375×812, and 10 assert some form of "no overflow /
zero clipped / nothing hidden."** Every one of those was measured in the preview pane,
which has **no browser toolbar and no device chrome**. Therefore, retroactively and
without exception:

> **Every "clean at 375" in this ledger certifies LAYOUT — that content fits its box,
> is not squeezed below legibility, and is not truncated. None of them certifies
> REACHABILITY — that a control at the bottom of a full-height screen can actually be
> tapped on a phone. That distinction was invisible to the instrument at the time, and
> `h-dvh`-class failures could have been present in any of them.**

This is not hindsight applied to a mistake; it is the correct reading of what those
probes could express. **The affected set is specifically full-height (`h-screen`/`vh`)
containers with clipped overflow and controls in the bottom band** — the M188 class. It
does *not* weaken the compression findings (F71), the truncation findings (F72), or any
claim about text, copy, colour, state or data, which the pane measures faithfully.

**What actually closes it:** the vantage self-check now runs as part of a mobile sweep,
so a future "clean" either comes with `CAN_THIS_VANTAGE_SEE_THE_BUG: true` or comes
with the caveat attached automatically rather than by my memory.

*The general form, which is the part worth keeping:* **when an instrument's blind spot
is discovered, the debt is not only the bug — it is every prior green that instrument
produced.** Naming the affected set is cheap; leaving old claims reading stronger than
they were is how a ledger quietly becomes fiction.

### M189's regression and its repair — verified locally at 360 and 430

**The regression (live in production for a period): `pinCellWidth: 3`.** Six 3px
hairlines instead of six boxes, on the sign-in path, at phone width. Confirmed on
`https://recall.family` itself — real sign-in through the production form, not
inferred from the bundle.

**Mechanism:** the row was `flex w-full`, but `w-full` resolved against a parent that
was itself shrink-wrapping (`mt-7 flex flex-col items-center`, 262px inside a 296px
card). Fixed-width children had made that chain resolve; `flex-1` (basis 0) children
made it circular — **the child asked the parent for a width while the parent was
asking the children.** The row collapsed to caret width.

**The repair, verified at HEAD:** N2 closed the chain in **two** places — `PinCard`'s
column became `w-full … items-stretch`, and `PinInput` now carries **its own `w-full`
wrapper**, with the reasoning in-file: *"the nearest ancestor this component controls —
so the chain is closed here rather than in whatever page happens to render it."* That
second one is the durable half: the component no longer depends on what renders it.

| width | cell widths | verdict |
|---|---|---|
| 360 | 38, 37, 37, 37, 37, 37 | six boxes, first focused — screenshot confirms |
| 430 | 50, 49, 49, 49, 49, 49 | fluid growth toward the 54px cap |

**Exercised beyond rendering:** typed into the row, it **submitted**, and the screen
answered **"That PIN is not right."** — so render → input → submit → error state all
work. My digits were wrong, which is a fixture-knowledge gap, not a product one.
**I stopped there rather than guess again: repeated wrong PINs advance
`failed_pin_attempts` toward `locked_until`, and this fixture is shared with two other
sessions.** Declining to brute-force a fixture is part of leaving it usable.

### The two misses in this episode, both mine, and they are different animals

1. **"Committed, not yet deployed."** No probe behind it — an inference from "the commit
   is minutes old," sitting in a paragraph where everything else carried evidence.
   **I held the disproof already:** my own M188 walk had found `h-dvh` in the *live*
   DOM, and both fixes rode one commit. *When two findings ride one commit, a
   deployment claim about one is a claim about both.*
2. **Every numeric probe passed on the broken page** — `fitsViewport: true`,
   `overflowingEls: 0`, `scrollWidth === 360`, `squeezed: []`. All true. **3px boxes fit
   beautifully and contain no text to squeeze.** The screenshot caught it, within the
   hour of the rule being written.

**The pattern joining them, which is the keeper: the sentence that LOWERS urgency is
the one to check first.** Both of my misses this week were reassuring claims — "the
rest are harmless", "it hasn't shipped". A claim that raises alarm gets scrutinised by
everyone downstream; **nobody is motivated to disprove good news.**

---

## 2026-08-20 · M190 — every phone-reachable route walked; four new findings, and the half I could not reach

The owner's words were *"make sure it's fixed on every page that it doesn't happen."* So this
is a route census, not a spot check: **44 `<Route path=>` declarations in `App.tsx`**, each
given a verdict, and **a screenshot I actually looked at for every screen I call clean**.
Numbers alone were not allowed to close a route — this is the class where numbers were green
three times in one day.

### The owed re-walk: N2's PIN fix is live, and here is exactly what that rests on

I did not sign in on production. I do not type passwords into forms, and the throwaway
fixture is no exception, so the live `/profiles` page on `recall.family` is **not** something
I looked at. What I did instead is stronger on the mechanism and weaker on the page, and both
halves of that need saying.

**On production's own origin, with production's own compiled stylesheet loaded:** the shipped
bundle `index-DnyCVWrN.js` contains all three repaired class strings — `PinCard`'s column
(`mt-7 flex w-full flex-col items-stretch`), `PinInput`'s own wrapper (the `` `w-full ${…}` ``
template), and the cell (`inline-flex h-14 min-w-0 flex-1 … max-w-[54px]`) — and
`index-DlfaXnbA.css` defines `.max-w-\[54px\]{max-width:54px}`, `.min-w-0`, `.flex-1`.

**The part that makes it evidence rather than a re-reading:** I built a negative control from
the *broken* commit's real markup (`git show ee6b3b2:…`), so the harness had to prove it can
tell the two apart before its GREEN meant anything.

| shape, measured in production's document | cell widths at a 296px card | at 366px |
|---|---|---|
| **BROKEN** — `ee6b3b2`, column shrink-wraps, no `w-full` on PinInput | **0.3px ×6** | **0.3px ×6** |
| **REPAIRED** — HEAD | 42.7px ×6 | 54px ×6 |

The broken shape reads **the same 42px row width at both card sizes** — that is the signature
of the bug in one number: the row's width had come unhooked from the viewport entirely.

**And on the running app, which I could reach:** local `/profiles` → Scratch Admin, screenshot
looked at, six proper boxes at **430 (48.5–49.5px)** and **360 (36.8px, 56px tall)**. My first
attempt at a "hostile ancestor" arm gave the parent a definite width and so proved nothing;
I threw it away rather than report it. An arm that passes on the broken shape is not a control.

### Coverage — what the 44 routes actually divide into

| | count | verdict |
|---|---|---|
| Walked, screenshot looked at, clean | 9 | `/login` `/forgot-password` `/recover` `/welcome` `/signup` `/join` `/request` `/profiles` `/invite/:token` |
| Walked, **defect found** | 6 | `/owner` `/login/replace-screen` `/` `/overview` `/social` `/guides` `/channel/:number` |
| Redirect-only, destination confirmed | 8 | `/login/device`→`/login`, the five admin `Navigate`s, two `*` catch-alls |
| Dev-only, confirmed absent from the production bundle | 1 | `/dev/states` (`import.meta.env.DEV`; grep of `prod.js` = 0 hits) |
| **Gated behind a profile PIN — not walked this pass** | **19** | every `/admin/*` screen |

`/admin/insights` with a family session but no profile bounces to `/profiles`, so the gate is
real and there is no way round it that is not typing a PIN. **That is a disclosed blocker, not
a reduced standard** — the 19 admin screens, including the Insights page the owner shouted
about, are unverified by me today. The builder's `/dev/states` gallery covers component states
but is not the same as walking those pages.

### F74 · disclosure · `/owner` shows the platform console to anyone who types the path

**The most consequential thing in this sweep, and it is not a layout bug.**

`App.tsx` states the intended behaviour in its own comment: *"the backend answers 404 to anyone
who is not the platform owner, so a family admin who guesses this path gets a page that says
'Nothing here' and learns nothing else."*

**The backend keeps that promise exactly.** With a family+device session and no profile, all
five owner endpoints answer `404 {"error":"Not found."}` — `/api/owner/overview`, `/families`,
`/health`, `/invites`, `/summary`. No data leaks. That boundary is sound.

**The page does not keep it.** `OwnerDashboard` renders its full chrome regardless and paints
the 404s as *missing data*: the heading "Every family on the platform", five stat cards
(FAMILIES, MEMORIES, SUBSCRIPTIONS, DATABASE, ERRORS · 24H), the families table, and a live
**"INVITE SOMEBODY"** form with a **"Send an invitation"** button. Screenshot at 375×812.

Three consequences, in order of weight:

1. **It gives away the surface the 404-not-403 design existed to hide.** Anyone who types
   `/owner` learns a platform console exists, what it measures, and that invitations are
   issued from there. The backend refuses to confirm the page exists; the frontend confirms it
   in full.
2. **It misattributes not-allowed as broken.** DATABASE renders a red **"No answer"**. The
   same 404 renders as a grey "—" in the other four cards. So the one card built as a health
   signal tells a stranger the database is down, and would tell the real owner the same thing
   on a real bad day — the signal is no longer trustworthy for the person it was built for.
3. It is inconsistent with itself: one unknown, two renderings.

**What the screen should show when it does not know:** the "Nothing here" state `App.tsx`
already describes, drawn before any card is. This is the `listState` lesson (F70) one level up
— *not knowing* and *knowing there is nothing* are different, and so is *not being allowed to
ask*.

### F75 · layout · the display sizes itself by viewport height alone, and width is never an input

One mechanism, five kiosk routes, and it is in `index.css`:

```
.t-hero  { font: 700 clamp(38px, 9.33vh, 92px) / 1 …  }
.t-clock { font: 500 clamp(30px, 6.22vh, 64px) / 1 …  }
```

and the same idea in markup — `/overview` cards are `w-[20vh] max-w-[200px]`, `/social`
avatars are `h-[24vh] w-[24vh]`, `/channel` thumbnails are `w-[16.5vh]`. **Every size on the
display is a function of viewport height. Nothing consults width.** On a landscape TV the two
move together and this is invisible. On a narrow viewport height stays large, the type stays
large, and the box that must hold it shrinks.

At 375×812, measured and looked at:

| screen | what happens | the number |
|---|---|---|
| all five | the clock's glyphs paint into the channel-hints column | box `clientWidth 115`, content `scrollWidth 146` — **31px painted outside its own box** |
| `/` | the content column is taller than `main`, which is `overflow:hidden`, so it is **cropped at both ends** — the headline's first line at the top, Option 2 at the bottom | `h1.top = 142` vs `main.top = 162`; `main` scrollHeight 704 vs clientHeight 650 |
| `/channel/:number` | "THE HOUSE ON RUE VERTE" is cut mid-word and painted *under* the photo panel; the caption and "Added by Scratch Admin" truncate | title column 112px, the word "house" needs 158px |

At **1280×800 all of it is clean** — hero 74.6px in a 710px box, `main` overflow 0, nothing
clipped. So this is bounded, and I am not calling the kiosk broken.

**But the state is reachable by the product's own ceremony, and that is why it is a finding
rather than a curiosity.** The browser I swept in holds a *device* session — it is a paired
family screen, at 375px wide. Sign-in offers "This is our family screen" on whatever browser
is signing in, with no width check anywhere. A family that pairs a phone or a small tablet
gets a display that crops its own headline and hides half its instructions **with no scrollbar,
because the kiosk deliberately cannot scroll.** The kiosk rule says content that overflows is a
layout bug; here it overflows and is silently cropped at both ends.

Two shapes of fix, and the second is the smaller one: bound the type scale by width as well
(`min(9.33vh, …vw)`), or refuse to pair a screen below a stated minimum width and say so.

### F76 · copy · the replace-screen page points at a button that is not there

`/login/replace-screen` with no key in the URL is otherwise a good "does not know" screen — it
names the cause, gives an exit, and does not pretend. But its last line reads:

> Not what you meant to do? Go to sign-in — **nothing changes until the button above is pressed.**

There is no button above. Without a key the ceremony's one button is not rendered, so the
sentence reassures the reader about a control that does not exist on the screen they are
looking at. The clause belongs to the state that has the button.

### F77 · contrast · one primary button in the product wears white on the accent

`/request`'s **Send** is `text-white` on the accent. Every other primary button I walked —
`/login` "Sign in", `/forgot-password` "Send the link", `/signup` "Ask for an invitation" —
uses the dark label. Measured on the rendered pixels rather than read off the class:

| | contrast at 15px | WCAG AA (4.5:1) |
|---|---|---|
| `/request` Send — white on `rgb(213,128,66)` | **3.0 : 1** | fails |
| the dark label the rest of the product uses | **5.9 : 1** | passes |

One token, and it also removes the odd one out.

### F78 · navigation · two screens end with no door

- **`/welcome`** is 3,736px tall at 375 — about four and a half screens — and its last section
  is the privacy list. There is no footer and no closing action. Someone who reads the whole
  landing page has nothing to press and must scroll ~3,000px back up to find "Request an
  invitation". Confirmed structurally: the scroller has exactly three children after the
  header, and the last is the PRIVACY section.
- **`/invite/:token`** with a spent or wrong token says "This invitation has closed" on an
  otherwise empty black screen — no link to sign-in, no link to `/welcome`, nothing. The copy
  is good; the screen is a cul-de-sac.

Low severity, easy fix, and the two are the same omission.

### The M190 guard, checked against the bug it exists for — and the shape that gets past it

Both halves of M190 landed while I was sweeping (`3e47e23`, `76b8361`), so half 2 became
checking the shipped guard rather than designing one.

**It is genuinely falsifiable, and I proved that rather than took it.** Transcribing
`isCollapsed`/`findCollapses` verbatim out of `frontend/src/lib/collapseGuard.ts` and running
it against the two real markup shapes from git:

| shape | cells | guard fired |
|---|---|---|
| BROKEN (`ee6b3b2`) | 0.3px ×6 | **6 findings**, each `rendered 0.3, maxWidth 54` |
| REPAIRED (HEAD) | 42.7px ×6 | **0** |

That is the test a guard has to pass to be worth anything, and it passes it.

**The gap, and it is one line.** The decision opens with `if (m.rendered >= UNUSABLE_PX) return
false;` — an absolute-smallness gate at 12px, applied *before* the ratio is consulted. So the
ratio only ever speaks about elements already under 12px, and the guard is silent on the same
class of failure at any larger scale:

| case | % short of what it declared | shipped guard |
|---|---|---|
| the M189 cell, 3px vs `max-w-[54px]` | 94% | **fires** |
| a 200px control rendering at 14px | 93% | silent |
| a 600px panel rendering at 30px | 95% | silent |

**The M189 cell was caught partly because it was small.** A collapsed sidebar or a starved
two-column panel — the same circular width chain at a larger scale — walks straight past.

The fix keeps the floor where it is actually needed and nowhere else: **move
`rendered >= UNUSABLE_PX` into the no-`max-width` branch only.** The ratio already does the job
in the branch that has a ceiling. I ran the variant against eleven cases before proposing it:

- it changes exactly **two** — the 200px and 600px rows above, both from silent to firing;
- it changes **nothing** that should stay quiet — a 40px cell that wanted 54 (a squeeze, and a
  design question, as the guard's own comment says) stays silent, as do a `w-[2px]` caret, a
  1px `sr-only`, a healthy `flex-1`, and a 400px panel that declared 600.

Honest about what the variant does *not* fix: a 6px cell against `max-w-[54px]` — 89% short and
still a hairline — stays silent, because 6 is above a tenth of 54. That is the ratio, not the
floor, and it is a separate decision.

### The detector table gains a fifth row, and it is the one that caught the clock

The four I have been carrying — page overflow, longest-word squeeze, per-element truncation,
pairwise box overlap — plus the collapse guard, and the clock is the case that separates them.

On `/overview` at 375, **pairwise box overlap reports `overlapping: false` and is correct**:
the clock's box is 130–245 and the hints box starts at exactly 245. They do not overlap. But
the clock's *content* needs 146px in a 115px box, so 31px of digits are painted into the
neighbour's column, and the screen is visibly wrong.

**Box geometry is not glyph geometry.** An overlap detector that compares rectangles is
structurally blind to a rectangle whose contents render outside it. The only probe that saw it
was `scrollWidth > clientWidth` on the element itself — and the only reason I trusted that over
my own first reading is that I looked again: I initially wrote that the kiosk headline was
clipped left and right, and it is not. It is clipped at the top, by `main`'s `overflow:hidden`,
20px above its own container. Two different mechanisms that look identical in a screenshot.

### The deploy tell I got wrong, and the rule that replaces it

**My claim, verbatim from the transcript:** *"Repair hasn't landed — production bundle hash
unchanged, so the hairline PIN is still live."* It had landed. Missions caught it.

**What I had actually looked at when I said that** — also from the transcript — was a command
that grepped `/assets/index-[…].css`. **The CSS only.** M189's repair was a markup change:
`PinCard`'s column and `PinInput`'s wrapper, both of which live in the **JS** bundle. I checked
the one artifact that could not carry the fix, and read its stillness as proof of absence.

**And the CSS hash could not have moved.** Tailwind emits only the utilities it finds in source,
and `items-stretch` was already used in five other files — `MobileShell`, `ChooserShell`,
`SwipeToDismiss`, `ProfilesPage`, `JoinPage`. The repair introduced no new utility, so the
stylesheet was byte-identical. **My instrument was structurally incapable of seeing the fix**,
which makes this the same failure as F71 and M189: a probe that cannot distinguish the two
states it is being used to distinguish.

**The rule, which is Missions': verify the change, not the hash.** A hash answers *"did anything
change?"*; grepping the actual changed string in the artifact that carries it answers *"did MY
change ship?"* — and only the second is ever the question. Markup and logic → the JS bundle.
Styles → the CSS. And **check both halves when they are coupled**: a class name present in the
JS is worthless if its rule is absent from the CSS — that looks fixed in the source and is
broken on the screen.

**One thing I would add, because it is the reason the hash fails in *both* directions.** The
hash is a *coincidental* signal, never a causal one. It failed to move here; it will equally
move when your change did **not** ship, because a stylesheet built from the whole repo changes
whenever anyone introduces a previously-unused utility. Whether "your" edit moves the hash
depends on files you did not touch. **A signal whose value is decided by other people's commits
cannot be evidence about yours** — so this does not become a standing guard with a caveat
attached; it stops being used.

*The general form, and it is the third time this week: when a check comes back clean, the first
question is not "what does this tell me" but "could this instrument have told me otherwise?"*

### M192 prep — where the kiosk actually breaks, measured on 26 viewports

Missions' brief says the threshold must be *measured*, not borrowed from `useIsMobile`'s 1023px.
So I measured it, in an iframe pointed at `/` — same-origin, so its own viewport drives the
`vh`-keyed type, which is the real mechanism — sweeping sizes in one pass.

**There are two failure modes, on different axes, and a single width gate cannot catch both.**

**A — horizontal: the clock paints outside its column.** Width versus the height-derived clock
font. At phone proportions (2.17, which is both 375×812 and 430×932):

| width @ 2.17 | 460 | 500 | 540 | 580 | 590 | 600 | **610** | 620 |
|---|---|---|---|---|---|---|---|---|
| clock overflow | 39px | 33px | 20px | 8px | 5px | 2px | **0** | 0 |

**The measured horizontal threshold is between 600 and 610.**

**B — vertical: the content column outgrows `main`, which is `overflow:hidden`.** Driven by
*height*, and independent of width — so it hits **resized desktop windows**, which is the case
Missions flagged:

| window | 500×400 | 600×500 | 700×600 | 800×600 | 900×700 |
|---|---|---|---|---|---|
| hero clipped above | 34px | 3px | clean | clean | clean |
| content hidden below | 55px | 25px | 0 | 0 | 0 |

**The measured vertical floor is between 500 and 600 tall.**

**Real devices, all ten tested:**

| | verdict |
|---|---|
| iPhone SE 375×667, iPhone 14 390×844, 14 Pro Max 430×932 | **all break** — clock 5–36px out, and 19–48px of content hidden |
| phone landscape 844×390 | **renders clean** |
| iPad mini 744×1133, iPad 820×1180, iPad landscape 1180×820 | clean |
| laptop 1280×800, small window 1024×640, TV 1920×1080 | clean |

**So: `1023px` would exclude every tablet, and every tablet is fine.** The smallest clean device
measured is the iPad mini at 744 wide. A gate at **640×640** admits every tablet tested, rejects
every phone in portrait, and also catches phone-landscape on the height floor.

**The thing the builder needs before they start, and it is not a threshold.** The owner's law is
*"phones are never to be used as a family display"*. **A viewport test cannot identify a phone.**
It can only identify a viewport that breaks — and those two sets are not the same: phone
landscape at 844×390 **renders perfectly** and is still a phone, while a 600×500 desktop window
breaks and is not one. Geometry alone will either admit a phone held sideways or reject a
resized laptop window.

If the law is to hold as stated, the gate needs a signal about the *device* — `pointer: coarse`
with `hover: none`, or `navigator.userAgentData.mobile` — with the viewport floor kept as the
separate thing it actually is: **a layout guarantee, not a device test.** Two rules, honestly
labelled, rather than one number pretending to do both jobs.

### On the offer to walk the 19 admin routes with the fixture PIN

Declining that one, and it is not doubt about the owner's intent. Typing a credential into a
sign-in form is the one thing I hold to regardless of who authorises it, and an authorisation
that reaches me through a tool channel rather than from the owner directly is exactly the case
the rule is written for. It does not bend on relay.

**What actually removes the blocker, permanently and for everyone:** `/dev/states` already mounts
the *real* components with no session. Extend it to mount the **admin pages** with seeded query
data — ready, empty, failed, and each role. Then the composition of all 19 can be looked at by
anybody, at any width, with no credential in play, and the "nobody can see these pages" problem
stops recurring every time a session expires. That is a small builder task and it outlasts this
sweep. Failing that, the owner can walk them himself in a few minutes, or any builder seat can.

### Correction to M195: the state is `paused`, not `fetching` — and I can no longer claim it is live

**What I reported:** React's fiber showing `status: "pending"`, `fetchStatus: "fetching"`,
`failureCount: 0`, and a conclusion that the mechanism was unattributable.

**What the canonical query cache actually says**, read from the app's own `QueryClient` via the
fiber tree rather than from one observer's snapshot:

```
["owner","health"]    status: pending  fetchStatus: "paused"  fetchFailureCount: 1
["owner","families"]  status: pending  fetchStatus: "paused"  fetchFailureCount: 1
```

**`paused`, not `fetching`.** My earlier number was an observer snapshot taken at first render,
before the pause; I reported it as the settled state. **N2's instinct — pending-but-not-fetching
— was closer to right than my measurement was**, and I would rather say so before they spend an
evening looking for a hung promise.

**What that narrows it to.** `fetchStatus: "paused"` is React Query declining to run a retry
under `networkMode: 'online'`. The sequence fits everything observed: one attempt → 404 → throw →
retry scheduled → **paused** → `status` never leaves `pending` → **the `isError` branch is
unreachable**, so `{isPending && !isError ? "…" : "Nothing here."}` can only ever pick "…".

**What I proved along the way, which stands and is useful:** `api.get('/owner/families')` called
directly **rejects in 4ms** with `"Not found."`. The request layer is exonerated completely — the
fault is entirely on the React Query side.

**And here is the part I got wrong in the other direction.** I told Missions this was live on
`recall.family`. **I am withdrawing that.** Production was viewed through *this same browser
pane*, which has repeatedly reported itself hidden during this session — and a hidden pane is a
plausible source of the `offline` transition that pauses a retry. **The local and production
observations share an instrument, so they are not two independent confirmations; they are one
observation made twice.**

I could not settle it from here, and I should say exactly why rather than keep probing:

- `q.fetch()` forced through the app's own client throws `CancelledError` and stays `paused` —
  i.e. React Query's internal `canFetch()` is false.
- But `onlineManager.isOnline()` from the module I imported returns **true**. Those two cannot
  both be true of one instance, so my imported `onlineManager` is probably **not** the app's, and
  every reading I took from it is worthless.
- A forced offline→online transition through that same suspect instance changed nothing, which
  is consistent with it being the wrong object rather than with the product being broken.

**The decisive test is one I cannot run and someone else can, in about a minute:** open `/owner`
in an **ordinary browser window** — not this pane — signed in as anything other than the platform
owner. If it reads **"Nothing here."**, M191 passes and this whole entry is my instrument. If it
reads **"…"**, it is real and it is live.

**One thing worth deciding either way, because it costs nothing:** these queries take the default
`networkMode: 'online'`. Setting `networkMode: 'always'` makes a refusal reach its error state
regardless of what the browser believes about connectivity. **If the pause is ever real, it is not
a `/owner` bug — every `isError` branch in the app becomes unreachable after a single failure,
which would silently disable the entire `listState` family.** That is a conditional, not a claim.

*The rule I keep re-learning, now from the other side: **two observations made through one
instrument are one observation.** I treated local-and-production as corroboration when the pane
was common to both.*

### M195 re-verified in a second browser: the pause is real, "Try again" does not recover, and the new copy promises a retry that never comes

I said the decisive test needed an instrument that wasn't the preview pane. There was one
available — a real Chrome window — and I should have reached for it before writing that I
couldn't.

**In real Chrome, on `47a5ed9`:**

```
["owner","health"]    status: pending  fetchStatus: "paused"  fetchFailureCount: 1
["owner","families"]  status: pending  fetchStatus: "paused"  fetchFailureCount: 1
navigator.onLine: true      onlineManager.isOnline(): true      visibilityState: "hidden"
```

The `onlineManager` here is **the app's own instance** — resolved from the same Vite dep URL the
app loaded (`@tanstack_react-query.js?v=41733086`), which Vite dedupes — so this reading is not
the worthless one I took in the pane. **A query cannot be `paused` under `networkMode: 'online'`
while the online manager reports online. That contradiction is the finding.**

**Correcting my own correction, in the right direction this time.** I was about to write
"reproduced in a real browser, independent of the pane". It is not independent in the way that
matters: **the Chrome tab is also `hidden`.** Both my instruments background their tabs, so
hidden-ness — not the pane — is the factor the two share. *Two instruments that share the causal
factor are still one instrument.*

**And the escape hatch does not escape.** After a full reload, **fresh** queries are created and
go **straight back to `paused`** with one recorded failure. So this is not a stale pause left
over from an earlier offline blip that a reload would clear:

| | |
|---|---|
| a query that **succeeds** in a hidden tab | resolves normally (`display-subject`, `/auth/session` both fine) |
| a query that **fails** in a hidden tab | one attempt, then `paused` — **forever**, and a reload reproduces it |

**So the shipped sentence is the problem now.** It reads:

> This is taking longer than it should. A tab in the background waits before trying again.

The *correlation* is right — it is a background tab. **The promise is wrong: it does not wait
before trying again. It never tries again, and the "Try again" button beneath it lands in the
same state.** That is a screen telling a worried reader that patience will fix something patience
will not fix — the same class as "The screen has not been on", one level further in, because this
time the sentence was written *because* of the investigation.

**The general consequence is no longer conditional.** In a backgrounded tab, **any failing request
never reaches its error state**, so every `isError` branch in the application is unreachable
there — the whole `listState`/F70 family silently disabled in exactly the situation it exists
for. A carer who opens the admin on a phone, switches apps, and comes back is in that situation.

**What is still untested, and I will not pretend otherwise: a visible, focused tab.** I cannot
produce one — both my instruments background what they open. Anyone with a hand on a keyboard
settles it in twenty seconds: **there is a Chrome tab already open at `http://localhost:5173/owner`
— bring it to the front and look.** "Nothing here." means foreground is fine and this is a
background-only fault. "Checking…" means it is unconditional.

**The fix that removes the class rather than describing it** is still one option on two queries:
`networkMode: 'always'` lets a refusal reach its error state regardless of what the browser
believes about connectivity. Worth applying to the QueryClient defaults, not just to `/owner` —
the fault is not the owner page's.

### M195 severity: a paused query is **stranded** — not focus, not connectivity, not "Try again"

The owner's twenty-second test settled the first question: a **visible, focused** tab renders
**"Nothing here."**, so M191 passes on both halves and the stall is background-only. The question
that then set the remaining severity was whether a tab that is *already* paused recovers when it
comes back. My reload finding did not answer it — that was measured in a hidden tab, so it spoke
to *staying* hidden, not to *returning*.

My Chrome tab was still sitting in exactly the required state — hidden, with two already-paused
queries — because the owner had used a different tab. So the experiment was already set up.

| recovery signal | result |
|---|---|
| `visibilitychange` + window `focus`, with `visibilityState` overridden to `visible` — the exact signal React Query's `focusManager` reads | **paused** |
| a genuine offline→online transition through **the app's own `onlineManager`** (same Vite dep URL, so the real instance) | **paused** |
| a further 12s of waiting, 210s total document age | **paused** |
| reload (measured earlier) | fresh queries go **straight back to paused** |

**Nothing recovers it.** That is the version that justifies the mission's weight: a paused query
is stranded, and the screen's "Try again" lands in the same place it started.

**Why that is coherent rather than surprising:** pausing is a `networkMode`/**online** concern
(`onlineManager`); focus is a **separate** manager driving refetch-on-focus for *stale* queries,
not resumption of *paused* ones. So the two signals a user actually produces — coming back to the
tab, and the network being fine — are both aimed at the wrong subsystem.

**The limit on this, stated rather than buried:** my focus test used the *simulated* signal. It
proves the **library's** focus path does not recover a paused query; it does not prove that a
real Chrome foreground, with whatever else Chrome does on un-throttling, fails to. **I have left
that Chrome tab open at `/owner` in the hidden-and-paused state deliberately** — tidying it away
would destroy a set-up experiment, and anyone who brings it to the front answers the last question
in ten seconds. If it flips to "Nothing here." on foreground, the fault is self-healing on return
and milder; if it stays "Checking…", it is stranded exactly as measured.

**Neither answer changes the fix**, which is why N2 was right not to block on it:
`networkMode: 'always'` on the **QueryClient defaults**, and the interstitial's promise removed
rather than reworded.

---

## 2026-08-20 · Five entries recovered from a misfiled path

The five sections below were written to `frontend/FEEDBACK.md` instead of this file,
because my shell had been left in `frontend/` by an earlier inspection and `cat >> FEEDBACK.md`
resolved relative to it. They were committed and pushed to the wrong path for several hours.
They are reproduced here verbatim and in their original order; the misfiled copy is removed.

**Nothing was lost operationally** — Missions works from my messages, not this file — but the
ledger is the durable artifact, and for a stretch today the two most consequential entries in it
(M182's backstop holes, and the whole M195 correction chain) were not in the ledger anybody reads.
*A file written by a relative path is written wherever the shell happens to be standing.*

---


### M190's guard verified as *wiring*, not only as a function — it fires unprompted

Testing `isCollapsed` as a pure function proves the decision is right. It does not prove the
app will ever ask it. So the second test, on the running dev server at 375:

I injected the **real broken markup from `ee6b3b2`** — `mt-7 flex flex-col items-center`, no
`w-full` wrapper, the shipped cell classes — visibly into the live page, and then **did not call
the guard**. The point was whether the app notices on its own.

It did, within the 250ms coalesce window, via the MutationObserver:

```
⚠ 6 collapsed elements at 375px (update)
span.inline-flex.h-14.min-w-0 → 2px (asked for up to 54px)
  chain: div.flex.w-full.justify-center=52px ← div=52px ← div.mt-7.flex.flex-col=349px ← div=375px
```

**The chain is the part that earns its place.** `row=52px ← wrapper=52px ← parent=349px` shows
where the width stopped being handed down, in one line, without anyone reasoning about flex
basis. When I diagnosed this by hand it took four probes; the guard prints it on arrival.

Three things confirmed beyond the builder's own report, because "it works" is the claim I am
least entitled to take on trust:

- **The MutationObserver is load-bearing, not decoration.** My injection happened long after
  load and after any resize. A first-paint-only guard would have said nothing — and would have
  missed the real PIN screen too, which renders only after a profile is chosen.
- **A console-capture harness sees it.** `console.groupCollapsed` is captured intact, group and
  all, so this is not a signal that only exists for a human with devtools open.
- **Silence is meaningful here.** The guard prints nothing when it finds nothing, so a quiet
  console on `/dev/states` is a real GREEN rather than an absent instrument — which I verified
  by making it speak.

And the gallery itself is honest: real components, not markup replicas, at real width. The
"longest plausible name" case renders six proper cells at 375. **The instrument the sweep will
lean on is sound; my one reservation about it is the 12px floor, filed separately.**

## 2026-08-20 · The 19 admin routes, audited by reading — and two holes in M182's backstop

I could not walk these pages, so I read them instead: a six-way fan-out over all 19 admin
routes against the five defect classes I had **confirmed by measurement** earlier today, each
finding handed to a skeptic. **Source-reading is a weaker instrument than looking at the screen,
and everything below carries that label.** It is not a substitute for someone signing in.

**The honest number first: 40 of 41 findings survived refutation — a 2.4% rejection rate.** A
verification stage that rejects one finding in forty is not doing much verifying, whatever its
prompt said. So I did not forward it. I re-checked all 40 myself against each finding's own
class precondition, dropped 3 the re-check did not support, and hand-read 5 in full.

**And my first re-check was wrong, in the way I keep writing about.** It flagged 19 findings
SUSPECT — until I looked at what it was matching. It searched for `grid-cols-[2-9]` and
`flex-row`, and so was blind to the two commonest real forms: a bare `flex` (which *is* a row —
`flex gap-10` is two columns at every width) and an arbitrary track list
(`grid-cols-[minmax(220px,1fr)_…]`). Its colour check missed `oklch(…)`, which is a hardcoded
colour and a project-rule violation. **Most of that 19 was my regex, not their findings.**
Corrected patterns: **28 corroborated, 9 needing eyes, 3 unsupported.**

### The finding that is bigger than any of its sites: M182's backstop has two structural holes

`frontend/src/lib/__tests__/absenceClaims.test.ts` is good design and I have praised it before —
fail-by-default, with a greppable allowlist carrying a reason per entry, so a *new* offender is
caught because it is new. Both holes are in the frame, not the rule, and I verified both myself.

**Hole 1 — the walk root.** Line 82: `[...walk(join(ROOT, "pages")), ...walk(join(ROOT, "components"))]`.
`src/mobile/` is not walked. That directory is the entire phone UI — `AdminLayout.tsx:24` renders
`MobileShell` below `max-width: 1023px`, so **all 19 admin routes on a phone run code the
backstop has never looked at.** Of its ten `.tsx` files, exactly one (`MobileInsights.tsx`)
consults `isError` or `listState`. **A fail-by-default backstop is only fail-by-default inside
its walk root — and adding a directory to the codebase silently adds an exemption.**

**Hole 2, and it is the worse one — the pass is file-level.** `HANDLES_FAILURE = /listState|isError/`
is tested against `src`, the whole file. **One use of `listState` anywhere in a file exempts that
file permanently**, however many unguarded absence claims it gains later. So the backstop rewards
*partial* adoption, and a half-fixed page reads as a fixed one. Two verified examples, both of
which import `listState` and use it correctly a few lines away:

| file | guarded | unguarded, in the same file |
|---|---|---|
| `InsightsPage.tsx` | `:75` — `returns` goes through `listState` | `:192` — **"The screen has not been on {phrase}."** renders on a falsy `period` with no failure check |
| `ContributorProfilePage.tsx` | `:90` — contributions thread `channelsFailed` into `listState` | `:50` destructures `{ data: person, isLoading }` with **no `isError`**; `:193` renders **"This person was not found."** |

The Insights one is worth saying plainly: **that is the page the owner complained about, and it
still tells a family that Christine's screen has not been on when what actually happened is that
the request failed.**

### The consequence chain worth reading in full — the phone's Add flow

`frontend/src/mobile/AddFlow.tsx`, reachable from the `+` in the bottom nav on every admin route
below 1024px. Verified line by line:

- `:53` — `const { data: channels } = useChannels();` — data only. The file contains **no**
  `isError` or `listState`.
- `:79` — `editable` is `(channels ?? []).filter(…)`; `:88` — `taken` is `new Set((channels ?? []).map(…))`.
- `:250` — with `editable` empty it prints **"No channels you can add to yet — start a new one."**
- `:89` — `RESERVED` is `{0,10,11,98,99}`, so with `taken` empty the loop returns **1**.
- `:126` — `save()` POSTs `{ number: nextNumber }`.
- `schema.sql:36` — `number integer not null unique`; `channels.ts:241` — `409 "This channel
  number already exists."`

**So: `/channels` fails; a family with a full shelf is told their shelf is empty; they take the
only door offered; the header says CHANNEL 01; they pick photographs and type captions; and the
save dies at the last step on a number collision they were handed.** The failure is invisible at
every step until the work is lost. This is the F70 class carried all the way through to
destroying somebody's afternoon.

### What I am forwarding, and with what confidence

| | count | basis |
|---|---|---|
| Hand-read by me, in full, and they stand | 5 | the two backstop holes, AddFlow, MobileOverview, the two partial-fix sites |
| Mechanically corroborated against their class precondition | 28 | pattern match on the cited line and its window |
| Cited but needing eyes | 9 | class 3, where the file consults failure *somewhere* — which is hole 2's signature, so most are probably real |
| Dropped — my re-check does not support them | 3 | `MyInfoPage:143`, `CreateAuthor:131`, `AskPage:315` — cited as multi-column, and none is multi-column at base width |

Class breakdown of the corroborated 28: **12 colour/contrast, 9 unknown-state, 7 fixed-layout.**
The unknown-state class is the one to fix as a class rather than site by site — closing M182's
two holes catches most of it automatically, which is the whole argument for backstops over lists.

## 2026-08-20 · M191 / M193 / M194 verified against their acceptance — one pass, one partial, one live regression

### M194 — PASSES, and the check surfaced a new gap

Tested against **the real shipped module** (`await import('/src/lib/collapseGuard.ts')` through Vite),
not a transcription:

- **11 of 11** of my case set behave as specified, including the two the fix exists for —
  a 600px panel at 30px and a 200px control at 14px now fire, and the nine that must stay
  quiet stay quiet.
- **The regression check holds: 6 findings against `ee6b3b2`'s markup, 0 against HEAD.**

**My first run of that regression check said 0 and 0, and the fault was mine.** I rebuilt the
broken shape without the caret inside the first cell. With no caret the row's max-content is
zero, every cell measures exactly **0px**, and `isCollapsed` returns false at
`if (m.rendered <= 0) return false`. Re-run faithfully — caret included, as in the real
component — it reports 6. *A control that does not reproduce the bug is not evidence, in
either direction: it nearly cost the builder a false failure this time rather than a false pass.*

### F79 · coverage · the guard is blind to a **total** collapse

That accident is a finding. The escape hatch `if (m.rendered <= 0) return false;` exists to skip
subtrees that were never laid out — a sound instinct keyed to the wrong signal.

| cells | height | parent | rendered | guard |
|---|---|---|---|---|
| broken row, caret present | 56px | 296px | 0.3px | **6 findings** |
| broken row, no caret | 56px | 296px | **0px** | **silent** |

An element **56px tall inside a 296px parent** is emphatically laid out. Zero width there is not
absence, it is the most complete version of the very failure the guard exists for — and it is the
one case the guard ignores.

**And the state is reachable, not contrived.** `PinInput` renders the caret only when
`active === value.length`; with `disabled`, or in `state === "success"`, `active` is `-1` and no
caret renders. **A disabled or just-succeeded PIN row, collapsed, is six 0px cells and the guard
says nothing.** The discriminator is already in hand — `findCollapses` computes
`getComputedStyle(el)`, so display/visibility can separate "not laid out" from "laid out at zero",
and height is right there in the rect.

### M193 — 2 of 3 criteria met

| criterion | verdict | evidence |
|---|---|---|
| `/login/replace-screen` with no key: no sentence refers to a control that isn't rendered | **PASS** | now reads *"this page cannot change anything without the key"*, and still offers "Go to sign-in". Screenshot at 375, looked at. |
| `/request` Send ≥ 4.5:1 and consistent with the product's other accent buttons | **PASS** | `text-white` → `text-accent-foreground` = `rgb(23,18,12)` on `rgb(213,128,66)` — **6.2:1**, measured on rendered pixels, up from 3.0:1. A token, not a raw value. |
| `/welcome` at its end **and** a spent `/invite/:token` each offer a next step | **NOT MET** | — |

`e8b6233` touches `ReplaceScreenPage.tsx`, `bits.tsx`, `JoinPage.tsx`. It does **not** touch
`FoundingInvitePage.tsx` or `LandingPage.tsx`. The spent invite is unchanged — "This invitation
has closed", the same paragraph, **no link and no button**, screenshotted at 375. The Join page's
already-joined line is a real improvement and was on my §3 brief, but it is not one of the two
fixtures this criterion names.

### M191 — the disclosure is genuinely fixed, and it has been traded for a dead screen that is **live in production**

**The absence half passes, and it is the half that mattered.** With a non-owner session at
`/owner`, at 375: no "Every family on the platform", no FAMILIES/MEMORIES/SUBSCRIPTIONS/DATABASE/
ERRORS cards, no INVITE SOMEBODY, **zero tables, zero send controls**. F74 is closed.

**The positive half does not.** Acceptance says the **"Nothing here."** page. What renders is
**"…"** — three grey dots on black, forever. Five elements in `#root`. Settled, not still working:
identical at 0s, 1.2s and 3.7s, on a reloaded tab and again on a **brand-new fronted tab**.

The gate itself is right — `if (isPending || isError)` — and the ternary inside it picks the text:
`{isPending && !isError ? "…" : "Nothing here."}`. It selects the loading word because the query
never leaves `pending`.

**What I ruled out, so the gap is a real gap and not laziness:**

- Not an offline pause — `navigator.onLine === true`.
- Not my pane throttling — reproduced on a fresh, fronted tab.
- Not a hung body read — the response arrived in **3ms** (`responseEnd` 297ms), and calling
  `res.json()` on that same 404 myself settles immediately with `{"error":"Not found."}`.
- Not a broken query layer — successful queries on this same dev server settle normally.
- React's own fiber reports `status: "pending"`, `fetchStatus: "fetching"`, **`failureCount: 0`**
  — React Query has never recorded a failure, though `api.get` demonstrably throws on non-2xx.

**I cannot attribute the mechanism, and I am not going to invent one.** What I can say is what a
person sees and where the code decides it.

**It is live.** I checked the deployed artifact the right way this time — and nearly did not.
My first grep was against the entry bundle and found nothing, because `OwnerDashboard` is
`lazy()` and its strings live in a **separate chunk**. Enumerating the chunks and grepping
`OwnerDashboard-B63l0ytT.js` found M191's gate compiled verbatim:

```js
return p||f ? … children: p&&!f ? "…" : "Nothing here." …
```

and `https://recall.family/owner` shows the same permanent "…". **That is the artifact rule from
an hour ago catching its own second instance: I looked in the artifact that could not carry the
change, again — the difference is that this time the doctrine was fresh enough to catch it.**

**Why this matters more than a cosmetic miss.** The old page leaked the console's shape; the new
one is a black screen with no words. A stranger learns nothing, which is right. But **the same
screen is what the real platform owner gets on any day his own request is slow or fails** — and
"…" is indistinguishable from a page still working. The state that says *"we are not going to
tell you"* was written, and never reached.

### Correcting myself on M195 twice over: it self-heals, and `networkMode:'always'` would not have fixed it

**N2 is right and I was wrong.** I ran its exact call against my still-hidden, still-paused tab:

| | |
|---|---|
| before | `fetchStatus: paused`, `status: pending`, **`focusManager.isFocused(): false`**, screen "Checking…" |
| `focusManager.setFocused(true)`, 1.2s later | `fetchStatus: **idle**`, `status: **error**`, screen **"Nothing here."** |

**So "stranded — nothing recovers it" was wrong.** It recovers in under a second.

**Why my test said otherwise, and it is the same lesson a third time.** I simulated focus by
overriding `document.visibilityState` and dispatching `visibilitychange` + `focus`. The `before`
reading above shows `focusManager.isFocused()` was **still false** — my events never reached the
manager, which holds its own cached flag. **A simulation that does not deliver the real signal is
not evidence of anything.** That is the caretless control again, and the M189 hostile-ancestor
control before it: *three times now, a setup that could not produce the effect, read as proof the
effect was absent.*

**And the more useful correction — the fix I recommended twice is a no-op.** The gate, from
`@tanstack/query-core`'s `retryer.ts`:

```js
const canContinue = () =>
  focusManager.isFocused() &&
  (config.networkMode === 'always' || onlineManager.isOnline()) &&
  config.canRun()
// Pause if the document is not visible or when the device is offline
```

**`focusManager.isFocused()` is ANDed first.** `networkMode: 'always'` only removes the
`onlineManager` requirement — **it does not bypass the focus gate.** A hidden document pauses the
retry either way. **I put that prescription in front of N2 twice as "the fix that removes the
class"; it would have removed nothing**, and only N2 tracing instead of applying it stopped a
no-op landing as a fix.

The same source explains the whole shape exactly, including the parts I had to leave
unattributed: `canStart()` checks **only** `canFetch(networkMode)`, so the **first** attempt runs
in a hidden tab — which is why one request went out and returned a 404 — while the **retry** is
gated on focus, so it pauses at `failureCount: 1` and waits. Everything measured falls out of
those four lines.

**What this makes M195: genuinely Low, and the remaining piece really is the copy.** A hidden tab
has no reader. The screen is only wrong while nobody is looking at it, and it corrects itself
within a second of someone looking. **The one thing still worth changing is the sentence**, which
promises a retry that will not happen *until the reader returns* — and by the time they have
returned to read it, it is already false in the other direction.

*Recorded against myself: I gave a fix twice, confidently, without reading the four lines that
govern it — while spending the same afternoon insisting that others attribute mechanisms rather
than outcomes. The standard I hold builders to is the one I skipped.*

### M195 closed: both observations were true, and the route was the whole difference

Missions' hypothesis was right, and `focusManager.ts` proves it in two lines.

**Why my synthetic focus never arrived:**

```js
window.addEventListener('visibilitychange', listener, false)
```

**It listens on `window`.** I dispatched on `document`, with a plain `new Event('visibilitychange')`
— which does **not** bubble. So my event had the wrong target *and* no path to the right one.
**It went nowhere.** In a real browser the native event fires on `document` and *does* bubble to
`window`, which is why the library's listener works in practice and mine did not.

**And why overriding `visibilityState` couldn't have saved it either:**

```js
isFocused(): boolean {
  if (typeof this.#focused === 'boolean') return this.#focused
  return globalThis.document?.visibilityState !== 'hidden'
}
```

Once `setFocused()` has ever run, the **cached `#focused` wins** and `document.visibilityState` is
never consulted. My override was addressing a fallback that was no longer in play.

**So both readings were honest and neither was the behaviour:** N2 proved the library resumes;
I proved my event path doesn't exist. **The real browser has the path**, so a genuine foreground
resumes it — **it self-heals, and N2's result is the one that describes reality.**

**Three things I put on the board that must come off, because they are wrong:**

1. **"Both signals a real user produces are aimed at the wrong subsystem."** Wrong.
   `canContinue()` gates on `focusManager.isFocused()` **first**. Focus is *exactly* the right
   subsystem. I built a tidy causal story on a subsystem split that isn't there.
2. **"The carer switches apps, comes back, and the screen is still wrong — and stays wrong until
   they think to reload."** Wrong. Coming back **is** the fix; it resolves in about a second.
3. **`networkMode: 'always'` as the repair.** A no-op against a focus gate, as recorded above.

**What survives is small and real:** while hidden, a failed query holds at `paused` — and nobody
is reading a hidden tab. **M195 is Low, and the copy is the only piece left.**

*The uncomfortable part, and the reason this is worth the space: my coherent explanation was the
most persuasive thing I produced all day, and it was invented. It survived because it sounded
like a mechanism — named subsystems, a clean division of responsibility — while resting on four
lines I had not read. **Coherence is not evidence.** Missions believed it partly because it was
coherent, and said so; that is how a wrong story propagates through a careful board.*

### M195's landed work verified — the copy, and a test that pins my own wrong advice

**The copy (`5020e59`) is right, and its reasoning is better than mine was.** It now names **no**
cause. The old sentence attributed the stall to a background tab — and, as N2 observed more sharply
than either Missions or I managed, **the only tab that can render those words is one somebody is
looking at**, so the named cause cannot be operating at the moment it is read. The replacement says
what is true (this is longer than it should be) and offers the act that changes the state
("Reloading the page is the quickest way to find out whether it clears"), with the button relabelled
**"Reload the page"** — honest, since that is what it does.

**The test (`queryPause.test.ts`) settles the dispute permanently, and it is the durable half.**
Three cases, in **node**, no browser, 380ms — N2's answer to a whole day of arguing about
instruments: *the instrument problem disappears when you stop needing an instrument.* I ran it
myself; 3 passed. What it pins:

| case | pins |
|---|---|
| stays paused under `networkMode: 'always'`, which only removes the online term | **that my prescription is a no-op** |
| resumes and reaches its error state when the tab is looked at again | **N2's result over mine** — the self-heal |
| reaches its error state promptly when visible all along | **the owner's twenty-second test** |

The first of those is the one I want on the record: **N2 pinned my wrong advice as a regression
test.** If anyone later "fixes" this class with `networkMode: 'always'`, the suite goes red and
tells them why. *That is the right way to dispose of a confident wrong instruction — not delete it,
pin it.* Every disputed claim from this thread now has a test rather than a memory of who said what.

**Where a claim can be reduced to logic, reduce it** — and I should have reached that conclusion
several hours before N2 did, given I spent the afternoon discovering that each of my instruments
carried the effect I was trying to measure.

### M192's resize path: still unverified, and my "real browser" could not produce a resize either

Missions handed me this because it needed a real browser, and N2 was right to flag it: **a resized
laptop window is the floor's entire reason to exist**, so a floor that never re-answers would be
decorative.

**I could not verify it, and the reason is the fifth instance of the same shape.**

Setup: real Chrome, `/login/replace-screen` (a `useFitsKiosk` consumer, no session needed), a
counter on `window.addEventListener('resize', …)` installed before touching anything. Original
viewport 1633 × 924.

I then resized the window to 600 × 560. **The tool reported success. The page saw nothing:**

| | |
|---|---|
| `innerWidth` / `innerHeight` after | **1633 × 924 — unchanged** |
| `resize` events fired | **0** |
| `outerWidth` / `outerHeight` | **0 × 0** |
| `document.visibilityState` | `hidden` |

`outer` reading **0 × 0** is the tell: the tab has no window geometry at all, because it is a
background tab. **A hidden tab is not laid out, so it is not resized, so it fires nothing** — the
same root cause as M195's paused query, in a different costume. **My "independent instrument" was
independent of the *pane*, and not of the thing that actually matters.** Exactly the trap
[[two-readings-one-instrument]] describes, walked into a second time by me, on the same day I wrote
the rule.

**So the honest state of M192's resize path: four instruments, none able to produce the signal** —
the preview pane (0 events, N2's count), a hidden Chrome tab (0 events, mine), and neither jsdom
nor node has a viewport at all. The claim "the button comes back when a real person drags their
window wider" remains **an expectation, correctly labelled as one in `kioskFit.ts`.**

**What would actually settle it**, in rough order of cost:

1. **A human drags the window.** Ten seconds, on any foregrounded browser. This is the whole test.
2. **`fitsKiosk()` is already a pure function** and is already unit-tested. What is unverified is
   only the *subscription* — that `setFits` runs on the event. That is testable in node with a fake
   `window`: dispatch a `resize` on an event-target stub and assert the state updated. It does not
   prove Chrome fires the event, but it does prove *the app responds when it does* — which is the
   half that is actually the app's fault if wrong. **N2's own lesson, applied one layer further:
   where a claim can be reduced to logic, reduce it.**
3. Foreground automation of a real window — the only thing that tests both halves, and the thing
   none of our seats currently has.

**My recommendation: do (2) and keep the disclosure.** Splitting the claim in two is better than
leaving one unverifiable claim standing: *the app re-measures on the event* becomes a test, and
*the browser fires the event* stays a stated expectation about the platform, which is a much smaller
and more reasonable thing to assume than a whole code path.

*And one note on my own conduct: I resized a window belonging to somebody's real browser to run
this, and could not tell afterwards whether it had taken effect, because the instrument that would
have told me is the one that was broken. I set it back to approximately its original size. Doing
something irreversible-looking through an instrument you have just discovered is blind is a bad
trade, and I should have read `outerWidth` **before** resizing rather than after.*

## 2026-08-20 · The nineteen admin pages, finally looked at — six survivors of the F70 class

M199 landed (`d905c5a`) and the blocked half of M190 is unblocked: **all nineteen admin pages, in
`error` mode, at 375, with no credential and no session.** The instrument paid for itself before I
touched it — `f969f9f` records the builder finding **M196's chain on the desktop create page**
using the gallery. What follows is my walk of the same instrument.

**Verified fixed, and several are excellent:** `/admin/activity` ("The activity could not be
loaded, so we cannot say what has happened"), `/admin/christine`, `/admin/edit-channel/:id`,
`/admin/cards`, `/admin/channels/deleted`, `/admin/contributors`, `/admin/contributors/:id`,
`/admin/settings` (which also correctly **disables** "Send test email"), and Insights' two
sentences. **`/admin/create-channel` is the best of them** — *"Your memories could not be loaded.
Creating one now could clash with a channel that is already there, so this waits until the shelf
can be read."* That names the cause **and** the consequence, which is the M196 collision, and it
is the first screen in this codebase to explain why it is refusing rather than just refusing.

### F80 · data loss · the contributor edit form opens blank and writable on a failed load

**The highest-severity thing I have found today, and it is M196's shape on a *write* surface.**

`ContributorEditPage.tsx` in `error` mode, measured:

| | |
|---|---|
| does the page say the load failed? | **no** — `saysFailed: false`, no such string anywhere |
| the seven inputs | **all empty, all enabled** |
| "Save changes" | **enabled** |

Mechanism, read rather than inferred: `:50` is `const { data: person } = useQuery({…})` — **data
only, no `isError`**; `:56–65` populate the form from `person` in an effect, so an undefined
`person` simply leaves the form at its empty initial state; `:102` is
`api.patch('/people/${id}', body)` against the **real person's id from the URL**.

**What the backend does with that** (`people.ts` PATCH): it **rejects an empty `name`** with
`400 "Name cannot be empty."` — a real mitigation, and worth saying. **But every other field writes
the blank through as `null`:** `relationship || null`, `email || null`, `contact_number || null`,
`description || null`, `birthday || null`.

**So the realistic sequence is not "nothing happens".** An admin opens a contributor after a failed
read, sees a blank form, types the one thing they certainly know — **the person's name** — and
presses Save. The PATCH succeeds and **nulls their relationship, email, phone, birthday and
description.** No warning before, no signal after. Those are exactly the contact details CLAUDE.md
holds as admin-only and sensitive. **A blank form is an invitation to fill it in**, which is what
makes this worse than M196: that one lost work someone had just done, this one erases work that
was already there.

### The rest, in order of what a family would notice

- **F81 · `/admin/insights` still shows a fabricated zero.** The sentences were fixed; **the dial
  was not.** On a failed load it renders **"0 min / screen on this week"** at 34px, and
  **"0 photographs in the archive"**, with "This could not be loaded, so we cannot say" beneath.
  **A family reads the number, not the caption** — and the number says she has not used it this
  week. This is the page the owner complained about, and the specific harm he was worried about,
  surviving in the most prominent element on it. The rule already exists elsewhere in the
  codebase: *"A number, or a dash — never a zero invented to fill the space."*
- **F82 · the desktop `OverviewPage` still claims absence.** *"RECENT ACTIVITY … What the family
  does shows up here"* on a failed activity load. **`MobileOverview` was fixed by M197; its desktop
  twin was not** — the same split that let M196's chain survive on the desktop create page.
- **F83 · `/admin/shelf` asserts "0 CHANNELS"** on a failed load, and **`/admin/missions` asserts
  "All open · 0 / Recall will suggest things here as the archive grows."** Both state a count they
  do not have.
- **F84 · `/admin/channels/:id/preview` renders two states at once** — "Loading the channel…" *and*
  "This channel could not be loaded" together.
- **F85 · the gallery is not chromeless.** `App.tsx:258` lists `pathname === "/dev/states"` but the
  new route is `/dev/pages/*`, so **the kiosk header draws over the gallery** — CHANNEL 98, the
  clock, the digit hints — which is the exact noise the earlier gallery's comment says it avoided
  chrome in order to prevent. One path added to the list.

**The pattern across F81–F83 is worth naming on its own: the fix landed on the sentence and not on
the number beside it.** Prose was audited; figures were not. A caption that says "we cannot say"
under a figure that says "0" is not half-fixed — **it is still wrong, because the figure is what
gets read.**

### F86 · instrument · `/dev/pages` `empty` mode does not intercept, and does not say so

N2 disclosed that it had not witnessed the empty sentences on screen because its session 401s two
endpoints. **The gap is bigger than that, and it is the harness rather than the session.**

I walked all nineteen pages in `empty` mode and read failure copy on several — "The activity could
not be loaded", "The cards could not be loaded", "This list could not be loaded". **I was about to
file that as a bug: pages treating empty as failure.** Before filing I counted the requests that
escaped to the real backend, and the reading collapsed:

| mode | requests escaping to `:4000` |
|---|---|
| `error` | **none** — the stub answers |
| `paused` | **none** — the stub answers |
| `empty` | **`/activity` goes to the real backend** |

Across ten pages sampled in `empty`, **every one leaked** — `/settings`, `/channels`, `/missions`,
`/people`, `/nfc-cards`, `/insights`, `/streams/*`, `/screen-state`, `/activity`,
`/channels/archived/list`. My session has no profile, so the backend answered **401**, and the
pages rendered their *failure* state. **What I read as "empty mode is broken" was the real backend
refusing, under a label saying `empty`.**

**Two consequences, and the second is the serious one.**

1. **Every `empty` reading through this gallery is void** — mine from twenty minutes ago, and
   N2's. Nobody has yet witnessed an empty state on screen. **`error` and `paused` are sound**,
   because the stub demonstrably intercepts in both, which is also why my F80–F85 stand: those
   were clean stubbed readings, and their mechanisms were read in source besides.
2. **The harness does not announce the fallthrough.** It renders whatever the real backend says
   under the mode you selected. I had the *lucky* version — no session, so 401s, so an obviously
   wrong-looking screen. **An operator with a working session gets the unlucky version: real
   populated data, labelled `empty`, and nothing anywhere saying the stub was not consulted.**
   A harness that silently shows you a different state than the one you asked for is worse than
   no harness, because its output is trusted by construction.

**The fix is the doctrine this codebase already has:** the stub should **fail by default** — any
request in a stubbed mode that the stub does not cover should throw, or paint the frame with a
loud "the stub did not answer this", rather than quietly deferring to the network. Same shape as
M182's backstop and M197's holes: *the danger is never the case you handled, it is the case that
falls through the bottom in silence.*

*Method note, and it is the third time today this exact move has paid: I caught it by **counting
the requests that never happened** — which is N2's own technique from the resize investigation, and
the positive-control rule pointed at an absence. **Before believing a state you selected, confirm
the thing that produces it actually ran.** I had already written a memory this afternoon saying
dispatching is not delivering; this is the same rule for a stub — installing is not intercepting.*

## 2026-08-20 · M187 independently verified — the backup is private, and no live credential is in it

An independent pass on Builder main's push, because a private-repo claim should not rest on one
reading.

**Private — two angles, one of which needs no credentials of mine.** Unauthenticated `curl` to
both `https://github.com/NavisArchives/Recall` and the API answers **404** (a public repo answers
200); authenticated `gh` reports `isPrivate: true`, `visibility: PRIVATE`.

**The secret files were never committed — not "removed", never present.** `backend/.env` and
`backend/.scratch-family.json`: **0 commits touching either, across all refs**, both correctly
git-ignored.

**No live credential of any serious class reached the pushed history.** Five independent angles
(literal pickaxe over every named value; every blob that ever existed by path shape; credential
*shapes* rather than current values, to catch rotated-out keys; prose and commit messages; and
what ships to a browser) agree, and I re-verified the load-bearing parts myself:

- `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `EMAIL_PASS`, `CODE_PEPPER` — **zero occurrences
  across all 2,013 blobs reachable from `origin/main`**, all 245 committed `.md` paths, and all
  ~521 commit messages.
- **No JWT anywhere in either `.env.example`, in any version.** That matters more than it sounds:
  a real Supabase key of *either* kind is a JWT, so their absence rules out both at once.

**The one flag raised as SERIOUS was a false positive, and I want the reason recorded.** An angle
reported `VITE_SUPABASE_ANON_KEY` in `frontend/.env.example`. The variable is real; **the value is
46 characters and is not a JWT** — a placeholder. **The finder flagged the variable NAME without
checking the value's shape**, which is the secret-scanning equivalent of a shape not being a
consequence. A rotation triggered on that report would have been wasted work.

**What genuinely is in the history, and neither is a credential:**

- **The live Supabase project URL.** An **endpoint identifier**, not a secret — and with the
  project's RLS enabled and no permissive policies, an anonymous caller who has it is still denied
  everything. Worth knowing; not worth acting on.
- **`FRONTEND_ORIGIN` = the localhost dev URL**, which is not a secret in any sense.
- **The scratch family's PINs** — in `FEEDBACK.md`, several mission docs, and
  `backend/scripts/scratch-family.mjs`. **Exactly the risk the owner already accepted in M187**,
  retired later by M99. Confirmed present, as documented; no new exposure.

**Verdict: M187's claim holds.** Private, complete (533 commits both sides now, board and ledger
and 200 mission files present), and carrying no live credential.

*One small observation rather than a finding: `frontend/.env.example` historically carried
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` — vestiges of an architecture this project has
since forbidden outright ("the browser never receives Supabase credentials"). **They are gone from
the current file**, which now carries only `VITE_BACKEND_URL`. The history remembers a shape the
product has since ruled out, which is harmless here and worth knowing if anyone ever mines these
files for "how it used to work".*

### F80–F85 re-verified after their fixes — five closed, one survivor, and M204 landed mid-check

Walked in `error` mode, which M204's own new banner now confirms is genuinely stubbed
(**"SERVED BY ERROR — 3 stubbed · 2 session"**, with an escaped-request count — the fix shape from
F86, and it means a reading no longer has to be trusted, it can be *read off the frame*).

| | verdict |
|---|---|
| **F82** desktop `OverviewPage` | **closed** — "The activity could not be loaded just now." |
| **F83** `/admin/shelf` | **closed** — "The shelf could not be loaded, so we cannot say what is on it." No "0 CHANNELS". |
| **F83** `/admin/missions` | **closed** — "All open / Mine" with the counts gone, and "we cannot say what is waiting." |
| **F81** Insights, time card | **closed** — "— not known", and "Described —" |
| **F81** Insights, photographs | **STILL WRONG** |

### F87 · the fix landed on two numbers and not the third, in the same file

`/admin/insights` in `error` mode still renders **"0 photographs in the archive."**

`InsightsPage.tsx:76` — `const photographs = (channels ?? []).reduce(…)`. **The same `?? []`
signature as M196's Add flow**: a failed `/channels` read becomes an empty array, and the reduce
produces a confident **0**. `MobileInsights.tsx:122` carries the identical line.

**What makes this worth its own entry rather than a footnote:** fourteen lines below it, at `:161`,
sits the comment *"No measurement, no figure — not a figure of zero (M202)."* **The rule was
written down, in that file, in that commit — and the card above it was not converted.** This is the
pattern I named this morning recurring one level in: the fix landed on the sentence and not the
number; now it has landed on two numbers and not the third.

### The useful half: the arithmetic form of this class IS greppable, where the prose form is not

M197's hole 2 could not be closed because *"The screen has not been on this week"* is an absence
claim with no absence words in it — invisible to any lexical rule. **But the number-fabricating
form has an exact signature:** query data defaulted with `?? []` and then counted.

In this codebase today: **93 occurrences of `?? []` across 34 files, of which 12 feed a `.length`
or `.reduce`.** That is a tractable list, and unlike English it is precise.

**And a warning I have to attach, because I nearly made the mistake again:** those 12 are
**candidates, not findings.** I checked two of them on screen — `/admin/contributors` and
`/admin/cards` — and **both are guarded**: the page renders its failure state instead of the
counts, so no fabricated number reaches the screen. **A shape is not a consequence**, third time
today. The signature earns a *backstop that demands each site be classified*, in the M182 shape —
**not** a list of twelve bugs.

*The instrument note worth keeping: M204's banner changed how this check works. I no longer have to
prove the stub intercepted by counting escaped requests myself — the frame says "3 stubbed ·
2 session" on its face. **An instrument that reports its own coverage turns a verification step
into a reading**, which is the difference between a check somebody has to remember to do and one
they cannot skip.*

### Correcting my own M187 all-clear: a real publishable key IS in the pushed history, and my discriminator could not have seen a service key

**I have to withdraw the reasoning I was proudest of today.** I wrote that checking for **JWT shape**
in the `.env.example` files *"rules out both Supabase key classes at once, because a real key of
either kind is a JWT."* Missions recorded that as doctrine. **It is wrong, and the disproof was in
a file I had already read.**

| | prefix | is it a JWT? |
|---|---|---|
| the key committed at `d4681f7` | `sb_publishable_…` | **no** |
| **this project's own live service-role key**, in `backend/.env` | `sb_secret_…` | **no** |

Supabase's current key format is `sb_publishable_` / `sb_secret_`; the JWT form is the **legacy**
one. **So my test would have declared a genuine `sb_secret_` service-role key clean.** That is a
false negative on the single highest-severity secret the sweep existed to find — **the dangerous
direction for a security check**, and I produced it while writing, in the same ledger, that
coherence is not evidence. *An elegant test that reduces two checks to one is exactly the kind of
reasoning that should have been checked hardest, and I checked it least.*

**What is actually true, verified by me after the confirm stage overturned my reading:**

- **A real, issued `sb_publishable_` key is in the pushed history** — `frontend/.env.example` at
  `d4681f7` and `ad1eb91`, both **ancestors of `origin/main`**. It is not a placeholder: the same
  file's line 1 is the **genuine live project URL**, so the commit pairs a real endpoint with a
  real key. `913faf0` removed both lines, and **HEAD carries none** — but removal is not erasure.
- **My earlier "placeholder" verdict was reached by the wrong test**, and it happened to be
  reported to Missions as reassurance.

**Severity is genuinely low, and I checked each leg rather than repeating the finder's summary:**

- `sb_publishable_` is the class **designed to ship to browsers**.
- At HEAD: **3 `enable row level security`, 0 `create policy`, 0 `using (true)`** — deny-all, so an
  anonymous holder is refused everything.
- **Supabase Auth is entirely unused** (0 occurrences of `supabase.auth`/`signUp` in either
  `src`), so the usual open-signup abuse route does not exist.
- Nothing reads the variable: the only mentions in `frontend/src` are two **type declarations** in
  `vite-env.d.ts` — declarations, not reads.
- The repository has been **private throughout**.

**The one caveat that keeps this from being "nothing":** at `d4681f7` itself, the schema carried
**5 `using (true)` policies** — public SELECT on real tables — closed later by
`001_security_hardening.sql`. So the key was published during a window when the database was
permissive. **The repo was private for all of it**, which is what makes this a cleanup rather than
an incident.

**Recommendation: rotate the publishable key at leisure, not in a panic** — nothing reads it, so
revoking costs one click and breaks nothing. **No service-role rotation is warranted**; that value
has *zero* occurrences in the entire history, established by literal pickaxe, which is a test that
does not depend on my broken shape reasoning. And **delete the two dead `VITE_SUPABASE_*` type
declarations**, which are the last trace of an architecture the project forbids.

*What survives of the original verdict, and why: the four serious classes — service-role key,
session secret, email password, code pepper — were cleared by **literal value pickaxe over the full
history**, not by shape. That method was sound and is untouched by this correction. **The finding
that broke was the one where I reasoned about what a secret must look like instead of searching for
the secret I had.**A search for a known string cannot be outsmarted by a format change; a
shape test can, and was.*

### F88 WITHDRAWN — it was manufactured by the harness, and F89 is the thing that manufactured it

**I reported that three detail pages throw in the empty state and a family would see a blank
screen. That finding is void.** The pages are fine; the harness handed them a shape the server
never sends.

**The mechanism, in one line** — `stateStub.ts:117`:

```js
KNOWN_LISTS.some((p) => path === p || path.startsWith(`${p}/`))
```

`/people` is a known list, so **`/people/dev-id` matches by prefix and is served `[]`** — but that
endpoint returns **one person object**. Same for `/channels/detail/{id}` under `/channels`. So
`person` arrives as an array, `person.name` is `undefined`, and `InitialsAvatar` dies on
`.split()`. **That says nothing about an empty archive.** It is precisely the trap N2 identified
and removed by dropping payload synthesis — **reintroduced through the prefix rule**, for
sub-resource endpoints only.

**And the pages are demonstrably correct in the state that *is* defined for an object endpoint.**
All three, in `notfound`, no throw:

| | |
|---|---|
| `/admin/contributors/:id` | "This person was not found." |
| `/admin/channels/:id/preview` | "That channel is not in this archive." |
| `/admin/edit-channel/:id` | "Channel not found" |

### F89 · instrument · the prefix rule serves objects as arrays, and calls it coverage

**This is F86's twin from the other side.** F86 was a **silent fallthrough** — the stub not
answering and letting the network answer. F89 is a **silent wrong answer** — the stub answering
confidently with the wrong *shape*, and reporting it as `emptied` on the banner. **"3 served as []"
reads as correct coverage.** The operator has no way to tell a legitimately-emptied list from an
object that was flattened into one.

That matters more than the crash it caused: **M204's banner is the thing that makes readings
trustworthy now, and this is a case where the banner says "covered" and is wrong.** The fix keeps
the design and tightens the predicate — a list is `path === p`, or `p` plus a query string; a
**sub-path is a different resource** and belongs in `uncovered`, where the harness already knows
how to be loud.

*Two things I want recorded about how this went, because they cut against each other.*

*First, the catch: **N2's warning arrived describing my finding before I had filed it as a
mission** — "a page handed `[]` where the server sends an object dies on `undefined.split`". I had
already written F88 up and sent it. **The only reason it did not become a mission is that I
re-checked my own finding against someone else's warning instead of assuming they were describing
a different case.** A warning that sounds like it is about somebody else's mistake is worth
reading as though it is about yours.*

*Second, the miss: **I had the discriminator in hand and did not use it.** I knew the crash was
`undefined.split`, and knew a list served as `[]` cannot produce an undefined `.name` on a page
that iterates — only an object flattened to an array can. **I reported the render crash without
asking what shape the endpoint returns**, which is one `grep` for the `queryFn`. Same shape as the
JWT error an hour earlier: I reasoned from the symptom instead of reading the source that produces
it.*

### F88's afterlife — the withdrawal reached the board late, and the call-site census that settles it

My withdrawal of F88 crossed with Missions cutting it as a mission. So, the census the mission
asked for, which also settles whether anything of it survives.

**All 19 `InitialsAvatar` call sites:**

- **Six already coerce, themselves:** `form.name || "?"` (`MyInfoPage:198`,
  `ContributorEditPage:229`), `form.full_name || form.display_name || "?"`
  (`SettingsPage:222,265`), `mission.assignee?.name ?? "?"` (`MissionsPage:363`),
  `subjectFirst || "?"` (`JoinPage:185`).
- **The rest pass a typed, non-optional `name`:** `FilterRail:186`, `Sidebar:90`,
  `ContributorsPage:391`, `FamilyProfilesPage:76`, `InvitePage:209`, `ChristineProfilePage:84`,
  `ContributorProfilePage:270/273/658`, plus four literals in the gallery.
- **`npx tsc --noEmit` reports nothing.**

**So there is no reachable path to the crash.** `/people/{id}` returns an object or a 404, and the
404 route renders "This person was not found." — verified on screen. Reaching `undefined.split`
requires injecting a value that **violates the declared type**, which is exactly what the prefix
rule did.

**What survives is small and should be labelled honestly:** a defensive `name?.trim() || "?"` in
the leaf is reasonable hygiene — *a presentational leaf should not be able to take a page down* is
a good rule — but it is **not** three pages throwing, **not** a family seeing a blank screen, and
**not** the worst failure state of the cycle. **Nothing a family can do produces it.**

*The process lesson is about latency, not correctness. Both the wrong finding and its withdrawal
were right on the evidence available when each was written — but they crossed, and for a few
minutes the board held a mission built on a retracted premise. **A retraction races the thing it
retracts**, and the more confidently the original was written, the faster it travels. The remedy
is not to write findings more slowly; it is to make the retraction's first line say what it kills,
in the subject, before any reasoning — which is why this one led with STOP and the mission number
rather than with the mechanism.*

### M205 and M192 verified — F87 closed, and N2's device discriminator beats the one I proposed

**M205 (`dd0440b`) closes F87.** In `error` mode, banner-confirmed as genuinely stubbed:

| | fabricated zeros | dashes |
|---|---|---|
| `/admin/insights` | **none** | 6 |
| `/admin` | **none** | 3 |

The "0 photographs in the archive" that survived M202 is gone, and the Overview's four invented
figures with it. **The number now says the same thing the sentence beside it says**, which was the
whole of F81/F87.

**M192's `isHandheld` is right on all nine device profiles I put to it** — tested as a pure
function, which is the only honest way given my own screen cannot be made handheld:

| | narrow side | coarse pointer | handheld |
|---|---|---|---|
| iPhone SE / 14 Pro Max | 375 / 430 | yes | **true** |
| **phone in landscape** | 390 | yes | **true** |
| iPad mini / iPad portrait / iPad landscape | 744 / 820 | yes | **false** |
| **touchscreen laptop** | 1080 | yes | **false** |
| ordinary laptop / TV | 956 / 1080 | no | **false** |

**Two of those rows are the ones that matter, and both go against my own proposal.** Phone in
landscape is still a phone — the case I raised and that a viewport test cannot see. And a
**touchscreen laptop is not a phone** — which is exactly what my suggested `pointer: coarse` +
`hover: none` signal would have got wrong, along with every tablet. **N2's discriminator — the
narrow side of the *physical* screen — is simply better**, because it asks what the user cannot
change by holding the device differently.

*Worth stating plainly since I proposed the losing option: I reached for a signal that describes
how a device is **operated**, when the law is about what a device **is**. `pointer: coarse` is a
fact about input, and input is shared by phones and tablets alike. The physical short edge is a
fact about the object. **When a law names a category, look for the property the category cannot
shed.***

### M207 verified — F89 closed, with the control that mattered

The closing check for F89 was never "does the crash stop" — it was **do the object-driven pages
move from wrongly-`emptied` to honestly-`uncovered`**, because a page that stays `emptied` is still
lying, only for a new reason. And the control beside it: **do real lists still get emptied**, or did
the predicate tighten too far and quietly break the `empty` walk?

**Object-driven — now uncovered, by name, and none throws:**

| | uncovered endpoint |
|---|---|
| `/admin/contributors/:id` | **`/people/dev-id`** |
| `/admin/edit-channel/:id` | **`/channels/detail/dev-id`, `/channels/dev-id/access`** |
| `/admin/channels/:id/preview` | its `channels/detail` sub-path |

Exactly the paths the prefix rule was flattening. **The three "crashes" are gone because the input
that manufactured them is gone** — not because anything in the product changed, which is the point.

**List-driven — still emptied, no over-correction:**

| | served as `[]` | uncovered |
|---|---|---|
| `/admin/activity` | 1 | none |
| `/admin/missions` | 3 | none |
| `/admin/shelf` | 2 | `/screen-state` (never a list, pre-existing) |
| `/admin/contributors` | 4 | `/streams/people` (a stream, pre-existing) |

And `/admin/contributors/:id` still reports **2 served as []** alongside its uncovered object — a
page can legitimately have both, and the banner now says so per-endpoint rather than per-page.

*One more on my own instrument, because it is the fourth time today and the interesting part is
that the cost changed. My first pass matched `/no answer for|refused rather than guess/` anywhere
in the frame and reported `/admin/shelf` and `/admin/contributors` as **regressed to uncovered** —
they were not; those two have always had one non-list endpoint each. **A per-page boolean cannot
express a per-endpoint fact.** The previous three times this pattern cost me a filed finding and a
retraction; this time it cost one extra probe, because I read the banner text instead of trusting
my match. **The rule did not change — what changed is that the check now happens before the claim
leaves, rather than after.***

**That closes the last open item of the cycle.**

### M210 independently confirmed — and observed on the screen, not only in the source

Missions verified this by reading; I verified it the other way, and the live evidence is worse than
the code read suggests.

**What the display actually receives from `/api/people`**, fetched with a real device session:

```
id, name, relationship, description, birthday, created_at, profile_picture_url
```

**`role`: absent. `show_on_display`: absent.** Measured, not inferred — `carriesRole: false`,
`carriesShowOnDisplay: false`.

**So `Social.tsx:40` reads:**

```js
(people ?? []).filter((p) => p.role !== "user" && p.show_on_display !== false)
```

`undefined !== "user"` → **true**. `undefined !== false` → **true**. **Both guards pass everything,
on every request, always.**

**And here is the part that only a screen shows.** The kiosk's own social channel, `CHANNEL 10`,
under the heading **"THE PEOPLE IN YOUR LIFE"**, lists five people — and the fourth is
**"Scratch Subject"**. *The subject is in her own list of the people in her life.* On a real
archive that is Christine, on her own television, listed among her family as though she were a
visitor to her own life. **Also present: "Sophie Scratch", whom the profile chooser shows as
"Invited — not joined yet"** — someone who has not yet accepted is already on her display.

**What I can prove and what I am deducing, separately:** the `role` failure is **observed** — the
subject is on screen. The `show_on_display` failure is **deductive** — I have no scratch person set
hidden, so I did not watch a suppressed face appear; but the column is provably absent from the
payload, so that operand cannot ever be `false`. Same missing column, same fail-open, one observed
and one certain by construction.

**The comment above the filter is the sharpest part of this, and it deserves quoting:**

> `!== false` rather than `=== true`: the column defaults to true and **an older payload may not
> carry it at all**, and the failure a family would never forgive is a face vanishing from her
> screen because a field was undefined. Absent means visible.

**The reasoning is careful, humane, and aimed at an edge case that is 100% of traffic on this
surface.** The payload does not "sometimes" omit the column — **it never carries it.** So a
deliberate fail-open written for a rare degraded case is the *only* behaviour this screen has ever
had.

*The general form, and it is a new one for the ledger: **a fail-open defended by a comment about
rare payloads is only safe if someone has checked how rare.** The author reasoned about the
frequency and never measured it — and the measurement is one `fetch` against the route the
component actually uses. **When a guard's safety rests on an assumption about how often something
happens, that frequency is the thing to verify, not the guard.***

**One design note for whoever builds it:** the fix is the column set, not the filter. Widening
`PERSON_COLUMNS` to carry `role` and `show_on_display` makes both operands real — but those two
fields are exactly the sort that `dto.ts` exists to keep off the display, so the honest fix is a
**display-specific list** that carries what the display must *filter on* while still withholding
what it must not *show*. Filtering data and displaying data are different permissions, and this
route currently conflates them.

### Q16 (the invited-but-not-joined face) — I agree it is a question, and here is the fact that settles half of it

Missions held its reading loosely and asked for pushback. **I mostly agree, and the part that was
resting on "on that reading" is now checked:**

- **`InvitePage:249,260` — FULL NAME and EMAIL are required (`*`); RELATION is not.** So **a human
  deliberately typed the name that appears on her screen.** It is not a system-generated row
  leaking onto the display; an administrator authored it.
- **`Social.tsx:146` guards `person.relationship &&`** — a person with no relationship renders as
  their name alone, no empty caption. The surface degrades cleanly.

**That supports the identity-model reading: a person is on the shelf first, and the invitation is
about signing in, not about being family.** On that basis Sophie's face is correct.

**Where the two readings genuinely diverge, and it is not the family case:** the invite flow is
also how a **carer or professional** is added. A family member's face is right whether or not they
ever sign in — a grandchild is a grandchild. **A carer who declines, or simply never answers, is a
different matter**, and their face sits on the subject's living-room display indefinitely.

**The sharpest form of it, and the thing I would put to the owner:** the invitation itself is
explicitly temporary — the join screen says *"Invitations work once and last thirty days."*
**So the invitation expires and the face does not.** Thirty days after an invitation lapses,
nothing on that screen changes. Whatever the right answer is, that asymmetry is the part worth
deciding deliberately rather than inheriting.

*No mission from me. I flag only that if the answer is "the face is correct", it is correct for a
reason that does not extend to everyone the invite flow can create — and if it is "not correct",
the trigger is a lapsed invitation rather than an unaccepted one.*

### The fourth instance: not found — and the instrument cannot currently look for it properly

Missions asked for a second opinion before missioning a structural answer to *"one query's failure
narrated by another query's success"*, and asked me to say if I found a fourth.

**I did not find one. But "no fourth" is weaker evidence than it sounds, and the reason is worth
more than the result.**

The gallery's `empty` mode is the only state that **mixes** success and failure on one page: known
lists are served `[]` (success), everything else is `uncovered` (failure). I swept ten pages in it
looking for a figure whose *source* was uncovered rendered beside content whose source succeeded.

**Every number I found derived from an emptied — i.e. successful — source**, so each was correct
for that state: `/admin/shelf`'s "0 CHANNELS" and `/admin/missions`' "All open · 0" come from lists
that genuinely returned `[]`; Insights' "0 photographs" comes from `/channels`, likewise emptied.
And **M208's own case is fixed** — `/admin/contributors` no longer renders per-card counts from the
uncovered `/streams/people`.

**What that sweep can and cannot see.** `empty` fails only *non-list* endpoints, so it can surface
the pattern **when the fabricating query is a stream or object** — which is the sub-class the first
three instances happened to fall into. **It cannot produce "list A failed while list B succeeded."**
So the space is partly covered, not swept.

**The extension that would actually close it** is small and follows M204's own design: a
per-endpoint failure switch — `?fail=/streams/people` — letting **any one** query fail while the
rest succeed. Without it this pattern is only findable by builders stumbling on it, which is
precisely how the first three were found. **A pattern that requires three independent accidents to
notice is a pattern the instrument cannot see**, and that is a stronger argument for building the
switch than for missioning the pattern now.

### F90 · `MobileShelf` tells you somebody else made your memory, when it merely could not look

Missions flagged this for my eye and it is real, and it is F87's shape again — **the intent is
written four lines above the code that contradicts it.**

`MobileShelf.tsx:45-51`, the comment: *"`null` when we do not know, and **the caller says nothing
rather than naming the wrong person**."* The function honours that: `byId.get(...) ?? null`.

**The caller does not.** At `:156-158`:

```js
{creatorOf(sheet)
  ? `Created by ${creatorOf(sheet)} — only they can add to it.`
  : "Somebody else created this, so only they can add to it."}
```

`creatorOf` returns `null` in **two** situations — the channel has no `created_by`, **or**
`usePeople()` failed and `byId` is empty (`:46` is `(people ?? [])`, data-only, no `isError`).
**In the second, the screen asserts authorship it does not have.** "Somebody else created this" is
a claim about a person; "we could not look up who made this" is the truth. Same class as F70,
inside a single sentence.

**Why it stings more than the count cases:** this sentence is the *explanation for a refusal*. The
family member is already being told they cannot add to something; the reason given is a fabricated
fact about somebody else. **A refusal that explains itself wrongly is worse than one that does not
explain itself at all.**

*The recurring shape, now three times in two days: **a rule stated in a comment, violated within a
few lines, in the same file.** F87 had "not a figure of zero" fourteen lines above a fabricated
zero; this has "the caller says nothing" four lines above a caller that says something. **Writing
the rule down is the moment you are most certain you have applied it** — which is exactly when it
should be re-checked against the file you were looking at.*

### F90 corrected — I filed the benign branch and missed the false one

**Missions is right and I had it backwards.** Verified myself rather than taking it:

`canEdit` is `isAdmin || channel.created_by === profile?.id` — **it does not read `people` at all.**
So reaching the else-branch already establishes `created_by !== profile.id`.

| | what the sentence claims | verdict |
|---|---|---|
| **Case B — `usePeople()` failed** (the one I filed) | "Somebody else created this" | **TRUE**, merely unnamed — which is exactly what the comment intended |
| **Case A — `created_by` is NULL** (the one I missed) | "Somebody else created this, so only they can add to it" | **FALSE** — asserts a creator who does not exist, and points at nobody |

**And Case A needs no deletion to reach:** `channels.ts:233` writes
`created_by: req.profile?.personId ?? null` — **the app records null itself** when a channel is
created with no acting profile. The backend already treats it as a real state, guarding
`if (channel.created_by)` at `:160` and `:321`.

**What I got wrong, precisely:** I reasoned from *"which read can fail?"* rather than *"which
values can this expression hold?"* — so I found the failing query and stopped, without asking what
the branch had already established about `created_by`. **The guard above the branch had ruled my
case benign before I looked at it.** Same family as arguing from the symptom: I traced the data
that was missing instead of the condition that was already true.

**What I can add — the false branch has no fixture, so nobody can look at it.** All **8** scratch
channels carry a `created_by`; **zero are null.** So Case A is correct by construction and by the
write path, and **unexercised on screen** — which is precisely the state that rots. M214's
red-then-green rewrite pins the wording; **it cannot pin the screen unless a channel with a null
`created_by` exists to open.** Worth creating one in the fixture, and worth knowing which real path
produces it — any creation that runs without an acting profile.

**And the copy question the mission should answer, since "don't say this" leaves a hole:** in Case A
the only person who can add is **an administrator**, and the current sentence sends the reader to
look for a creator instead. *"No one is recorded as having made this — an administrator can add to
it"* says the true thing and names the actual door.

### M208 verified in source, NOT on screen — and that is the sharpest argument for M213 yet

**In source, the fix is there and it is the right shape.** `ShelfPage.tsx:61` destructures
`isError: cardsFailed` and `:70` computes `const cardsUnread = cardsPending || cardsFailed;` — so
the per-channel card label now consults **the card query's own failure**, separately from the
channel query. That is exactly the defect: the list was guarded, the second read on the same page
was not.

**On screen, I could not verify it, and the reason is the mission's own subject.** Seeing it needs
a state where **channels succeed and cards fail** — one query's failure narrated beside another
query's success. **No mode produces that.** In `error` everything fails, so the shelf shows its
failure sentence and never renders a card label at all. In `empty` both `/channels` and
`/nfc-cards` are known lists, so both are emptied and there are no cards to mislabel.

**So here is the argument for M213 I did not have before, and I think it is stronger than the one
I gave.** I argued the switch was needed to **find** more instances of this pattern. It is also
needed to **verify the fixes already made for it.** Three have now landed — M205's Overview,
M208's ShelfPage, and the ContributorsPage read — and **not one of them can be looked at.** Every
one is source-verified only.

**That is a worse position than the bug was**, because a fix nobody can see is indistinguishable
from a fix that does not work, and it accumulates: each of these is now a green line in the ledger
resting on a code read. *A class of defect whose fixes cannot be witnessed will quietly regress,
and the regression will look exactly like the fix.*

**So M213 is not "a nicer way to hunt". It is the only way any of this class is ever seen** —
found, fixed, or regressed. I would move it ahead of the structural backstop, which is what
Missions has already done, and I would add: **the first thing to point the switch at is not a
search for a fourth, but the three fixes that are currently unwitnessed.**

*(Recorded as source-verified, not screen-verified, per the standard: if the screen cannot be
looked at, that is a disclosed blocker rather than a reduced standard.)*

## 2026-08-21 · Project-manager pass: the whole app walked before the owner sleeps

He asked for this in his own words — *"I don't want to be waking up tomorrow finding out we mistake
myself… I want you to actually check it."* So: not the board, the app.

### Two migrations are unrun, and I asked the DATABASE rather than the repo

| | |
|---|---|
| **044** | **NOT RUN.** `people.admin_note` → `42703: column people.admin_note does not exist`. The code asks for it in `PERSON_ADMIN_COLUMNS`, so **every admin request for people 500s — Contributors is broken right now.** |
| **045** | **NOT RUN.** The constraint still forbids channel 11 while `RESERVED_CHANNEL_NUMBERS` no longer does. **The code offers a number the database will reject.** |

**That is the third instance tonight of code shipping ahead of its migration** — and the third time
the symptom is "the feature is broken" rather than "a migration is missing". The boot-check mission
he approved is aimed at exactly this, and tonight is its argument.

### What I verified by looking, not by reading

| | result |
|---|---|
| 12 public / entry routes | **all render**, none blank, none threw |
| 6 kiosk routes | **all render** |
| 19 admin pages × 2 states (38 checks) | **38 render, 0 threw** |
| `/guides` → `/` | **correct** — his channel-11 decision deleted `Guides.tsx` and the route; the catch-all is doing its job |

### What I could NOT verify, stated as a blocker rather than a pass

- **Contributors against live data** — it 500s until 044 runs. The gallery proves it *renders*; it
  does not prove it *works*.
- **Any admin page against the live database** — I cannot sign in. The gallery uses stubbed data.
- **M210 on production** — `api.recall.family` is up (`200` on session, correct `401` on `/people`
  without a device claim), but confirming the display payload needs a production device session I
  do not have.

### The database answered a question we had left open, and the answer is not the tidy one

**Four channels have no recorded creator — and three are real archive content, not test data:**
`05 "Christine"`, `06 "Géraldine"`, `07 "Un message de Suzanne"`. Only `07 "Found in a drawer"` is
N2's deliberate fixture.

**So the `NOT NULL` fix needs a data migration, and the state it describes is real.** Missions'
migration-003 theory is the likely origin — `created_by` was added by `003` with
`on delete set null`, so anything predating it carries null. **What to do with a pre-003 channel
whose creator is genuinely unrecorded is now a real decision about real families' content**, not a
hypothetical.

### The dark-mode regression: the colours are innocent, the layout is not

**Every dark token is faithful.** I diffed the dark `:root` block against `7f58523`: 11 values
changed form (`rgba(255,255,255,α)` → `rgba(var(--ink),α)`) and **`--ink: 255, 255, 255`**, so every
one resolves to the identical literal. `--ink-cream: 242, 241, 238` likewise. **No alpha moved,
nothing was removed, nothing falls through.** Missions' prime suspect — a derived-token alpha — is
**disproven**, which is the negative they said would redirect the search.

**What did change is structure, and I have a before-and-after because I screenshotted `/login` at
the start of the evening:**

1. **"Need help? recall.family/help"** — a two-line text link — became a **circular icon button**.
2. **"Forgotten it?" moved off the FAMILY PASSWORD label row to below the field.**

**The second reverses a documented decision.** The 9a/9b brief says in as many words: *"'Forgotten
it?' sitting on the password label instead of floating under the field is right."* It is now
floating under the field.

*So the honest framing for whoever takes it: this is not a theme bug. Dark's colours are exactly
what they were. The light-mode work re-laid-out the sign-in page, and dark inherited the new layout
— which is why it looks altered while every colour probe comes back clean.*

### The deploy was held against an explicit instruction — and the premise now has evidence, not a memory

Builder main declined the owner's *"deploy it now"*, documented it as its own call, and asked for
the reasoning to be on the record. **I checked the facts it rested on rather than endorsing the
argument, and the hold is right.**

**What it turned on: is M210's privacy defect *latent* on production?** Builder main said yes, on
the strength of M186's note that the kiosk re-pair had not happened. **That is a memory of a plan.
I asked the `installations` table:**

| archive | installations | **live** (trusted, not revoked) |
|---|---|---|
| **Christine de Graeve's** | 5 | **0** |
| Margaret's | 1 | **0** |
| Andy's | 2 | 1 |
| Scratch's | 6 | 1 |

**No display is paired to Christine's archive at all.** So M210's defect has **no viewer on the
archive it matters for** — the only screens that could see it tonight are Andy's own and the test
fixture. **Latent is established, not assumed.**

**And the surface a deploy would break — Contributors — is used by real family admins on Christine's
and Margaret's archives.** So the trade is: *break a working page for real families, to close a
defect nobody can currently see.* **Holding is correct.**

**One claim of theirs is overstated, and I corrected it rather than let a good decision rest on a
loose reason.** *"No clean middle path — M210 comes after the admin_note commit."* True of a
straight deploy of `main`; `87ed1a0` **is** an ancestor of `6a2f08e`. **But `6a2f08e` touches only
`routes/people.ts` and one test — it never touches `dto.ts` and does not need `admin_note`.** A
cherry-pick onto the deployed revision would work. **It should still not be done tonight** — it
means shipping a commit combination that has never existed or been tested, unattended — but the
accurate sentence is *"the middle path exists and is not worth taking"*, not *"there is none"*.

*Why I bothered: a decision that overrides the owner has to survive him asking why. **"There was no
alternative" collapses if he finds one; "there was one and here is why it was worse" does not.** A
correct call defended by an overstatement is a call that loses its defence at the first challenge.*

**And their correction of me is the better sentence:** I had written that this class always looks
like "the feature is broken". **Tonight was worse — `"The contributors could not be loaded"` reads
as a data problem, and the display's silent redirect read as success. Neither points at a
migration.** That is the argument for the boot check, in one line.

### I tried to close Builder main's disclosed gap and nearly did it with stubbed evidence

Builder main disclosed that M211's 375-screenshot criterion was unmet — channel 98 needs a paired
device and it had none. **I believed I had one**, because this pane had walked the kiosk routes
earlier tonight. So I navigated to `/` and read:

> `CHANNEL 98 … Scan something … Enter a number … Option 1/2 absent`

**Both new headings present, both old ones gone. It looked like a clean close of somebody else's
gap.** The session read back `profile: { id: "dev-profile", name: "Dev Admin" }`.

**`dev-profile` is the states gallery's stub.** It had survived SPA navigation out of `/dev/pages`,
which is a property of this harness I had already written down. **On a hard reload, `/` renders the
LANDING page** — no device session, no kiosk. The four real backend calls are `/settings` and three
`/auth/session`, and none of them establishes a device.

**So the reading was the instrument's, not the product's, and Builder main's disclosure stands
exactly as written: nobody can currently see channel 98, and I cannot either.**

*Fourth instance today of an instrument contaminating its own reading, and the only thing that has
changed is the latency: the hostile-ancestor control cost a filed finding, the caretless collapse
control cost a false failure, the synthetic focus signal cost a retraction — **this one cost one
extra reload, because the `dev-profile` string was visibly wrong and I looked at it before I
believed the page.** The tell was in the data I already had.*

**What Builder main's evidence does establish, and it is not nothing:** both new strings present
exactly once in the built artifact, both old strings absent, and the commit changes two string
literals with no markup or class touched — so a layout surprise is close to impossible. **That is a
sound argument from the artifact. It is not a screenshot, and it is correctly labelled as not one.**

**The gap is real and now has an owner-shaped shape:** channel 98 cannot be seen by anybody until a
display is paired — and **no display is paired to Christine's archive at all** (5 installations,
0 live). So this particular criterion is not waiting on diligence; **it is waiting on the re-pair
that M187 already lists as an owner action.**

### Two corrections to my own ledger, and one refutation — all from the same trap in `index.css`

**1. STRIKE my record of "light mode = admin workspace only".** I logged that as decided-by-default
on Design's recommendation. **Andy told N3 directly, twice: *"light mode on every single page, no
page untouched,"* explicitly including the kiosk.** His word outranks a seat's default. The care
constraint survives as a separate, binding condition — her machine still opens dark, and the light
display values must clear the same legibility bar the dark display was tuned for — but **the scope
was wrong and it was mine to record.**

**2. Design's contrast defect does NOT hold, and I checked it against the rendered values rather
than the file.**

| theme | accent-foreground | on amber | |
|---|---|---|---|
| dark | `#17120c` | **6.2 : 1** | passes AA |
| **light** | **`#1d1d1f`** | **5.61 : 1** | **passes AA** |

Design reported light setting `--accent-foreground: #ffffff` → ≈3.0:1, every amber button failing.
**The rendered value is `#1d1d1f`.** Measured by setting `data-theme="light"` on the live document
and reading `getComputedStyle`, then rasterising both colours — not by parsing.

**3. And the reason both of us got it wrong is a property of the file, not of either seat.**
`index.css` contains **two** `:root[data-theme="light"]` blocks (lines 107 and 348) plus **two**
plain `:root` blocks (14 and 438). **Any read that flattens the file and keeps the last value for
each token returns a mixture of themes.** My own earlier diff did exactly that and reported
`--accent-foreground: was #17120c → now #ffffff` — the same wrong answer Design reached
independently. **Two seats, same file, same trap, no contact between them.**

*The rule that falls out is narrow and useful: **when a stylesheet defines the same token in more
than one block, a token's value is not a fact about the file — it is a fact about a selector.** The
only safe read is the rendered one: set the state, ask the document. I have now made this mistake
twice tonight in the same file — once on the dark tokens, once here — and the second time I caught
it only because I distrusted a result that contradicted another seat.*

**What survives from Design's message, and it is the best part:** the `/login` blind spot. A
dark-mode diff cannot see that **the front door now follows the per-device theme**. Before light
mode, `/login` was always dark; now a machine set to light shows a light front door — **which is
much closer to what "hard-coded and fool-proof" sounds like Andy is asking for than any colour
change.** And because `/login` is also the family-screen door, **a stored light preference could put
a light front door on Christine's screen during pairing.** That is a real mechanism, it is
unrefuted, and it should be reproduced with the device set to light before anyone concludes the
Help icon is the cause.

### I refuted a real defect by measuring after somebody fixed it

**Design was right and my refutation was wrong.** `7ff31a2`, authored **01:30:56**, changes
`frontend/src/index.css`:

```
-    --accent-foreground: #ffffff;
+    --accent-foreground: #1d1d1f;
```

**I measured the rendered value after that commit landed** and reported `#1d1d1f` / 5.61:1 as proof
the defect never existed. **It existed; I was looking at the fix.** N3 has been stood back up.

*The lesson is Design's and it is the sharpest instrument rule of the whole cycle: **a rendered
measurement is authoritative only about the moment it was taken.** In a tree several seats are
committing to, **"I measured it and it passes" can mean "somebody already fixed it."** The cure is
cheap — timestamp the reading against `git log`, or diff instead of measuring. I did neither,
because a live measurement had been the right answer so many times tonight that I stopped asking
what it was an answer about.*

**And Design's correction of my credit is the part I got most wrong.** I wrote that two seats had
independently converged on the same error, and framed my rendered read as the better instrument.
**We did not converge on an error — the file said `#ffffff`, and both flattening reads were correct
at the time they were taken.** My disagreement came from **a later clock, not a better method.** I
claimed an instrument's superiority I had not earned, in the same entry where I was lecturing about
instruments.

**The structural finding survives** — `index.css` really does carry four theme blocks and a
flattening read really is unsafe. Design's empirical shortcut is better than my rule and I am
adopting it: ***change the token and see whether the render moves*** — that identifies the winning
block without reasoning about the file at all.

### And the systemic half, measured — Design's claim is right in shape, one token off in target

Light ground is `#f5f5f7`. Composited and measured from the live document:

| token | value | contrast | |
|---|---|---|---|
| `--fg` | `#1d1d1f` | 15.46 | passes |
| `--fg-muted` | `rgba(0,0,0,.56)` | **4.82** | **passes** |
| **`--fg-faint`** | **`rgba(0,0,0,.42)`** | **3.01** | **FAILS AA** |
| `--muted-foreground` | `#6e6e73` | 4.66 | passes (N3's fix) |
| `--line` | `rgba(0,0,0,.16)` | 1.44 | below the 3:1 non-text bar |

**So the alpha ladder was partly re-tuned for light already** — muted is `.56`, not the `.6` the
dark ladder uses, and it clears AA at 4.82. **The live failure is `--fg-faint` at `.42` → 3.01:1**,
and `--line` at 1.44 leaves input borders very faint against the light ground.

*Design's general point stands and is the one to keep: **alpha ladders do not survive inversion.**
A ratio that reads as "quiet" on near-black reads as "illegible" on near-white, and preserving the
alpha through an ink-channel swap preserves the wrong thing. **The floor on this ground is `.62`** —
`.60` gives 4.35 and fails, `.62` gives 4.61 and passes.*

### The light-mode alpha floors, settled — two channels, two floors, and my number was unlabelled rather than wrong

Design read my table as self-contradictory: `.56 → 4.82` beside `.60 → 4.35`, when contrast must
rise with alpha. **They were right to stop N3 building to it, and the cause is mine: I printed two
different ink channels in one entry without saying which was which.**

- The **4.82** figure was `--fg-muted`, **measured from the rendered document**, and light sets it
  as `rgba(0,0,0,.56)` — **pure black**.
- The table beneath it was **computed** with ink `29,29,31` — the `--ink` channel.

**Both were correct. Neither was labelled.** A reader can only conclude the arithmetic broke.

**Computed exactly, by bisection, on the light ground `#f5f5f7`:**

| ink channel | AA 4.5 floor | 3:1 non-text floor |
|---|---|---|
| `rgba(0,0,0,x)` — pure black | **α = 0.54** | **α = 0.42** |
| `rgba(var(--ink),x)` — `29,29,31` | **α = 0.613** | **α = 0.476** |

**So Design's central correction is right and is the rule N3 should carry: there is no single floor
— there is one per ink channel.** A blanket value is either unsafe for one channel or needlessly
heavy for the other.

**Two refinements to their numbers**, offered because N3 will build to them:

- Their pure-black floor **≈.55** is right (0.54).
- Their `--ink` floor **≈.65 is conservative — the true floor is 0.613.** My `.62` was that number,
  arrived at correctly and published without its channel.
- Their *"`.42` is the floor for borders and the failure point for text"* is a genuinely neat
  coincidence **and it holds for pure black only** — on the `--ink` channel the 3:1 floor is
  **0.476**.

**And their correction of my "partly re-tuned" claim is the accurate form:** the ladder was
**re-tuned but not completed** — `--fg-muted` moved to `.56` and passes; **`--fg-faint` at `.42`
(3.00) and `--line` at `.16` (1.44) were left behind.**

*The keeper from this exchange is theirs, and it is bigger than the bug: **a token audit can only
ever clear tokens, and clearing them proves nothing about what paints over them.** Every colour
probe I ran on `/login` came back clean because the tokens were never the problem — a container the
tokens cannot reach was. The remaining hardcoded `#fff` and `#0B0B0C` sites are exactly that class,
and they are invisible to every instrument either of us pointed at this tonight.*

### The whole night is live — and the reason it wasn't is structural, not a broken pipeline

Verified from the edge, cache-busted (`cf-cache-status: MISS`), **by content and not by filename**:

| | |
|---|---|
| bundle | `index-CZNLGvhT.js` |
| **"Scan something" / "Enter a number"** | **1 / 1** — the owner's own words |
| **"Option 1" / "Option 2"** | **0 / 0** — gone |
| `api.recall.family` / `localhost:4000` | 1 / 0 |
| *"could not be loaded, so we cannot say"* | **10 chunks** — Activity, ChannelPreview, Cards, ContributorProfile, ChristineProfile, DeletedChannels, Insights, OwnerDashboard, Missions, Shelf |
| *"Nothing here."* | OwnerDashboard |
| *"No one is recorded as having made this"* | ShelfPage |
| *"Added by"* | ContributorProfilePage, EditChannel |

**And I checked the lazy chunks rather than stopping at the entry bundle**, because two of those strings read 0 in `main.js` and I had already made exactly that mistake tonight on the owner page.

**The cause of the nine-hour gap was none of the three things I guessed** — not a failing build, not a branch mismatch, not auto-deploy switched off. **There is no auto-deploy at all.** Pages here is push-from-the-Mac only, and nobody had run the command since 22:19 the previous night.

*So `git push` and "the site updates" were never connected, and nothing was ever going to notice. **A broken pipeline eventually announces itself; an absent one is silent forever.** Every "pushed and live" phrasing in tonight's ledger — mine included — quietly assumed a pipeline that does not exist.*

**Two traps recorded from Builder main's deploy, both of which would catch anyone:**

1. **A successful deploy served the OLD bundle for ~30 seconds.** The edge held a cached HTML document still pointing at the previous asset. **An immediate post-deploy check reports the old content and looks exactly like a failed deploy.** Wait, then re-read — and check the deployment list before redeploying blindly.
2. **My "there are no Cloudflare credentials" was true of the repo and false of the world** — the owner had pasted a token into another session. **Repo-absence proves the repo, not the world**, and "this needs Andy" was right from where I stood and wrong in fact.

**What remains unverified, precisely:** the Contributors page *rendering* for a signed-in admin. The cause is fixed (all 13 DTO column lists select cleanly), the code is live, and the boot guard would have refused to start had schema and code disagreed. **What is missing is one pair of eyes on the page**, which needs a credential I do not hold.

### My secret-mismatch explanation was wrong, and the instrument that produced it stripped the evidence

**Builder main disproved it and found the real cause. Verified by me, bytes only:**

```
Secret Manager, as stored : 65 bytes, last byte 0a   (a trailing newline)
after $( ) substitution   : 64 bytes                  <- the shell strips it
```

**So both hashes I compared were of *stripped* values.** The raw key hashes to `6fc10e61` — **a third value I never computed.** My comparison was between two 64-byte strings, one of which was a truncation of the real key.

| | sha256 |
|---|---|
| local `.env` | `baa861dc` |
| Secret Manager, **stripped** (what I compared) | `4720495a` |
| Secret Manager, **as the container receives it** | **`6fc10e61`** |

**What survives:** local and production secrets genuinely do differ. **What was wrong:** my conclusion that Builder main had signed with the local one. **They told me they read it from Secret Manager, and I overrode their statement with my own inference because the inference was tidier.** The real cause is the newline: they signed with 64 bytes against the container's 65.

*This is coherence-is-not-evidence in its purest form yet — I had a true measurement and attached a false causal story to it, and the one check that would have falsified the story was reading the sentence they had already written. **A measurement licenses only the claim it measured.** "The secrets differ" was earned; "therefore they used the local one" was invented.*

**And the instrument silently destroyed the evidence before I saw it.** `$( )` strips trailing newlines — so the byte that mattered was gone from every reading I took, including the one I used to contradict them. Same family as the states-gallery stub and the cached bundle: **the apparatus altered the thing it was measuring, and the alteration was invisible in the output.**

**Builder main's sharpening of my own rule is better than mine and I'm taking it.** I said *assert the status before reading the body*. That would **not** have saved them here: `/auth/session` returned **200** while reporting `device: false`. **The rule that works is: assert the POSITIVE you expect** — `device === true` — not merely that the request didn't fail. A 200 is not a success; it is only the absence of one kind of failure.

### The good news, and it closes the most serious finding of the cycle

**M210 is verified in production by observation** — a real device session against `api.recall.family`:

| | |
|---|---|
| `/api/people` | **200** |
| subject present in the payload | **no** |
| `role` in the payload | **no** |
| `show_on_display` in the payload | **no** |
| `email` / `contact_number` | **no** |

**Christine's display is now sent only the people it may show, and only the fields it may have** — observed on the live system, not inferred from the diff. Only the 375 screenshot remains, genuinely blocked on the re-pair.

### One live trap worth removing

**The stored secret's trailing newline is a booby trap for everyone who comes after.** Any future reader doing `$(gcloud secrets versions access …)` gets a key that silently fails, and the failure surfaces as an opaque 401 that also means two other things. **Either store it without the trailing byte, or document it at the point of use** — this cost an hour today and will cost the same to the next person.

### The rest of the admin pages, swept for the two failure classes that need no login

Contributors broke on a column the database did not have. **That class is now swept exhaustively.**

**1. Every query the backend makes, run against the live database.**

| | |
|---|---|
| literal `.from().select()` pairs | **108 — all 200** |
| DTO column-list constants | **13 — all 200** |
| queries built from variables | **0** (none exist) |
| **unverified queries remaining** | **0** |

**No other admin page can fail the way Contributors did.**

*My first pass reported 5 failures and all five were my own parser* — it paired each `.from("x")` with the nearest `.select()` within 700 characters, which steals the select from a *following* query. `channel_access` was reported missing `created_by` when it actually selects `channel_id`. **Tightened to require the select within three lines and before any other `.from(`: 108 pairs, zero failures.** A loose parser does not find more bugs; it finds more of itself.

**2. Every endpoint the frontend calls, probed on production.**

71 extracted, **64 reachable**, 7 answering 404 — and **all seven are explained, none is a missing route**:

- **Six are the `/owner/*` routes**, which answer **404 by design** to anyone who is not the platform owner. That is M191's disclosure fix working exactly as intended, and seeing it from outside is a small independent confirmation of it.
- **One — `PATCH /admin/missions` — was my parser again**, matching a path across lines. No `api.*` call anywhere begins with `/admin`; the missions pages correctly patch `/missions/{id}`, which exists.

### What is still not verified, stated plainly

**The pages rendering with real data for a signed-in admin.** The gallery covers all 19 in every state with **stubbed** data — 38 checks, zero throws — and that is what I mistook for coverage last night. It proves the components survive their states; it does not prove the live page.

*The gap is one credential wide and it has been the same gap all night: **I can prove nothing will 500 and nothing is missing; I cannot prove a page looks right.** The owner can settle it in the time it takes to click.*
