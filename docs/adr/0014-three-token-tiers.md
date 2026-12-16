# 0014. Three token tiers, and every value is a token

- **Status:** Accepted
- **Date:** 2026-12-16 (in use since the first component tokens, 2026-06-25)

## Context

A value written straight into a stylesheet drifts: the same sage, radius or duration ends up typed
in several components, and changing the look means finding every copy. A single flat list of
tokens does not help much either: a component that reads `sage-100` directly still ties itself to a
colour instead of to what the colour is for, so a palette change still touches every component.

## Decision

- Tokens live in three tiers of JSON in `src/components/design-system/tokens/` (Brad Frost's
  method):
  - **Tier 1**: literal values (`colour.sage.100`, `spacing.4`).
  - **Tier 2, semantic**: the role a value plays (`semantic.colour.background.page`).
  - **Tier 3, component**: one component's use of a role (`component.button.…`).
- Tier 3 points at tier 2, never at tier 1: a role is added to tier 2 first. Tier 1 is not used
  outside `tokens/`, except on the pages that document it (`foundations/`, `introduction/`).
- Every value in a component's CSS is a token: colour, size, spacing, radius, border width, shadow,
  duration, easing and aspect ratio. Tokens hold values, not behaviour: a variant that only switches
  something on or off is a prop that reuses the tokens it shares.
- Sizes, spacing, shadow offsets and blurs, and durations are multiples of 4; stroke widths (1px,
  2px) are exempt. `z-index` goes only through the named `semantic.layer.*` tokens.
- Style Dictionary (`sd.config.mjs`, `npm run tokens:build`) generates `tokens.css` (the
  `--ds-*` variables), `tokens.docs.json` and the Token Reference page. They are never edited by
  hand.

## Consequences

- The rules are checked, not only written down: `tokens.tiers.test.ts` (tier 3 never reaches
  tier 1), `tokens.usage.test.ts` (no tier 1 in `src` outside its pages), Stylelint (unknown
  `--ds-*` names, tier-1 names, a literal `aspect-ratio`), `tokens.contrast.test.ts`,
  `tokens.breakpoints.test.ts`, `tokens.layers.test.ts`, and `npm run tokens:check` in CI.
- A new value costs a step: a semantic role first, then the component token. In return, a palette
  or spacing change happens in tier 1 or 2 and reaches every component.
- Removing or renaming a token is a breaking change (ADR 0015), as removing
  `component.switch.track.gap` was.
- The Figma variables mirror the tokens but follow them (ADR 0001); `npm run figma:drift` lists
  what changed since the last sync.
