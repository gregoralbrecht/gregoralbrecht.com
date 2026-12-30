import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://gregoralbrecht.com",
  output: "static",
  integrations: [react()],
  build: {
    // Saves a round trip before the first paint. See the speed budget in AGENTS.md.
    inlineStylesheets: "always",
  },
});
