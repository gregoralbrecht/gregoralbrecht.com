# Components in React, pages in Astro

Every component of the design system is a React component, even if it is static. Pages, page layouts and content are Astro files. The rule of thumb: if it belongs in Storybook, it is React.

The obvious alternative is to write static components in Astro and use React only for interactive ones. We decided against it because React components can't import Astro components. A static Astro button would have to be rebuilt as soon as an interactive React menu needed it.

Page layouts stay in Astro because only Astro files can decide which component is hydrated. A React layout would have to be hydrated as a whole to contain a single interactive part.

## Consequences

- Static React components are rendered to HTML at build time and ship no JavaScript.
- A page with at least one interactive component loads React, about 69 KB compressed.
- Storybook can use its official React support instead of a community framework for Astro.
- Components can't use Astro's scoped styles, so they use CSS Modules.
