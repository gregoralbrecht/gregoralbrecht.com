/**
 * Fails when the main content of any built page takes longer than the budget to appear
 * on Lighthouse's simulated mid-range phone. Uses the median of several runs.
 */
import { chromium } from "@playwright/test";
import { launch } from "chrome-launcher";
import { preview } from "astro";
import lighthouse from "lighthouse";
import { routes } from "./routes.ts";

const BUDGET_MS = 1000;
const RUNS = 3;

const server = await preview({ logLevel: "error" });
const chrome = await launch({
  chromePath: process.env["CHROMIUM_PATH"] ?? chromium.executablePath(),
  chromeFlags: ["--headless", "--no-sandbox"],
});

async function measure(url: string): Promise<number> {
  const result = await lighthouse(url, {
    port: chrome.port,
    onlyAudits: ["largest-contentful-paint"],
  });
  const value = result?.lhr.audits["largest-contentful-paint"]?.numericValue;
  if (value === undefined) {
    throw new Error(`Lighthouse could not measure ${url}`);
  }
  return value;
}

try {
  for (const route of routes) {
    const times: number[] = [];
    for (let run = 0; run < RUNS; run++) {
      times.push(await measure(`http://localhost:${server.port}${route}`));
    }
    const median = Math.round(times.toSorted((a, b) => a - b)[Math.floor(RUNS / 2)] ?? Infinity);
    const passed = median <= BUDGET_MS;
    console.log(`${passed ? "pass" : "FAIL"} ${route} ${median} ms (budget ${BUDGET_MS} ms)`);
    if (!passed) {
      process.exitCode = 1;
    }
  }
} finally {
  chrome.kill();
  await server.stop();
}
