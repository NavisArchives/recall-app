import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prefetchMedia } from "./services/prefetch.js";

createApp().listen(env.port, () => {
  console.log(`[server] Recall backend listening on http://localhost:${env.port}`);

  // Warm the on-disk cache in the background so the display never waits for a
  // download. Runs after listen so a slow or offline start never delays boot.
  void prefetchMedia();
});
