# Conventions

These rules apply to everyone who changes this repository, people and AI agents alike.

## Copy

- Gregor writes everything a visitor reads or hears, including labels, alt text and error messages. Never invent it.
- Where text is missing, write `COPY MISSING`. The tests fail while a page contains it.

## Components

- Pages, page layouts and content are Astro. Components of the design system are React. See [ADR 1](docs/adr/0001-react-components-astro-pages.md).
- Use React Aria hooks for interactive behavior and gestures. Do not add a second library that does the same job.
- Animate with CSS first, then with the Web Animations API. Do not add an animation library.
- Hydrate a component only if it needs it, and as late as possible.

## CSS

- Write plain CSS. React components use CSS Modules.
- Layout may rely on features that are [Baseline Widely available](https://web.dev/baseline).
- Newer features are welcome for effects, inside `@supports`, as long as the page works without them.
- Respect `prefers-reduced-motion`.

## Quality

`pnpm check` runs all of these, and CI blocks a pull request if one fails:

- **Accessibility:** WCAG 2.2 AA, full keyboard use with visible focus, and the same content without JavaScript.
- **JavaScript:** none on pages without interactive components, at most 100 KB compressed on the others.
- **Speed:** main content within 1 second on Lighthouse's simulated phone.

The tests cover every built page automatically. Automated checks miss things, so also go through changed pages by keyboard and read the accessibility tree.

Never replace the native cursor or take over scrolling. Ask before overriding any other browser behavior.

## Privacy

- No cookies, no third-party trackers, and nothing that would need a consent banner.
- Load nothing from other domains at runtime.

## Decisions

Record a decision in `docs/adr` when it is hard to reverse, surprising without context, and the result of a real trade-off.
