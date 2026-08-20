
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
