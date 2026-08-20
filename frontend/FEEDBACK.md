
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
