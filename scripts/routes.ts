import { globSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

/** Every page of the built site, so new pages are tested without being listed anywhere. */
export const routes = globSync("**/*.html", { cwd: dist })
  .map((file) => `/${file.replaceAll("\\", "/").replace(/(^|\/)index\.html$/, "$1")}`)
  .toSorted();

if (routes.length === 0) {
  throw new Error("No built pages found. Run `pnpm build` first.");
}
