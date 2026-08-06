import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prefetchMedia } from "./services/prefetch.js";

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
