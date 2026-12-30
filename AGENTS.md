# Conventions

These rules apply to everyone who changes this repository, people and AI agents alike.

## Copy

- Gregor writes everything a visitor reads or hears, including labels, alt text and error messages. Never invent it.
- Where text is missing, write `COPY MISSING`. The tests fail while a page contains it.

## Components

- Pages, page layouts and content are Astro. Components of the design system are React. See [ADR 1](docs/adr/0001-react-components-astro-pages.md).
- Use React Aria hooks for interactive behavior and gestures. Do not add a second library that does the same job.
- Give every component a story file next to it, in Storybook's CSF 4 format. Prefer one story with controls over a story for each state. Attach tests with `.test()`, so that the story itself stays untouched.
- Keep documentation in Storybook to a sentence or two in the component's comment. Limit the props table to the props that matter.
- Animate with CSS first, then with the Web Animations API. Do not add an animation library.
- Hydrate a component only if it needs it, and as late as possible.

## CSS

- Write plain CSS. React components use CSS Modules.
- Layout may rely on features that are [Baseline Widely available](https://web.dev/baseline).
- Newer features are welcome for effects, inside `@supports`, as long as the page works without them.
- Respect `prefers-reduced-motion`.

## Quality

`pnpm check` runs all of these. CI runs them on every pull request, and all must pass before merging:

- **Accessibility:** WCAG 2.2 AA, full keyboard use with visible focus, and the same content without JavaScript.
- **JavaScript:** no React on pages without interactive components, and at most 100 KB compressed on any page.
- **Speed:** Lighthouse's simulated phone shows the main content within 1 second. Content that a script adds later is not measured.

The tests cover every built page and every story automatically, stories in light and dark mode. Automated checks miss things, such as clickable elements without a role and motion driven by `requestAnimationFrame`. So also go through changed pages by keyboard and read the accessibility tree.

Never replace the native cursor or take over scrolling. Ask before overriding any other browser behavior.

## Privacy

- No cookies, no third-party trackers, and nothing that would need a consent banner.
- Load nothing from other domains at runtime. The tests check this.

## Decisions

Record a decision in `docs/adr` when it is hard to reverse, surprising without context, and the result of a real trade-off.
