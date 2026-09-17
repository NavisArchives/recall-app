# Recall — page-by-page wireframes

A written description of every screen as it exists today, for use as a design
brief. Everything below is the built behaviour, not a proposal.

---

## What this product is

A memory archive for one person, Christine, who has Alzheimer's. Photographs
and videos are grouped into numbered **channels**. She opens one by placing a
physical object on an NFC reader, or by typing its two-digit number. Family and
carers add memories remotely from their own devices.

**Two audiences, one codebase:**

| | Christine | Family and carers |
|---|---|---|
| Where | A TV or PC in her living room, always on | Their own phones and laptops |
| Language | English | English |
| Input | An NFC reader and a remote — numbers, arrows, OK. No mouse assumed. | Normal keyboard and mouse |
| Skill | Cannot be expected to learn or remember anything | Ordinary adults |

The display half must be legible from a sofa, several metres away. The
management half is an ordinary web app.

---

## Hard constraints

- **The screen never scrolls.** It is a fixed pane the size of the viewport,
  like a television. Only inner regions scroll (a thumbnail strip, a long list).
- **Header is exactly 20% of viewport height** on every screen except the two
  sign-in screens, which are deliberately bare.
- **Landscape, minimum 1024px.** A Raspberry Pi or small PC in Chrome kiosk
  mode. Must not break on mobile, but is not optimised for it.
- **One theme, always dark.** There is no light mode and no toggle.
- **A blurred copy of the current photograph fills the background** of every
  display screen, behind an angled scrim that keeps the left column readable.

---

## Design tokens in use

```
Ground        #0a0a0a
Text          #ffffff / 60% / 45%
Accent        oklch(0.68 0.13 55)   warm amber
Accent soft   oklch(0.78 0.1 55)    active dots, counters
Hairline      white 22% / white 12%
Card radius   24px
Header height 20vh

Type          Roboto (display), Roboto Mono (clock, labels, hints)
              Display sizes scale with viewport height, so the 1600x900
              proportions hold on any screen.
```

**Structural motif:** small uppercase mono labels with wide letter-spacing sit
above large tight-tracked text. The clock and channel number are the two
biggest things on the display.

---

# Part 1 — Sign in

## `/login` — Level 1, the installation

**Who:** whoever sets the machine up, once. Then not again for 30 days.

**Purpose:** is this a trusted machine? Not *who is using it*.

```
┌──────────────────────────────────────────┐
│                                          │
│                 Recall                   │  small wordmark
│                                          │
│         INSTALLATION                     │  mono label
│         [_________________]              │
│                                          │
│         ACCESS CODE                      │  mono label
│         [XXXX-XXXXXXXX]                  │  monospace, obscured
│                                          │
│         [      Sign in      ]            │  amber, full width
│                                          │
└──────────────────────────────────────────┘
```

- No header, no clock, no channel number. Nothing reveals whose home this is
  before the machine is trusted.
- One error message for every kind of failure, so it never leaks which codes
  exist: *"Invalid credentials."*

---

## `/profiles` — Level 2, who is at the keyboard

**Who:** everyone, every time a session expires. Reached by pressing `99`.

**Purpose:** switching people without signing the machine out.

```
┌──────────────────────────────────────────┐
│                                          │
│                ( photo )                 │  180px round
│                Christine                 │  24px+
│                                          │
│                                          │
│    (photo)   (photo)   (photo)           │  110px round
│     Andy    Géraldine  Suzanne           │
│      ▲                                   │
│    amber ring = admin                    │
│                                          │
└──────────────────────────────────────────┘
```

- **Christine is first and largest.** Her card has no ring and no role label.
- **Her card opens straight to her photographs — no PIN.** The product exists
  because she cannot reliably recall things; a keypad in front of her own
  memories would defeat it. Physical access to her home is the boundary.
- Everyone else has a 6-digit PIN.

**PIN state** (after tapping any card except hers):

```
┌──────────────────────────────────────────┐
│                ( photo )                 │  selected card enlarges
│                  Andy                    │  others fade to 30%
│                                          │
│            ● ● ● ○ ○ ○                   │  fills as typed
│                                          │
│          Incorrect PIN.                  │  dots shake, turn red
│                                          │
│         ← Back to profiles               │
└──────────────────────────────────────────┘
```

- Five wrong attempts locks that profile for 15 minutes, with a countdown.
- Correct: dots turn green, *"Welcome, Andy"*, then a 600ms pause before moving.

---

# Part 2 — The display (Christine)

Shared header on all four screens:

```
┌──────────────────────────────────────────────────────────┐
│ CHANNEL          21:34            00 → all channels      │
│ 06             Monday 3 August    98 → home              │  20vh
│                                   10 → people · 11 → guide│
└──────────────────────────────────────────────────────────┘
```

The right column becomes contextual inside a channel — a scroll hint and an
amber **"4 OF 9"** counter.

---

## `/vision` — Home

> Her screen moved off `/` on 18 Sep 2026. `/` was two products — the
> marketing page for a stranger, the kiosk for a paired machine — so pressing
> the logo on a public page opened Christine's display on any laptop that had
> been paired. `/` is the front door now and only decides where you go: a
> paired machine is redirected here, everyone else gets the landing page.
> `/welcome` is the landing page unconditionally, and is what every public
> logo links to.


```
│              Good evening, Christine          │  greeting flips at 18:00
│                                               │
│           WELCOME TO RECALL                   │  very large
│                                               │
│        How would you like to begin?           │
│                                               │
│  ┌─────────────────┐  ┌─────────────────┐    │
│  │ ⬚ Option 1      │  │ # Option 2      │    │
│  │ Place an object │  │ Type a channel  │    │
│  │ on the reader   │  │ number          │    │
│  └─────────────────┘  └─────────────────┘    │
```

**Design note:** this screen is currently plain — flat black, no photograph
behind it. It is the screen she sees most often and the weakest one visually.

---

## `/channel/:number` — a memory

The most important screen in the product.

```
┌──────────────────────────────────────────────────────────┐
│ CHANNEL 06        21:34       Scroll for the next photo  │
│                               1 OF 9                     │
├──────────────────┬───────────────────────────────────────┤
│ album · added by │                                       │
│ Géraldine        │        ┌───────────────────┐          │
│                  │        │                   │          │
│ GÉRALDINE        │        │   the photograph  │          │
│                  │        │                   │          │
│ 14 June 1998     │        └───────────────────┘          │
│                  │                                       │
│ On the Grand-    │     [thumb][thumb][thumb][thumb]      │
│ Place, a festive │          ● ○ ○ ○ ○ ○ ○ ○ ○            │
│ afternoon.       │                                       │
│                  │                                       │
│ (o) Géraldine    │                                       │
│     Daughter     │                                       │
└──────────────────┴───────────────────────────────────────┘
   40% text                    60% media
```

- **The date and caption change with each photograph**, not per channel.
- The remote's arrows move between photos and **wrap** at either end; OK plays
  or pauses a film. The wheel, thumbnails and dots also work, unadvertised.
  Active thumbnail carries a 3px amber ring.
- The blurred background follows whichever photo is showing.
- The thumbnail strip scrolls horizontally when there are more than fit.

---

## `/overview` — all channels

A grid of every channel: number, title, thumbnail. The way in when she does not
have an object to hand.

**Design note:** currently a plain grid. Intended as horizontal-scrolling
200×280 cards, not yet built.

---

## `/social` — the people

Cards for each person: round photo, name, relationship. No contact details are
ever sent to the display.

---

## An instruction channel — e.g. `/channel/03`

**There is no separate guides screen, and channel 11 is not reserved (045).**
An instruction is a channel like any other: it has its own number, she reaches
it by scanning or typing that number, and `Channel.tsx` renders it as a
sequence rather than an album. A menu listing every instruction channel used
to live at `/guides` on channel 11; it duplicated the channels it listed, and
gave her two ways to reach one thing.

A numbered sequence with a photograph per step. Currently holds a
"my breakfast" routine — six photographs showing porridge being made.

```
Step 1  [photo]  Pour the oats into the bowl.
Step 2  [photo]  Add the milk.
Step 3  [photo]  Set the microwave to 3 minutes.
```

---

# Part 3 — Management

Same header, but the right column becomes `Andy · Change profile`, and the
left becomes a back link instead of a channel number.

**The dashboard is one page for two roles.** Layout and components are
identical; the role only decides what is interactive. An unavailable action is
greyed to 35% and inert — no tooltip, no lock icon, no explanation. Only the
people section is removed outright, because it holds others' contact details.

---

## `/admin` — dashboard

```
┌──────────────────────────────────────────────────────────┐
│ ← Christine's screen   21:34        Andy · Change profile│
├──────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────┐ │
│ │ (photo)  Christine de Graeve          ┌────┐ ┌────┐  │ │
│ │          Born 23 November 1955        │ 7  │ │ 4  │  │ │
│ │          Brussels 1000                │chan│ │peop│  │ │  admin only
│ │          Brussels                    └────┘ └────┘  │ │
│ └──────────────────────────────────────────────────────┘ │
│                                                          │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐            │
│ │+ Create a  │ │+ Add a     │ │⚡ AI        │            │
│ │  channel   │ │  person    │ │  Coming soon│           │
│ └────────────┘ └────────────┘ └────────────┘            │
│                    ▲ greyed for co-author  ▲ always greyed│
│                                                          │
│ Existing channels              Recently deleted →        │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ N° │ Title      │ Type  │ Access │ Author │ Action   │ │
│ │ 05 │ Christine  │ album │ 🌐 All │ Andy   │ Edit     │ │
│ │ 06 │ Géraldine  │ album │ 🔒 Priv│ Géral. │ Edit     │ │
│ └──────────────────────────────────────────────────────┘ │
│                                                          │
│ Registered people            ← absent entirely for       │
│ ┌──────────┐ ┌──────────┐      a co-author              │
│ │(o) Joëlle│ │(o) Marc  │                                │
│ │ Sister   │ │ Son      │                                │
│ │   active │ │   active │                                │
│ └──────────┘ └──────────┘                                │
└──────────────────────────────────────────────────────────┘
```

**Co-author sees the same page** minus the stat badges and the people section,
with "Add a person" greyed, no delete anywhere, and Edit live only on their own
rows. Their table is headed *"My contributions"*.

---

## `/admin/create-entry` — add a memory, three steps

```
  ✓ The channel ──── ② The memories ──── ③ Sharing
```

Completed steps show a check and stay clickable; steps ahead do not.

| Step | Contains |
|---|---|
| 1 | Channel number (free numbers only), title, date, Album/Video |
| 2 | Drag-and-drop zone, file list, a caption and date per file |
| 3 | Description, privacy, author, and a summary before saving |

Privacy is three cards, each explaining who it means in words:
🔒 Private · 👥 Selected people · 🌐 Everyone.

---

## `/admin/edit-channel/:id`

The same fields, pre-filled, plus a strip of the channel's existing photographs.

- **The channel number cannot be changed** — an object in the house is printed
  with it. Explained in place rather than silently disabled.
- **Archiving lives here**, behind a two-step confirm, and only for an admin.
  It is not a link in a table row next to "Edit".

---

## `/admin/archived` — recently deleted

```
│ RECENTLY DELETED                                         │
│ These no longer appear on Christine's screen, but        │
│ nothing has been erased. You can put them back.          │
│                                                          │
│ │ N° │ Title    │ Type  │ Deleted on   │ Restore │       │
```

Nothing is ever destroyed. Empty state: *"Nothing has been deleted."*

---

## `/admin/create-author` — add a person

Name, relationship, email, phone, birthday, role, description, photo.

Role is a two-way choice — **Co-author** or **User**. An admin can only be made
directly in the database, never from a form.

On success the screen becomes a single large PIN with a copy button:

```
│           Géraldine has been added                       │
│                                                          │
│                  3 9 0 7 4 7                             │  very large, amber
│                                                          │
│            [ Copy code ]    [ Done ]                     │
│   Write this down now — it will not be shown again.      │
```

The PIN is also emailed. It is stored only as a hash, so this is genuinely the
last time it can be read.

---

# Where design help is most wanted

Ranked by how much they would improve the product:

1. **`/vision` Home.** The screen Christine sees most, and the plainest. Flat black,
   no photograph, two generic cards. It should feel like walking into a room
   that knows her.
2. **`/overview`.** Currently an undifferentiated grid. Wants to feel like
   choosing a record from a shelf — horizontal, tactile, physical.
3. **Instruction channels.** Functional but plain. They are instructions for
   someone who is confused, and should feel calm and unhurried.
4. **The display's empty and error states.** "Channel not found" is currently
   just centred text. She may well land there by accident, and it should not
   feel like a failure.
5. **`/social`.** Faces are the point; the cards are small and undifferentiated.

**Please keep:** the fixed non-scrolling screen, the 20% header with clock and
channel number, the blurred photograph behind everything, the amber accent,
and Christine's card being the largest thing on the profile chooser.

**Please do not add:** a light mode, page scrolling, hover-dependent
interactions on the display, or anything that requires her to remember a step.
