# 0010. Smart organisms keep their folder once the design system owns their look

- **Status:** Accepted; its folder renamed to `src/components/app/` by
  [0012](0012-app-components-folder.md)
- **Date:** 2026-12-04
- **Supersedes:** the deletion rule of [0006](0006-migration-order.md), for organisms that hold app
  state

## Context

[ADR 0006](0006-migration-order.md) deletes a legacy component in the PR where nothing imports it
any more. That works for the drop-in components and the forms: the design system has a component
of the same job, and the call sites switch to it. The organisms are different. `ProductCard`
formats a price and dimensions, `ProductGrid` chooses between its products, loading and empty
states, and `SearchResults` reads the URL and the query cache. The design system cannot take them:
its components hold no app state, fetch nothing and own no business rule (the strict boundary in
`AGENTS.md`). Its answer for an organism is a pattern, a recipe the app composes. After the
migration the organism still exists, made of design-system components, and nothing can import a
replacement instead.

## Decision

- An organism that holds URL or query state, or formats app data, is not deleted when it migrates.
  It stays in `src/components/organisms/` as a smart component, and the migration is its
  composition: every element it draws comes from the design system, as its pattern shows, and no
  hand-written look (Tailwind colours, type, shadows) is left in it.
- An organism with no app state of its own still follows ADR 0006: it is deleted once the app
  composes its pattern directly.
- `npm run adoption` counts imports, so a migrated smart organism stays on its legacy line. The
  migration plan says which organisms are done, and the design-system side of the count is what
  moves.

## Consequences

- "The legacy folders are gone" is no longer the finish line on its own: `organisms/` keeps the
  smart components. The migration plan's "When it is done" names them.
- A reviewer checks a migrated organism by its markup and styles, not by its folder.
- The adoption report needs a way to tell a migrated smart organism from a legacy one; until it
  has one, the migration plan is the record.

## Amendment (2026-12-07): the Footer

The Footer holds no state, but it reads the app's data and routes: the rooms come from
`ROOM_LABELS` and link to the search filtered by each, and the other links name the app's pages.
The design system cannot hold either, and deleting the Footer would move them into `PageLayout`,
which migrates last. So "app state" in the decision above includes the app's own data and routes:
an organism that reads them stays in `organisms/` like the others, made of design-system components
only. An organism that reads nothing of the app still follows ADR 0006.
