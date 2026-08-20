import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  KNOWN_ORPHANS,
  PINNED_LIVE,
  absolute,
  shippedModules,
  trackedSourceFiles,
} from "./shipped";

/**
 * M205 — the number-fabricating shape, forced to be classified.
 *
 * M197 established that the *prose* half of this class cannot be caught by
 * pattern: "The screen has not been on this week" is a false absence claim
 * with no absence words in it. The **numeric** half is different, and that
 * is the whole opportunity here — it has an exact signature:
 *
 *     query data defaulted with `?? []` or `?? 0`, then counted.
 *
 * `(channels ?? []).reduce(…)` renders "0 photographs in the archive" on a
 * shelf that failed to load. It is the same expression that, in M196's Add
 * flow, chose channel number 01 and cost a family their captions.
 *
 * ── Why this lists sites and not findings ────────────────────────────────
 *
 * ⛔ **A shape is not a consequence.** Feedback checked two of the candidate
 * sites on screen and found both already guarded — the page renders its
 * failure state and the count never reaches the screen. Filing twelve
 * tickets would have been twelve claims, most of them wrong.
 *
 * So this test does not assert that any site is a bug. It asserts that
 * **every site has been looked at and classified**, and it is
 * **fail-by-default**: a new one appears as a failure naming the file and
 * the expression, until somebody reads it and writes down which it is.
 *
 * ── Claim granularity, learned the hard way ──────────────────────────────
 *
 * M182's allowlist was keyed by **file**, and `AdminUpload` — exempted for a
 * harmless sentence about picked files — carried a data-loss defect through
 * the exemption unnoticed. `ShelfPage` was exempted with a reason that was
 * simply **false**, and nothing tests a reason.
 *
 * So the key here is `file :: expression`, and the verdict has to name what
 * makes the site safe rather than paraphrase the situation. Change the
 * expression and the key stops matching — which is the point: the reasoning
 * was about that expression, so it has to be re-made.
 */

const ROOT = new URL("../../", import.meta.url).pathname;

/** A site: a defaulted value that is then counted. */
interface Site {
  file: string;
  expression: string;
}

/*
  Only the shapes that produce a FIGURE.

  The first version also matched `.map` and `.filter`, and found 61 sites.
  That is not a stricter backstop, it is a weaker one: a list nobody can
  read in one sitting gets rubber-stamped, and a rubber-stamped exemption
  is exactly what let `ShelfPage` through with a false reason. `(cards ??
  []).map(…)` builds a collection; it does not assert a number to a family.
  `.length` and `.reduce` do.

  `(x ?? []).filter(…).length` is caught by the `.length` on the tail of the
  chain rather than by the `.filter`.
*/

/** `(x ?? []).length`, `(x ?? []).reduce(`, and the same through a chain. */
const DIRECT = /\(([^()]{1,80}\?\?\s*(?:\[\]|0))\)[^;\n]{0,120}?\.\s*(length|reduce)\b/g;

/** `const rows = x ?? [];` — counted somewhere else in the same file. */
const INDIRECT = /const\s+(\w+)\s*=\s*([^;\n]{1,80}\?\?\s*(?:\[\]|0))\s*;/g;

/*
  What ships, and nothing else (M209).

  This walked every `.ts`/`.tsx` on disk with no idea which of them a family
  ever loads, so 2 of its 28 keyed sites were in `Sidebar.tsx` — a file
  nothing has imported since 7 August. That is not 7% waste as a bound; it
  is 7% because one orphan happened to hold one matching shape, and eight
  more orphans could match tomorrow.

  `unknown ⇒ reachable ⇒ still keyed`: when the census cannot be read,
  `shipped` is null and nothing is excluded.
*/
const shipped = shippedModules();

function isDeadCode(rel: string): boolean {
  if (!shipped) return false;
  return (KNOWN_ORPHANS as readonly string[]).includes(rel) && !shipped.has(rel);
}

function findSites(): Site[] {
  const sites: Site[] = [];

  for (const rel of trackedSourceFiles(ROOT)) {
    if (isDeadCode(rel)) continue;
    const src = readFileSync(absolute(ROOT, rel), "utf8");

    for (const [, expr, call] of src.matchAll(DIRECT)) {
      sites.push({ file: rel, expression: `(${expr.trim()}).${call}` });
    }

    for (const [, name, expr] of src.matchAll(INDIRECT)) {
      // Counted later in the same file, or it is not this shape at all.
      const counted = new RegExp(`\\b${name}\\s*\\.\\s*(length|reduce)\\b`).test(src);
      if (counted) sites.push({ file: rel, expression: `const ${name} = ${expr.trim()}` });
    }
  }

  /*
    Deduped by key. The same expression twice in one file is one piece of
    reasoning, not two — and a `Record` cannot hold a repeated key anyway,
    which would have silently dropped one of them.
  */
  const seen = new Set<string>();
  return sites
    .filter((s) => {
      const key = `${s.file} :: ${s.expression}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => `${a.file}${a.expression}`.localeCompare(`${b.file}${b.expression}`));
}

type Verdict =
  /** The count cannot reach the screen from a failed or unread load. */
  | "guarded"
  /** Not server data — local state, a constant, a prop already vouched for. */
  | "not-query-data"
  /** Known to fabricate. Must be empty, or carry an open mission number. */
  | "fabricates";

/**
 * Every site, with the reason that makes it what it is.
 *
 * "guarded" must name **what** guards it — a door, a `listState`, an
 * `isPending` gate — not merely assert that something does. That is the
 * `ShelfPage` lesson: a reason nothing executes is a reason nobody checks.
 */
const guarded = (why: string) => ({ verdict: "guarded" as const, why });

const CLASSIFIED: Record<string, { verdict: Verdict; why: string }> = {
  // ── Overview, the workspace's front page ───────────────────────────────
  // These four were MEASURED fabricating: "0 Channels · 0 Photographs ·
  // 0 Contributors" at 40px, "0 of 0" linked, "0 of 0 done", "None this
  // week" — beside the same page in `ready` reading 8, 10, 5.
  "components/admin/OverviewMasthead.tsx :: const all = channels ?? []": guarded(
    "Rendered as `shelfUnread ? '—' : all.length`; `shelfUnread` is the channels query's own isPending||isError."
  ),
  "components/admin/OverviewMasthead.tsx :: (people ?? []).length": guarded(
    "Rendered as `peopleUnread ? '—' : contributors`, gated on the people query alone."
  ),
  "components/admin/OverviewMasthead.tsx :: const allCards = cards ?? []": guarded(
    "The NFC pill renders `cardsUnread ? '—' : `${linked} of ${allCards.length}``."
  ),
  "components/admin/OverviewMasthead.tsx :: (missions ?? []).length": guarded(
    "`missionsUnread ? '—' : `${doneMissions} of ${totalMissions} done``, and the bar's width is forced to 0%."
  ),
  "components/admin/OverviewBento.tsx :: (cards ?? []).length": guarded(
    "`cardsUnread` replaces the whole 'n of m linked' line with a sentence saying the cards could not be read."
  ),
  "components/admin/OverviewBento.tsx :: const rows = missions ?? []": guarded(
    "`total`/`percent` only reach the screen through `missionsUnread ? '—' : …` at both render sites."
  ),

  // ── Counts that never reach the screen from a bad load ─────────────────
  "components/admin/HeaderBell.tsx :: (suggestions?.groups ?? []).reduce": guarded(
    "The dot renders only on `waiting > 0`, so a failed load draws nothing; the aria-label now says 'Open Missions' while `unread`, instead of 'Nothing needs attention'."
  ),
  "components/admin/TopNav.tsx :: (missions ?? []).length": guarded(
    "`{item.badge ? … : null}` — a zero badge renders nothing at all, so no figure is asserted."
  ),
  /*
    `Sidebar.tsx` used to carry two verdicts here. It is imported by nobody
    and is now excluded from the walk by name (M209, `KNOWN_ORPHANS`), so
    its verdicts have gone with it — a sentence about code nothing walks is
    the same unexercised confidence that let `ShelfPage`'s false exemption
    stand for months.

    That file is the reason M209 exists: orphaned on 7 August, then given
    three separate corrections in thirteen days — this backstop's own first
    finding, M191's, and mine — none of which could reach a family.
  */

  // ── Insights, both forks ───────────────────────────────────────────────
  "pages/admin/InsightsPage.tsx :: (channels ?? []).reduce": guarded(
    "F87 itself. The Additions card renders `channelsUnread ? '—' : photographs`."
  ),
  "mobile/MobileInsights.tsx :: (channels ?? []).reduce": guarded(
    "F87's fork, fixed identically — the twin is why the desktop fix alone was not the fix."
  ),
  "pages/admin/InsightsPage.tsx :: const returns = insights?.most_visited ?? []": guarded(
    "`returnsState = listState({ isPending, isError, count: returns.length })` decides every branch."
  ),
  "mobile/MobileInsights.tsx :: const returns = insights?.most_visited ?? []": guarded(
    "Same `returnsState` as the desktop fork."
  ),

  // ── Lists that consult their own failure ───────────────────────────────
  "mobile/MobileOverview.tsx :: (activity ?? []).length": guarded(
    "Both branches go through `listState` with the activity query's isPending/isError."
  ),
  "mobile/MobileShelf.tsx :: const rows = channels ?? []": guarded(
    "The 'N CHANNELS' count is suppressed entirely while `channelsPending || channelsFailed`."
  ),
  "pages/admin/ShelfPage.tsx :: const all = channels ?? []": guarded(
    "Header figures render only when `!isLoading && !channelsFailed`; the grid and 'No channel matches that.' sit behind the same condition."
  ),
  "pages/admin/CardsPage.tsx :: const rows = cards ?? []": guarded(
    "`cardsState === 'ready' || 'empty'` gates the 'n of m linked' subtitle; the body reads the same state."
  ),
  "pages/admin/ContributorsPage.tsx :: (channels ?? []).reduce": guarded(
    "The '· N photographs between them' clause renders only when `!channelsPending && !channelsFailed`."
  ),
  "pages/admin/MissionsPage.tsx :: const rows = missions ?? []": guarded(
    "`missionsState` (listState) gates both the body and the '· N done this month' subtitle."
  ),
  "pages/admin/DeletedChannelsPage.tsx :: const rows = channels ?? []": guarded(
    "Both lists feed `combinedListState`, and 'Nothing has been deleted recently.' is only reachable from its 'empty'."
  ),
  "pages/admin/DeletedChannelsPage.tsx :: const fileRows = files ?? []": guarded(
    "The second half of the same `combinedListState` — one failure withdraws the claim about both."
  ),
  "pages/FamilyProfilesPage.tsx :: const profiles = data?.profiles ?? []": guarded(
    "`isPending` (not isLoading) guards the 'no profiles' branch, so a paused retry cannot reach it."
  ),
  "pages/ProfilesPage.tsx :: const others = profiles?.filter((p) => p.role !== \"user\") ?? []": guarded(
    "Same fix: the early return is on `isPending`, so the chooser cannot draw itself empty while the load is unresolved."
  ),
  "pages/Overview.tsx :: const items = channels ?? []": guarded(
    "Christine's own screen. `isPending` returns before the 'No channels yet.' branch, and `isError` has its own."
  ),

  // ── Not a load ─────────────────────────────────────────────────────────
  "pages/admin/AskPage.tsx :: (answer?.results ?? []).length": {
    verdict: "not-query-data",
    why:
      "`answer` is the state of a search this person just ran, and the whole block renders inside `{answer && …}`. " +
      "A failed search leaves `answer` null, so the count is unreachable rather than zero.",
  },

  // ── The platform owner's page ──────────────────────────────────────────
  "pages/owner/OwnerDashboard.tsx :: (data?.invitations ?? []).length": guarded(
    "`doorPending || doorFailed` now takes priority; the door's list is a different query from the one M191's gate covers."
  ),
  "pages/owner/OwnerDashboard.tsx :: const families = data?.families ?? []": guarded(
    "M191's door: `if (isPending || isError) return <OwnerDoor />` runs before any of this renders."
  ),
};

/**
 * M209 — the exclusion has to earn itself, before it is used.
 *
 * These run first on purpose. A census that saw nothing would report the
 * whole codebase dead, every exclusion would be "correct" against an empty
 * set, and the backstop would go green while walking nothing at all — the
 * exact silence it exists to prevent, dressed as a pass.
 */
describe("what ships, established before anything is excluded", () => {
  const shippedNow = shippedModules();

  it("can see the files we know are live", () => {
    /*
      The positive control. If the census cannot find `main.tsx`, it cannot
      be trusted to say `Sidebar.tsx` is absent — absence only means
      something once presence has been demonstrated on the same instrument.
    */
    expect(shippedNow).not.toBeNull();
    const missing = PINNED_LIVE.filter((f) => !shippedNow!.has(f));
    expect(missing).toEqual([]);
  });

  it("still has every orphan out of the bundle, by name", () => {
    /*
      Both directions fail loudly. A file listed here that starts shipping
      is a stale exclusion; a LIVE file that stops shipping is the dangerous
      one — it would leave the population silently — and it fails here as an
      orphan nobody wrote down.
    */
    const resurrected = KNOWN_ORPHANS.filter((f) => shippedNow!.has(f));
    expect(resurrected).toEqual([]);
  });

  it("reports what it walked and what it skipped", () => {
    const kept = findSites();
    const skipped = KNOWN_ORPHANS.length;
    // Not an assertion about the numbers — a refusal to let the population
    // silently empty out. A backstop keying nothing passes every test.
    expect(kept.length).toBeGreaterThan(20);
    expect(skipped).toBe(9);
  });
});

describe("a figure counted from a default is a claim the page cannot support", () => {
  const sites = findSites();

  /*
    The control. Both halves of this file are regexes over source, and a
    regex that stops matching finds nothing — which would make the
    classification assertion pass by having no work to do. So the sweep
    must first be shown to find the shape at all, and to find the one site
    that provably had this defect.
  */
  it("still finds the shape it is looking for", () => {
    expect(sites.length).toBeGreaterThan(5);

    // F87's site, in both forks — the one measured rendering
    // "0 photographs in the archive" on a shelf that had failed to load.
    const f87 = sites.filter((s) => s.expression.includes("channels ?? []"));
    expect(f87.length).toBeGreaterThanOrEqual(2);
  });

  it("has a verdict for every site that counts a default", () => {
    const unclassified = sites
      .map((s) => `${s.file} :: ${s.expression}`)
      .filter((key) => !(key in CLASSIFIED));

    /*
      If this fails, each line is a place where a page defaults server data
      and then counts it. That is not a bug by itself — read the site and
      decide:

        guarded         the count cannot reach the screen from a failed or
                        unread load. Say WHAT guards it.
        not-query-data  it is local state or a constant, not a load.
        fabricates      it renders a number the page does not have. Fix it,
                        or record it with the mission that will.

      Do not widen the patterns to make this pass.
    */
    expect(unclassified).toEqual([]);
  });

  /*
    M209 left two `Sidebar.tsx` verdicts behind, describing a file no longer
    in the population. A verdict about code nobody walks is exactly the kind
    of confident, unexercised sentence that made `ShelfPage`'s false
    exemption survive — so stale keys are an error, not tidy-up.
  */
  it("has no verdict for a site it no longer walks", () => {
    const walked = new Set(sites.map((s) => `${s.file} :: ${s.expression}`));
    const stale = Object.keys(CLASSIFIED).filter((key) => !walked.has(key));
    expect(stale).toEqual([]);
  });

  it("has nothing left that knowingly fabricates", () => {
    const fabricating = Object.entries(CLASSIFIED)
      .filter(([, v]) => v.verdict === "fabricates")
      .map(([key, v]) => `${key} — ${v.why}`);
    expect(fabricating).toEqual([]);
  });
});
