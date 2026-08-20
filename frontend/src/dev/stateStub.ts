import { focusManager } from "@tanstack/react-query";

/**
 * M199 — putting a real admin page into a state production cannot show.
 *
 * Feedback declined to take the owner's PIN through a tool channel, and was
 * right to: an authorisation relayed is not an authorisation given. But that
 * left nineteen profile-gated pages that nobody could look at in any state
 * except the one the live database happens to be in. A credential would have
 * unblocked one sweep. This unblocks every future one, for any seat, at any
 * width, with no credential in play.
 *
 * ── Why the stub sits on `fetch` and not on the query cache ──────────────
 *
 * Seeding `queryClient.setQueryData` would mean knowing every page's query
 * keys — nineteen pages, several keys each, and a new page tomorrow that
 * this harness would silently not cover. A harness with an unwalked page is
 * the same failure as M197's unwalked directory: silence that looks like a
 * pass.
 *
 * Every page reaches the server through `api` in `lib/api.ts`, which is one
 * `fetch` call. Standing in front of that covers all nineteen and every page
 * written after them, without naming any of them.
 *
 * ── What each mode actually does ─────────────────────────────────────────
 *
 * `ready` does **not** stub. It passes through to the dev backend, so
 * "ready" is real data with real shapes rather than nineteen pages of
 * fixtures I invented — and invented fixtures are exactly the replica
 * problem the first gallery warned about ("a replica tests the replica").
 * If the backend is not running, `ready` degrades to the error state, and
 * the gallery says so rather than pretending.
 *
 * `paused` is produced for real, not simulated: the focus manager is forced
 * false and one retry is allowed, which is precisely the M195 mechanism
 * (`canContinue` requires `focusManager.isFocused()`, unconditionally). It
 * is worth being able to see, because on every page that reads `listState`
 * it should look identical to `loading` — `listState` keys on `isPending`,
 * and paused is pending. A page where it looks like anything else is a
 * finding.
 */
export type StubMode = "ready" | "empty" | "error" | "notfound" | "paused";
export type StubRole = "admin" | "co_author" | "user";

interface Active {
  mode: StubMode;
  role: StubRole;
}

let active: Active | null = null;
let realFetch: typeof window.fetch | null = null;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * The session answer, given in every mode.
 *
 * Without this the page under test would fail its own guard before it
 * rendered anything, and the harness would only ever show the sign-in
 * redirect. It is also how `role` reaches the page: the real `AuthProvider`
 * runs unmodified and simply believes this, so the role branches under test
 * are the page's own, not a fake context standing in for them.
 */
function sessionFor(role: StubRole): unknown {
  return {
    device: true,
    family: true,
    profile: {
      id: "dev-profile",
      name: role === "admin" ? "Dev Admin" : role === "co_author" ? "Dev Co-author" : "Christine",
      role,
    },
  };
}

async function stubbed(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const marker = url.indexOf("/api/");

  // Anything that is not a backend call — a media URL, a source map — goes
  // straight through untouched.
  if (!active || marker === -1) return realFetch!(input, init);

  const path = url.slice(marker + "/api".length).split("?")[0];

  if (path.startsWith("/auth/session")) return json(sessionFor(active.role));

  switch (active.mode) {
    case "ready":
      return realFetch!(input, init);
    case "empty":
      return emptied(input, init);
    /*
      404 is a different answer from 503, and M201 is the whole reason this
      mode exists.

      Three pages said "not found" for every failure. Fixing that means the
      *other* branch has to stay reachable too — otherwise the repair is
      unverifiable and the next person could delete the real "not found"
      without anything complaining. A dev backend will not 404 a bogus id
      without a session, so the harness serves it.
    */
    case "notfound":
      return json({ error: "Not found" }, 404);
    case "error":
    case "paused":
      return json({ error: "The archive could not be reached." }, 503);
  }
}

/**
 * "Every list came back with nothing in it, and everything else is real."
 *
 * The first version of this invented the answers: `[]` for most paths and
 * `{}` for a hand-kept list of endpoints thought to return objects. Five
 * pages threw, and every one of those five was **my** fault, not theirs —
 * a page handed `[]` where the server would have sent a subject reads
 * `undefined.split` and dies, which says nothing at all about how it behaves
 * when the archive is genuinely empty. Five false alarms in one sweep is the
 * same verdict as M197's rejected detector: worse than not looking.
 *
 * So nothing is invented now. The real request goes out, and only a
 * **top-level array** is replaced with an empty one. Every other shape is
 * whatever the server actually sends, so a page that still throws is
 * throwing on a real payload — a finding rather than an artefact.
 *
 * Two consequences, both stated rather than hidden: this needs the dev
 * backend, and a list nested *inside* an object is left as it is. The second
 * is a real gap in the mode's reach, not a claim that no such list exists.
 */
async function emptied(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const res = await realFetch!(input, init);
  if (!res.ok) return res;

  const body = await res.clone().text();
  try {
    return Array.isArray(JSON.parse(body)) ? json([]) : res;
  } catch {
    return res;
  }
}

export function installStub(config: Active): void {
  active = config;
  if (!realFetch) {
    realFetch = window.fetch.bind(window);
    window.fetch = stubbed;
  }
  // The real M195 pause: a retry that cannot continue because the document
  // is not focused. Forced here rather than imitated, so what the gallery
  // shows is the state itself.
  focusManager.setFocused(config.mode === "paused" ? false : undefined);
}

export function removeStub(): void {
  if (realFetch) {
    window.fetch = realFetch;
    realFetch = null;
  }
  active = null;
  // Leaving this forced would silently pause every retry in the app for the
  // rest of the session — the very bug this harness exists to display.
  focusManager.setFocused(undefined);
}
