# 0017. One description per component, readable by people and agents

- **Status:** Accepted
- **Date:** 2026-12-16 (worked out in the generation tests of 2026-12-10 and 2026-12-11)

## Context

The design system is read by people in Storybook and by coding agents through the Storybook MCP.
The first generation test (2026-12-10) showed they do not read the same thing: the MCP ignores
`parameters.docs`, so descriptions kept there never reached the agent, which then invented props
and token names. Writing each description twice, once per reader, would drift.

## Decision

- Each description has one home that both the Docs page and the MCP read:
  - a component's description is the JSDoc above its function: an intro, Best Practices, Key
    Features (ending with where the other props and `ref` go), Patterns, a `@summary` and an
    `@import` from `@/components/design-system`;
  - each part of a compound component has its own JSDoc and is listed in the meta's
    `subcomponents`;
  - a story's description is the JSDoc above its export;
  - a pattern's description is its attached MDX page.
- `parameters.docs` is never used for a description.
- Stories and patterns import from `@/components/design-system`, as the app does, and a render
  that needs state is a named function passed by reference, so the code an agent copies is the
  code the app would write.
- `manifest.json` and `llms.txt` index every component, pattern and foundation page. They are
  generated from the stories, the types and the MDX pages (`npm run manifest:build`) and checked in
  CI (`npm run manifest:check`). The Token Reference page, generated with the tokens, gives every
  semantic token by name.

## Consequences

- The third generation test (2026-12-11) passed: with only the MCP, an agent built a working form
  without inventing components, props or values.
- Changing a JSDoc, a prop, a story title or a pattern description means running
  `npm run manifest:build` in the same change.
- The rules are strict and live in `AGENTS.md`; a new component follows them from its first
  commit.
- The MCP answers only while `npm run storybook` runs; `npx storybook tools docs show` prints the
  same without a server.
