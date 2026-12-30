import { gzipSync } from "node:zlib";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { routes } from "../scripts/routes.ts";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SCRIPT_BUDGET_BYTES = 100 * 1024;
const FOCUSABLE = [
  "a[href], button, input, select, textarea, summary",
  '[tabindex]:not([tabindex="-1"])',
  ':is([role="button"], [role="link"], [role="checkbox"], [role="switch"]):not([tabindex="-1"])',
].join(", ");

/** Scrolls to the end and waits, so that late scripts, islands and effects have run. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
  await page.waitForLoadState("networkidle");
}

/** Numbers everything a keyboard user must be able to reach, and returns how many Tab stops there are. */
function markTabStops(page: Page) {
  return page.evaluate((selector) => {
    const groups = new Set<string>();
    const stops = [...document.querySelectorAll<HTMLElement>(selector)].filter((element) => {
      if (element.matches(":disabled, [inert] *")) return false;
      if (!element.checkVisibility({ visibilityProperty: true })) return false;
      if (!(element instanceof HTMLInputElement) || element.type !== "radio" || !element.name) {
        return true;
      }
      // Radio buttons with the same name share one Tab stop.
      if (groups.has(element.name)) return false;
      groups.add(element.name);
      return true;
    });
    stops.forEach((element, index) => {
      element.dataset["tabStop"] =
        element instanceof HTMLInputElement && element.type === "radio" && element.name
          ? `radio:${element.name}`
          : String(index);
    });
    return stops.length;
  }, FOCUSABLE);
}

function focusedStop(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!(element instanceof HTMLElement) || element === document.body) return null;
    return element instanceof HTMLInputElement && element.type === "radio" && element.name
      ? `radio:${element.name}`
      : (element.dataset["tabStop"] ?? null);
  });
}

/** Whether the pixels in and around the focused element change when it loses focus. */
async function focusIsVisible(page: Page) {
  const element = await page.evaluateHandle(() => document.activeElement as HTMLElement);
  const box = await element.boundingBox();
  if (!box) return false;
  const margin = 8;
  const clip = {
    x: Math.max(0, box.x - margin),
    y: Math.max(0, box.y - margin),
    width: box.width + 2 * margin,
    height: box.height + 2 * margin,
  };
  const focused = await page.screenshot({ clip, animations: "disabled" });
  await element.evaluate((node) => node.blur());
  const blurred = await page.screenshot({ clip, animations: "disabled" });
  await element.evaluate((node) => node.focus({ preventScroll: true }));
  return !focused.equals(blurred);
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
      await settle(page);
      const count = await markTabStops(page);
      const reached = new Set<string>();

      for (let step = 0; step < count; step++) {
        await page.keyboard.press("Tab");
        const stop = await focusedStop(page);
        expect(stop, `focus left the page after ${reached.size} of ${count} stops`).not.toBeNull();
        reached.add(String(stop));
        await expect(page.locator(":focus")).toBeInViewport();
        expect(await focusIsVisible(page), `stop ${stop} looks the same without focus`).toBe(true);
      }
      expect(reached.size, "some elements can't be reached with Tab").toBe(count);

      // A button after the page's own content must be the next stop, or focus is trapped.
      await page.evaluate(() => {
        const after = document.createElement("button");
        after.dataset["tabStop"] = "after";
        document.body.append(after);
      });
      await page.keyboard.press("Tab");
      expect(await focusedStop(page), "focus is trapped").toBe("after");
    });

    test("does not animate when reduced motion is requested", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() => {
        const seen: string[] = [];
        Object.assign(window, { seenAnimations: seen });
        // Resets often shorten animations to almost nothing instead of removing them.
        const record = (animation: Animation, name: string) => {
          if (Number(animation.effect?.getComputedTiming().activeDuration ?? 0) > 10) {
            seen.push(name);
          }
        };
        for (const type of ["animationstart", "transitionrun"]) {
          document.addEventListener(
            type,
            ({ target }) => {
              if (target instanceof Element) {
                for (const animation of target.getAnimations({ subtree: true })) {
                  record(animation, `${type} on ${target.localName}`);
                }
              }
            },
            true,
          );
        }
        const original = Element.prototype.animate;
        Element.prototype.animate = function animate(...args) {
          const animation = original.apply(this, args);
          record(animation, `animate() on ${this.localName}`);
          return animation;
        };
      });
      await page.goto(route);
      await settle(page);
      const count = await markTabStops(page);
      for (let step = 0; step < count; step++) {
        await page.keyboard.press("Tab");
      }
      for (const stop of await page.locator("[data-tab-stop]").all()) {
        await stop.hover();
      }
      expect(await page.evaluate(() => Reflect.get(window, "seenAnimations"))).toEqual([]);
    });

    test("shows the same content without JavaScript", async ({ browser, page }) => {
      await page.goto(route);
      await settle(page);
      const context = await browser.newContext({ javaScriptEnabled: false });
      const plain = await context.newPage();
      await plain.goto(route);
      expect(await plain.locator("body").ariaSnapshot()).toBe(
        await page.locator("body").ariaSnapshot(),
      );
      const transparent = await plain.evaluate(() =>
        [...document.body.querySelectorAll("*")]
          .filter(
            (element) =>
              element.checkVisibility() && !element.checkVisibility({ opacityProperty: true }),
          )
          .map((element) => element.outerHTML.slice(0, 200)),
      );
      expect(transparent, "content is transparent until a script runs").toEqual([]);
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
      const files: Promise<Buffer>[] = [];
      page.on("response", (response) => {
        if (response.request().resourceType() === "script") files.push(response.body());
      });
      await page.goto(route);
      await settle(page);
      const inline = await page
        .locator('script:not([src]):not([type$="json"])')
        .evaluateAll((scripts) => scripts.map((script) => script.textContent));
      const scripts = [...(await Promise.all(files)).map(String), ...inline];
      const bytes = scripts.reduce((sum, script) => sum + gzipSync(script).byteLength, 0);
      expect(bytes).toBeLessThanOrEqual(SCRIPT_BUDGET_BYTES);

      if ((await page.locator("astro-island").count()) === 0) {
        const withReact = scripts.filter((script) =>
          /["'`]react\.[a-z.]*element["'`]/.test(script),
        );
        expect(withReact.length, "React is loaded without an interactive component").toBe(0);
      }
    });

    test("loads nothing from other domains", async ({ baseURL, page }) => {
      const foreign: string[] = [];
      page.on("request", (request) => {
        const { origin, protocol } = new URL(request.url());
        if (protocol.startsWith("http") && origin !== baseURL) foreign.push(request.url());
      });
      await page.goto(route);
      await settle(page);
      expect(foreign).toEqual([]);
    });

    test("has no missing copy", async ({ page }) => {
      await page.goto(route);
      expect(await page.content()).not.toMatch(/copy[ -]missing/i);
    });
  });
}
