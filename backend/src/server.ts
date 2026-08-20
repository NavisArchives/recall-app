import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prefetchMedia } from "./services/prefetch.js";
import { checkSchema, describeFailures } from "./services/schemaPreflight.js";

/*
  Ask the database whether it has the columns this build needs, before
  serving anything (M219).

  Twice on 20 Aug 2026 a column list shipped ahead of its migration, and both
  times the product broke with a sentence that pointed elsewhere — "The
  contributors could not be loaded", a 500 that reads like a data problem.
  Nobody looks for an unrun migration because the failure never says
  migration. So the process asks once, at boot, and refuses to start if the
  answer is no.

  Refusing is the kind thing to do on Cloud Run: a revision that fails to
  become ready leaves the PREVIOUS revision serving, so the last build that
  matched the database keeps working. Starting anyway would replace a working
  server with one that 500s every admin request.

  Skipped under test, where the client is a recorder rather than a database.
*/
if (process.env.NODE_ENV !== "test") {
  const failures = await checkSchema();
  if (failures.length) {
    console.error("\n[preflight] " + describeFailures(failures) + "\n");
    process.exit(1);
  }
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
