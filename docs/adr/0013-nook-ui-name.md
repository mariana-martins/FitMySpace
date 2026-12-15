# 0013. The design system is named Nook UI

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

The design system was called "FitMySpace Design System", after the app it was built for. Its
components, tokens and most of its patterns do not depend on a search engine for home organisation
products: a button, a dialog or a filter bar serves any calm, accessible interface. The product name
in the system's title, Storybook, `llms.txt` and examples tied it to one app, and made it harder to
present and grow on its own.

## Decision

- The design system is named **Nook UI**. FitMySpace is the first app built on it.
- The README, the Introduction page, the Storybook sidebar, `llms.txt` and the Figma link say
  Nook UI.
- What is already generic stays: the `src/components/design-system/` folder, the
  `@/components/design-system` import, the `--ds-` token prefix and the `Design System/…` story
  titles. Renaming them would break imports, links and story ids for no gain while the system lives
  in this repository.

## Consequences

- No public API changes; the rename is not a breaking change.
- Publishing Nook UI as its own package, or its Storybook at its own address, is a later decision.
  It would move the import path, the Storybook URL (today it follows the repository name) and the
  CI, and would need a record of its own.
- Dated records (the changelog, the inspection reports, the migration plan, earlier ADRs) keep the
  old name, the one in use at the time.
