import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prefetchMedia } from "./services/prefetch.js";
import { checkSchema, describeFailures, mustRefuseOnMismatch } from "./services/schemaPreflight.js";

/*
  Ask the database whether it has the columns this build needs, before
  serving anything (M223).

  Twice on 20 Aug 2026 a commit shipped a column list ahead of its migration,
  and both times the product broke with a sentence pointing elsewhere — "The
  contributors could not be loaded", a 500 that reads like a data problem.
  Nobody looks for an unrun migration because the failure never says
  migration.

  WHERE IT REFUSES, AND WHY ONLY THERE. The first version of this refused
  everywhere, and within the hour it had taken the development server down
  and blocked every other contributor — because the live database really is missing
  `admin_note` and `npm run dev` never set NODE_ENV, so a laptop looked like
  production. The reasoning for refusing is sound and unchanged, but it is
  reasoning about Cloud Run: there, a revision that fails to become ready
  leaves the PREVIOUS revision serving, so refusing preserves a working
  server. On a laptop there is no previous revision. Refusing preserves
  nothing — it just means no server at all, and the developer cannot reach
  the product to fix the very thing the guard is complaining about.

  The diagnosis was always the valuable half, and the message carries it. So
  outside production we say the same thing just as loudly and then serve;
  in production we still refuse.

  THE SIGNAL IS EXPLICIT, AND ITS ABSENCE MEANS PRODUCTION. `RECALL_ENV` is
  read here and set in package.json's dev script — greppable in both places,
  inferred from nothing. A missing or unreadable signal falls through to
  refusing, because the dangerous direction is a production deploy quietly
  deciding it is a laptop; the harmless direction is a laptop being told to
  set a variable.
*/
const failures = await checkSchema();
if (failures.length) {
  const report = describeFailures(failures);
  if (mustRefuseOnMismatch()) {
    console.error("\n[preflight] " + report + "\n[preflight] Refusing to start.\n");
    process.exit(1);
  }
  console.warn("\n[preflight] " + report + "\n[preflight] Serving anyway — RECALL_ENV=development.\n");
}

createApp().listen(env.port, () => {
  console.log(`[server] Recall backend listening on http://localhost:${env.port}`);

  // Only a kiosk warms its disk, and only with its own family's media. A
  // shared API pre-downloading every customer's photographs would make each
  // replica a copy of the whole product — so it is off unless a machine says
  // it is a kiosk and says whose.
  if (env.role !== "kiosk") return;

  if (!env.kioskArchiveId) {
    console.warn(
      "[prefetch] RECALL_ROLE=kiosk but RECALL_KIOSK_ARCHIVE_ID is unset — nothing to warm."
    );
    return;
  }

  // After listen, so a slow or offline start never delays boot.
  void prefetchMedia(env.kioskArchiveId);
});
