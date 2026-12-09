# 0011. Styling is CSS Modules in tokens, in the app as in the design system

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

The app began on Tailwind CSS 4. The design system was built beside it in CSS Modules on Style
Dictionary tokens, and the migration moved every component onto it. After that, Tailwind was left
with two jobs: the app's layout (about 80 class strings in 12 files) and the CSS reset, Preflight,
which `globals.css` also loaded into Storybook.

Two ways of styling cost the project twice:

- **Sizes outside the tokens.** The layout read Tailwind's scale (`px-6`, `gap-10`, `mb-14`), not
  `semantic.spacing.*`, so the app's rhythm could drift from the design system's with no check.
- **A cascade trap.** Tailwind's utilities sit in a cascade layer, which loses to the unlayered
  CSS Modules whatever the specificity. During the migration a class did nothing four times (the
  card's price, the search submit, the page heroes, the store `Select`), each found by eye.
- **A hidden dependency.** 22 design-system rules set a `border-width` with no `border-style`,
  relying on Preflight's `border: 0 solid`, and the components leaned on its zeroed margins,
  lists and form fonts without saying so.

## Decision

- Every style in `src/` is a CSS Module (or `globals.css` for the body) that reads `--ds-semantic-*`
  and `--ds-component-*` tokens. The app's layout lives in each page's or organism's module; the
  page column is written once, in `src/app/container.module.css`.
- A value the app needs and no token holds gets a tier-2 role first (`semantic.size.header`,
  `semantic.size.field.sm`), or rounds to the nearest token where the look allows it.
- The design system owns its reset: `design-system/reset.css`, kept to what the components are
  drawn on, in `@layer reset` so every module still wins. `globals.css` loads it first, in the app
  and in Storybook.
- Wide and phone layouts are media queries in range syntax, with the breakpoint token in a comment
  (ADR 0004).
- Tailwind, `tailwind-merge`, the PostCSS config and `cn()` are gone; classes join with `clsx`.

## Consequences

- One way to style, which Stylelint checks everywhere: unknown tokens and tier-1 tokens fail in
  the app's CSS as in the design system's.
- No utility classes to reach for: a quick layout tweak means a class in a module. Layout that
  repeats across pages belongs in a shared module or a design-system component (`PageHero`), not
  copied.
- The reset is ours to keep: a component that needs a browser default back sets it itself.
- The rendered pages did not move: the app's pages were compared pixel by pixel before and after
  Tailwind left, at four widths.
