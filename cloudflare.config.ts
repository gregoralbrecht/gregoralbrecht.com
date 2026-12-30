import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "gregoralbrecht",
    compatibilityDate: "2026-12-17",
    // The site is only published at its own domain. Previews get workers.dev addresses.
    workersDev: false,
    previewUrls: true,
  },
});
