import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const executablePath = process.env["CHROMIUM_PATH"];

/** Runs every story and its tests in one color scheme. */
function chromium(colorScheme: "light" | "dark") {
  return {
    browser: "chromium" as const,
    name: colorScheme,
    provider: playwright({
      contextOptions: { colorScheme },
      ...(executablePath ? { launchOptions: { executablePath } } : {}),
    }),
  };
}

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [storybookTest({ storybookScript: "pnpm storybook" })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [chromium("light"), chromium("dark")],
          },
        },
      },
    ],
  },
});
