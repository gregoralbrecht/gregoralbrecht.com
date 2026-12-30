import { gzipSync } from "node:zlib";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { routes } from "../scripts/routes.ts";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SCRIPT_BUDGET_BYTES = 100 * 1024;
const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

/** Numbers the elements a keyboard user must be able to reach, and returns how many there are. */
function markFocusable(page: Page) {
  return page.evaluate((selector) => {
    const elements = [...document.querySelectorAll<HTMLElement>(selector)].filter(
      (element) =>
        !element.matches(":disabled, [inert] *") &&
        element.checkVisibility({ visibilityProperty: true }),
    );
    elements.forEach((element, index) => {
      element.dataset["testFocus"] = String(index);
    });
    return elements.length;
  }, FOCUSABLE);
}

for (const route of routes) {
  test.describe(route, () => {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no detectable WCAG 2.2 AA problems in ${colorScheme} mode`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(route);
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(violations).toEqual([]);
      });
    }

    test("can be used by keyboard, with visible focus", async ({ page }) => {
      await page.goto(route);
      const count = await markFocusable(page);
      const reached = new Set<string>();

      for (let step = 0; step < count; step++) {
        await page.keyboard.press("Tab");
        const focused = page.locator(":focus");
        const id = await focused.getAttribute("data-test-focus");
        expect(id, "focus left the page before reaching everything").not.toBeNull();
        reached.add(String(id));

        await expect(focused).toBeInViewport();
        const outlined = await focused.evaluate((element) => {
          const style = getComputedStyle(element);
          return style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0;
        });
        expect(outlined, `element ${id} shows no focus outline`).toBe(true);
      }

      expect(reached.size, "some elements can't be reached with Tab").toBe(count);
    });

    test("does not animate when reduced motion is requested", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      const running = await page.evaluate(
        () => document.getAnimations().filter(({ playState }) => playState === "running").length,
      );
      expect(running).toBe(0);
    });

    test("shows the same content without JavaScript", async ({ browser, page }) => {
      await page.goto(route);
      const context = await browser.newContext({ javaScriptEnabled: false });
      const plain = await context.newPage();
      await plain.goto(route);
      expect(await plain.locator("body").innerText()).toBe(await page.locator("body").innerText());
      await context.close();
    });

    test("fits a 320 pixel wide screen without sideways scrolling", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("stays within the JavaScript budget", async ({ page }) => {
      const scripts: Promise<Buffer>[] = [];
      page.on("response", (response) => {
        if (response.request().resourceType() === "script") {
          scripts.push(response.body());
        }
      });
      await page.goto(route, { waitUntil: "networkidle" });
      const interactive = (await page.locator("astro-island").count()) > 0;
      const bodies = await Promise.all(scripts);
      const bytes = bodies.reduce((sum, body) => sum + gzipSync(body).byteLength, 0);
      expect(bytes).toBeLessThanOrEqual(interactive ? SCRIPT_BUDGET_BYTES : 0);
    });

    test("has no missing copy", async ({ page }) => {
      await page.goto(route);
      expect(await page.content()).not.toMatch(/copy[ -]missing/i);
    });
  });
}
