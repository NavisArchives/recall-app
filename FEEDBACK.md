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

**Status:** BUILT — commit 4574d69 (M61; M58 retired, superseded) — awaiting advisor verification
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

**Status:** BUILT — commit 03bc39b (M62) — awaiting advisor verification

Seen on the live overview (seeded family): "Anne updated Anne Fournier's
profile" three times in a row, filling all three visible slots of RECENT
ACTIVITY. Three saves of one form are one fact. Either collapse consecutive
identical entries at render time ("… · 3×") or, better, have the backend
skip logging an activity identical to the archive's latest within a short
window. Small, but this is the sidebar every visit starts with — and it is
currently the least informative thing on the page.

---

## 2026-08-06 · F3 — Archive health reads as a grade

**Status:** BUILT — commit 765a5e7 (M63; builder took the recommended framing — drop the score — with the owner's choice logged in docs/missions/QUESTIONS.md Q1) — awaiting advisor verification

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

**Status:** NEW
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
