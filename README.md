# gregoralbrecht.com

The source of Gregor Albrecht's personal website.

It is built in public, partly by AI agents. Decisions with lasting effects are recorded in [`docs/adr`](docs/adr), and the rules that people and agents follow are in [`AGENTS.md`](AGENTS.md).

## Stack

- [Astro](https://astro.build) for pages, page layouts and content, built as a static site
- [React](https://react.dev) and [React Aria](https://react-aria.adobe.com) hooks for components
- Plain CSS
- TypeScript 7, checked with Astro's experimental [content mapper](https://www.npmjs.com/package/@astrojs/ts-content-mapper)
- oxfmt, oxlint and Stylelint
- Playwright, axe and Lighthouse for the quality checks

## Commands

Requires Node.js 22.23.4 or newer and [pnpm](https://pnpm.io).

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `pnpm install`    | Installs the dependencies                     |
| `pnpm dev`        | Starts the development server                 |
| `pnpm build`      | Builds the site into `dist/`                  |
| `pnpm format`     | Formats all files                             |
| `pnpm lint`       | Lints TypeScript, React and CSS               |
| `pnpm typecheck`  | Checks types, including in Astro files        |
| `pnpm test`       | Runs the browser tests against the built site |
| `pnpm test:speed` | Checks the loading time of the built site     |
| `pnpm check`      | Runs everything that CI runs                  |

The tests need a browser once: `pnpm exec playwright install chromium`. To use an installed one instead, set `CHROMIUM_PATH`.

## License

The code is under the [WTFPL](LICENSE) and comes without any warranty. Writing, images, photos of people and testimonials have [different terms](LICENSE-CONTENT.md).
