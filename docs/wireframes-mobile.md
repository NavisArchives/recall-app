# Recall — mobile management wireframes

A design brief for the management area **below 1024px**: what a family member
holding a phone sees and does. Companion to [wireframes.md](wireframes.md),
which describes the product as built — read its opening two sections first;
everything about the product, the people, and the design tokens holds here.

Christine's display is untouched by all of this. It keeps its 1024px minimum,
its fixed non-scrolling viewport, and every rule in the main document. This
brief is only about the other half: the web app her family manages the archive
from, made comfortable on the phones they actually carry.

**Status: proposal.** Interaction design is decided (this document); visual
design is yours. Nothing here has been built.

---

## Why the phone version exists

One scenario pays for all of it: *a daughter is at a birthday party. She takes
a photo of the cake, opens Recall from her home screen, and the photo is on
her mother's living-room screen the same evening — captioned, dated, in the
right channel.*

The phone is for putting memories **in**. It is not a viewer — Christine's
screen is the viewer, and there is deliberately no browse-and-look mode on
mobile. Every screen in this brief serves contribution.

## The standard, screen by screen

Not everything gets the same care. Two tiers, deliberately:

| Tier | Screens | Standard |
|---|---|---|
| **Designed for the phone** | Overview, Memory Shelf, the Add flow (all of Section 3), bottom navigation | Feels native. This is where your design time goes. |
| **Merely usable** | Edit channel, Contributors, NFC Cards, Insights, Settings, Activity, Recently deleted, My info | Scrolls vertically, nothing clipped, nothing off-screen, targets tappable. No redesign — these remain sit-down-at-a-laptop activities. |

## Design direction

**Modern, simple, clean.** Concretely:

- One primary action per screen, always in the same place — a sticky button at
  the bottom, above the nav.
- Generous spacing over density. If a screen feels full, it has too much on it.
- The existing language carries over untouched: near-black ground, warm amber
  accent, small uppercase mono labels above large tight-tracked text, 24px
  card radius, always dark. The phone version should read as *the same
  product, closer to your face* — not a second product.
- Sheets slide up from the bottom; nothing important ever appears at the top
  of the screen where a thumb cannot reach it.

## Baseline ergonomics (every screen, both tiers)

- Touch targets at least 44×44px.
- Inputs at least 16px font-size, so iOS Safari never zoom-jumps on focus.
- Safe-area insets respected: content below the notch, nav above the home
  indicator.
- Pages scroll vertically like any phone web page. The desktop admin's
  "frame never scrolls" rule does **not** apply on mobile — that law belongs
  to Christine's display alone.

---

# Part 1 — The shell

## The frame

Desktop management is a 72px header, a fixed 300px identity sidebar, and a
tabbed workspace. Below 1024px all three change clothes:

```
┌──────────────────────────────┐
│ Recall              (Andy ▾) │   slim header, ~56px
├──────────────────────────────┤
│                              │
│                              │
│        the screen            │   scrolls vertically
│                              │
│                              │
├──────────────────────────────┤
│  ⌂      ▤     (➕)    ◎    ⋯ │   bottom nav, fixed
│ Over-  Shelf   Add  Miss- More│   safe-area padded
│ view                 ions    │
└──────────────────────────────┘
```

- **Header:** wordmark left, profile-switcher chip right. The desktop's clock
  and date are dropped — the phone's status bar already has a clock.
- **Sidebar:** gone. Its content moves into Overview (below). Nothing it held
  is lost.
- **Bottom nav:** five items. **Add** is the visually dominant one — a raised
  amber circle, centre position, the reason the app is on this phone.

## The More sheet

**More** opens a bottom sheet listing every destination that is not one of the
four main tabs: Contributors, NFC Cards, Insights, Settings, Activity,
Recently deleted, My info.

The list obeys the desktop's rule exactly: **a destination someone's role
cannot open is absent, not dimmed**. A co-author's sheet is simply shorter.
(Builder note: the sheet must consume the same shared tab definition as the
desktop `TabNav`, so the two can never drift.)

## Overview — the landing screen

What the sidebar and the Overview tab each showed on desktop, stacked in one
scrolling column. First thing seen after sign-in on a phone.

```
┌──────────────────────────────┐
│      (photo, centred)        │
│    Christine de Graeve       │
│  Born 23 Nov 1955 · Brussels │
│                              │
│ MEMORY SHELF                 │
│ ┌────┐ ┌────┐ ┌────┐ ┌──    │   horizontal scroll,
│ │LIVE│ │    │ │    │ │      │   live/last channel first,
│ └────┘ └────┘ └────┘ └──    │   "new channel" card last
│                              │
│ MISSIONS          View all → │
│ ┌──────────────────────────┐ │
│ │ mission card             │ │   stacked, up to 3
│ └──────────────────────────┘ │
│                              │
│ ARCHIVE HEALTH          82%  │
│ ▓▓▓▓▓▓▓▓░░                   │
│ • 4 channels without a card  │   each line → Missions
│                              │
│ RECENT ACTIVITY              │
│ · Géraldine added 3 photos   │
│ View all →                   │
└──────────────────────────────┘
```

Order is a decision, not an accident: whose archive this is, what is on her
screen now, what the family could do next, how the archive is doing, what
happened lately. Identity first, chores last.

---

# Part 2 — The Memory Shelf

A 2-across grid of the existing shelf cards, scrolling vertically. "New
channel" card first. Same card design as desktop, sized to half the width.

**Tapping a card does not navigate.** It opens a slim action sheet:

```
┌──────────────────────────────┐
│  Barcelona 1987 · CHANNEL 12 │
│                              │
│  ➕  Add memories            │   primary, amber
│  ✏️  Edit details            │   only if this person may edit
│                              │
│  Cancel                      │
└──────────────────────────────┘
```

- **Add memories** goes straight to the memories screen (Part 3, Screen B),
  scoped to this channel. This is the 90% case and it skips the edit page
  entirely.
- **Edit details** opens the existing edit page in its merely-usable mobile
  form.
- Both rows appear only for channels this person may edit. Cards they cannot
  touch still *show* on the shelf, per the shelf's existing rules; tapping one
  opens the same sheet with a single quiet line instead — *"Created by
  Géraldine — only they can add to it."*
- There is no "view" row. The phone is not a viewer.

---

# Part 3 — The Add flow

The centre of the product on mobile. **One step, one screen** — never two
concerns sharing a viewport. Each screen ends in a single sticky button.

## 3.1 The entry sheet

Tapping **➕** in the nav asks the only question that matters first:

```
┌──────────────────────────────┐
│  What would you like to add? │
│                              │
│  ▤  Add to a channel         │   → channel picker: the
│      Photos into a memory    │     channels this person
│      that already exists     │     may edit, newest first
│                              │
│  ✚  Start a new channel      │   → Screen A
│      A new memory for        │
│      Christine's shelf       │
│                              │
│  Cancel                      │
└──────────────────────────────┘
```

Both paths arrive at the same memories screen. The channel picker is a simple
list — thumbnail, title, number — not a new design.

## 3.2 Screen A — The channel (new-channel path only)

Desktop step 1's fields, one column, in this order:

```
┌──────────────────────────────┐
│ ← Cancel                     │
│                              │
│ Create a channel        № 12 │   number auto-assigned,
│                              │   shown, not editable
│ TITLE *                      │
│ [____________________]  0/·· │   counter as desktop
│                              │
│ TYPE                         │
│ [ Album │ Video │ Instr. ]   │   segmented, as desktop
│                              │
│ DATE *                       │
│ [ 2026-08          ▾ ]       │   native month picker
│ A month or a year is enough. │
│                              │
│ WHO CAN SEE THIS MEMORY      │   admin only — same three
│ [ ...as built on desktop... ]│   options and copy as built
│                              │
│ CHANNEL DESCRIPTION          │
│ [____________________]      │
│                              │
│ [ Continue to memories →  ]  │   sticky
└──────────────────────────────┘
```

Same fields, same copy, same rules as desktop — including the auto-assigned
channel number and the admin-only privacy row. Nothing new to invent here
except the layout.

## 3.3 Screen B — The memories

The screen the whole effort exists for. Replaces the desktop's drag-and-drop
zone and wide caption rows.

```
┌──────────────────────────────┐
│ ← Back                       │
│ Barcelona 1987 · CHANNEL 12  │
│                              │
│ ┌──────────────────────────┐ │
│ │  📷  Choose from photos  │ │   opens the native picker,
│ └──────────────────────────┘ │   multiple selection
│ ┌──────────────────────────┐ │
│ │  📸  Take a photo        │ │   opens the camera
│ └──────────────────────────┘ │
│                              │
│ PHOTOS — 5                   │
│ ┌────┐ ┌────┐ ┌────┐        │   3-across grid
│ │ ✓  │ │    │ │ ✓  │        │   ✓ = has a description
│ └────┘ └────┘ └────┘        │   ✕ on each to remove
│ ┌────┐ ┌────┐               │
│ │    │ │    │               │
│ └────┘ └────┘               │
│                              │
│ Descriptions are optional —  │
│ you can add them later as a  │
│ mission                      │
│                              │
│ [    Save 5 memories     ]   │   sticky; becomes a
└──────────────────────────────┘    progress bar on save
```

- Two big buttons instead of a drop zone. "Take a photo" uses the camera
  directly — the birthday-cake scenario.
- Thumbnails are a grid, not rows. A ✓ badge marks photos that already have a
  description; the gap between "5 photos" and "2 described" should be legible
  at a glance without nagging.
- The sticky button always says what it will do: "Save 5 memories". While
  uploading it shows real progress — phones are on slow connections, and
  silence reads as failure.
- Video channels accept one video; instruction channels hide the date, both
  exactly as desktop already behaves.

## 3.4 The caption sheet

Tapping a thumbnail slides up a sheet for that photo:

```
┌──────────────────────────────┐
│            ────              │
│  ┌────────────────────────┐  │
│  │                        │  │   the photo, large
│  │        (photo)         │  │
│  └────────────────────────┘  │
│                              │
│  DESCRIPTION                 │
│  [ Where, when, who is    ]  │
│  [ in it…                 ]  │
│                              │
│  DATE                        │
│  [ 2026-08 ▾ ]               │   native month picker
│                              │
│  ‹  2 of 5  ›        Done    │
└──────────────────────────────┘
```

The **‹ ›** arrows move through every chosen photo without closing the sheet —
captioning five photos is five swipes and five sentences, not five open-close
cycles. Done returns to the grid.

## 3.5 Saving

On success, the existing success screen, full-viewport. If the channel was
created for a mission, the mission completes exactly as on desktop. Failure
keeps every chosen photo and every typed word — the retry costs nothing but
the tap.

---

# Part 4 — Installed on the phone

A web app manifest and icon set make Recall installable from the browser:
"Add to Home Screen" gives every family member an app icon that opens
full-screen — no browser bars, dark splash, indistinguishable from an
installed app. Standalone display, `#0a0a0a` theme colour, opening on the
management area.

This is groundwork, not decoration: the installed web app is exactly what
later gets wrapped for the App Store. Parked for a later phase, explicitly:
share-target registration (sharing photos from the camera roll directly into
Recall) and the store wrap itself.

**Wanted from design:** the app icon. It will sit on family members' home
screens next to their banking app — it should hold its own there.

---

# What we need from the design lab

Visual design for the **designed-for-the-phone** tier only:

1. The shell: slim header, bottom nav (the ➕ especially), the More sheet.
2. Overview as a scrolling column.
3. The shelf grid and its action sheet.
4. The Add flow: entry sheet, Screen A, Screen B, the caption sheet, upload
   progress, success.
5. The app icon.

**Please keep:** the dark ground, the amber accent, the mono-label-over-large-
text motif, the 24px card radius, the existing shelf card design, and the
copy exactly as written in the built product — it is deliberate, English, and
warm.

**Please do not add:** a light mode, a hamburger menu (More is a sheet, not a
drawer), horizontal paging between tabs, any viewer or slideshow mode, or
anything on the display side of the product. The display brief in
[wireframes.md](wireframes.md) is a separate world with stricter laws.
