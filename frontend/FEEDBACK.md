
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
