import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { createRequire } from "node:module";

/*
  The display reports which build it is running (041), and this is where the
  build learns its own name. Taken from package.json at build time rather
  than typed anywhere: a version a human maintains in two places is a version
  that will eventually be wrong in one of them.
*/
const { version } = createRequire(import.meta.url)("./package.json") as { version: string };

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        // Dependencies change on install, app code changes on deploy — split
        // so a deploy doesn't re-download React, and the kiosk's own eager
        // bundle stays small beside it.
        manualChunks(id) {
          if (id.includes("node_modules")) return "vendor";
        },
      },
    },
  },
});
