# 0009. Stories in CSF 4

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Storybook 11 makes CSF 4 (`preview.meta()`, `meta.story()`) the recommended story format. CSF 3 is
still supported, with no end date. Our 70 story files were CSF 3: each meta cast with
`satisfies Meta`, each story typed `StoryObj`, and the test-only interaction copies spread the
story they copy. Every play function rebuilt its queries with `within(canvasElement)` and used the
imported `userEvent`, a new session on every call. The fixed story set (Default, All Sizes, With
Icons, Disabled, Pseudo States, recipes) also left states outside it to the author's memory: Badge
had no long-text story, so its overflow showed up only when the app adopted it.

## Decision

- Every story file is CSF 4, converted with `npx storybook automigrate csf-factories`. Story files
  import the preview through the subpath `#.storybook/preview` (`imports` in `package.json`).
- A test-only interaction copy is `Name.extend({...})`.
- `play` takes `canvas` and `userEvent` from its context. `within(document.body)` stays for what
  Radix renders in a portal, which `canvas` cannot see. A helper that clicks receives the context's
  `userEvent` as an argument.
- The fixed story set stays, because its grids document every variant on one page with few
  screenshots. Every state the component can reach that the set does not show gets its own story.

## Consequences

- Args and addon parameters are type-checked, and a story no longer needs a type cast.
- One `userEvent` session per story, the one the Interactions panel logs.
- `@storybook/addon-designs` has no CSF 4 types, so the `design` parameter stays unchecked.
- The stories are in the format the Storybook MCP and Storybook's own generators write.
- Finding the states each existing component still lacks is a separate pass.
