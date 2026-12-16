# 0018. Every icon comes from one registry, named by a string

- **Status:** Accepted
- **Date:** 2026-12-16 (in use since 2026-11-17)

## Context

Components drew their icons each in their own way: a Lucide element passed as a prop, wrapped in a
span with the same two CSS rules, sized and hidden from assistive technology case by case. An icon
prop typed as a React element accepted any element, so nothing kept the set small or the sizes and
`aria-hidden` consistent, and an agent could not tell which icons existed.

## Decision

- `ui/Icon/icons.tsx` is the only file in the design system that imports `lucide-react`. Its
  `DS_ICONS` maps each kebab-case name to the element and to a `usedIn` line saying who draws it.
  ESLint rejects a `lucide-react` import anywhere else in the design system.
- `Icon` draws every icon: a box that centres the SVG, sizes it from `--icon-size` and hides it
  from assistive technology unless it gets a `label`.
- An `icon` prop takes a name (`icon="search"`, typed `IconName`), never an element. A component
  sizes its icon by writing `--icon-size` from its own tier-3 token in the class it passes.
- A new icon goes into the registry under its current Lucide name, not an old alias, with its
  `usedIn` line.
- Where an icon sits follows the component: `icon` and `iconPosition` for one icon on either side
  of the text (`Button`), `iconStart` and `iconEnd` for a form control whose own parts hold fixed
  places (`Input`, `Select`).

## Consequences

- Moving from element props to names was a breaking change, in v0.5.0.
- The "Used in the Design System" story renders the registry itself, so the documented set cannot
  drift from the real one, and the props table lists every valid name.
- Icons are stroked in `currentColor` and take the colour of their text; a decorative icon is
  never read out twice.
- An icon the registry lacks cannot be used until someone adds it, which keeps the set deliberate.
