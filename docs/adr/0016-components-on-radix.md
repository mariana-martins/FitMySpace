# 0016. Interactive components are built on Radix

- **Status:** Accepted
- **Date:** 2026-12-16 (in use since the first Radix component)

## Context

Focus traps, portals, dismissable layers, roving focus, typeahead and the ARIA states that go with
them are hard to get right, and a mistake there locks out keyboard and screen-reader users.
Radix ships these behaviours for React without styles, so the look can stay entirely in the
design system's tokens and CSS Modules.

## Decision

- When Radix has a primitive for a component, the component is built on it: `AlertDialog`,
  `Checkbox`, `Dialog` (and `Sheet` on it), `Popover`, `RadioGroup`, `Select`, `Switch`, `Tabs`,
  `Toast`, `Tooltip`, and `Label` in the typography. `asChild` comes from Radix `Slot`.
- When Radix has none, the behaviour is written by hand on the WAI-ARIA Authoring Practices
  pattern, with Radix's small utilities (`useControllableState`, `composeRefs`): `Combobox`
  (ADR 0005) and `SearchField`. A component with no behaviour of its own is a styled native
  element (`Chip` is a `<button aria-pressed>`, `Input` and `Textarea` are the native fields).
- No second headless library (React Aria, Downshift, Headless UI) next to Radix.
- Radix's `VisuallyHidden` is used as it is, never wrapped or copied.
- Every component's ARIA and DOM typings are checked against MDN before its API is written.

## Consequences

- A Radix upgrade can touch many components; the Storybook play tests, Jest and the visual
  suite are what catch it.
- Behaviour follows Radix's choices: `Select` is a `<button role="combobox">` with a list in a
  portal, not a native `<select>`.
- What Radix renders in a portal sits on a named layer (`semantic.layer.*`) on its root, and is
  found in tests through `document.body`.
- A component that uses a Radix primitive with hooks is a client component (`'use client'`).
