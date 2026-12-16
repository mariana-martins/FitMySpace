# 0019. Patterns are documented recipes, not components

- **Status:** Accepted
- **Date:** 2026-12-16 (in use since 2026-11-17)

## Context

Screens repeat the same compositions: a search form, a filter bar, a product card, a page frame.
Turning each one into a component would grow components with dozens of props and one-off styles,
and would pull app state (the URL, queries) into a design system that must stay presentational.
Leaving the compositions undocumented means each screen, and each agent, invents its own.

## Decision

- A pattern is a recipe in `patterns/<Name>/`: stories that compose existing design-system
  components, and an attached MDX page that describes it (the problem, What It Solves, When to Use,
  Anatomy, Accessibility, In the App).
- A pattern adds no component and no CSS Module. Its layout is inline `style`, its sample data is
  local or shared from `docs/`, and it never fetches. It says where the app's state goes; the app
  owns that state.
- Patterns are grouped as **Page Sections**, **Tasks**, **Pages** and **Guides**, not by Atomic
  Design levels.
- Composition over configuration: a component takes parts and children (`Card` with `CardMedia`)
  rather than a prop for every arrangement.
- A pattern that needs a missing component waits for it instead of drawing its own; the gap goes
  on the Overview's "Not in the design system yet" list.

## Consequences

- The list of gaps became the component backlog (`Sheet`, `Table`, `Tabs`, `Popover`,
  `AlertDialog`, `Combobox`).
- A pattern's code is what an agent copies through the Storybook MCP, so it imports from
  `@/components/design-system` and passes renders by reference (ADR 0017).
- The app's smart components mirror the patterns but live in `src/components/app/` (ADR 0010,
  ADR 0012).
- A composition that several screens need with the same props can still become a component later,
  through its own pull request.
