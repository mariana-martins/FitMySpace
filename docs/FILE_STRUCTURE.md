# FitMySpace file structure

The app is built on the in-repo design system; the migration from the legacy components, one per
PR, is complete ([migration plan](migration-plan.md)). This page lists folders and the files that explain
them, not every component: `npm run adoption` lists which legacy and design-system components the
app still imports.

## Tree

```
FitMySpace/
├── .github/workflows/
│   ├── ci.yml                        # Format, lint, types, tokens, unit, Storybook, build, e2e, visual
│   └── storybook-pages.yml           # Publishes the Storybook to GitHub Pages after CI on main
├── .husky/                           # pre-commit, commit-msg (commitlint), pre-push (e2e)
├── .storybook/                       # main.ts (sidebar order), manager.ts, preview.tsx (decorator)
│
├── docs/
│   ├── adr/                          # Architecture Decision Records (NNNN-title.md)
│   ├── migration-plan.md             # Legacy to design system: order, map, progress
│   ├── FILE_STRUCTURE.md             # This file
│   ├── IMPLEMENTATION_SUMMARY.md
│   ├── REQUIREMENTS.md
│   └── ROADMAP.md
│
├── e2e/
│   ├── app/                          # Playwright journeys against a production build
│   ├── visual/                       # Story screenshots and their Linux baselines
│   └── support/                      # serve-static.mjs, serves the built Storybook to the visual run
│
├── llms.txt                          # Generated: the design-system index for LLMs (npm run manifest:build)
├── public/                           # images/, favicon.ico, mockServiceWorker.js (MSW)
├── scripts/
│   ├── adoption-report.mjs           # npm run adoption
│   ├── generate-ds-manifest.mjs      # npm run manifest:build / manifest:check
│   └── visual-baseline.mjs           # npm run visual:baseline
│
├── src/
│   ├── app/                          # Next.js 16 App Router
│   │   ├── layout.tsx                # Loads tokens.css before globals.css; composes the page
│   │   │                             #   frame (skip link, header, main#main-content, footer)
│   │   ├── page.tsx                  # Home: search, filters and results
│   │   ├── providers.tsx             # TanStack Query, the search transition, the frame's error boundary
│   │   ├── fonts.ts                  # DM Sans through next/font
│   │   ├── globals.css               # Loads the design system's reset; the body's style, from the tokens
│   │   ├── container.module.css      # The page column (.container, .page), shared with Navbar and Footer
│   │   ├── error.tsx, not-found.tsx
│   │   ├── global-error.tsx          # When the root layout itself fails: its own document
│   │   ├── frame-error.tsx           # The frame-failed page, for global-error and the providers
│   │   ├── about/                    # Static
│   │   ├── recent/                   # Recent arrivals (ISR), with loading.tsx
│   │   ├── products/[id]/            # Product page; no loading.tsx, so unknown ids return 404
│   │   └── api/products/             # Route handlers: search, [id], recent
│   │
│   ├── components/
│   │   ├── app/                      # The app's smart components (data, URL state), made of
│   │   │                             #   design-system components (ADR 0010, 0012); the
│   │   │                             #   legacy atoms/, molecules/ and templates/ are gone
│   │   └── design-system/            # See its README.md
│   │       ├── ui/                   # One folder per component (Name.tsx, .types.ts, .module.css,
│   │       │                         #   .test.tsx, .stories.tsx, index.tsx)
│   │       ├── patterns/             # Stories that compose several components
│   │       ├── tokens/               # Three tiers of JSON, generated tokens.css and tokens.docs.json
│   │       ├── foundations/, introduction/, changelog/, contributing/   # Storybook pages
│   │       ├── docs/                 # Storybook-only helpers
│   │       ├── manifest.json         # Generated: the component, pattern and foundation index for agents
│   │       ├── utils/                # Helpers shared by components
│   │       ├── reset.css             # The reset every component is drawn on (globals.css loads it)
│   │       └── index.ts              # The only entry point the app imports
│   │
│   ├── hooks/                        # useProducts, useSearch, usePagination
│   ├── lib/                          # API helpers, Zod schemas, query keys, search-param parsing
│   ├── types/                        # Product, Store, Room and the search types
│   ├── mocks/                        # MSW handlers, seed data, browser and server setup
│   └── __tests__/                    # App tests (Jest), mirroring the source folders
│       ├── a11y/                     # jest-axe checks
│       ├── app/, components/, hooks/, lib/
│       ├── setup.ts
│       └── utils.tsx                 # render with the providers
│
├── AGENTS.md                         # Conventions (CLAUDE.md points to it)
├── CHANGELOG.md                      # Written by npm run release only
├── eslint.config.mjs, stylelint.config.mjs, commitlint.config.js, .prettierrc
├── jest.config.js, jest.setup.js     # App and design-system unit tests
├── vitest.config.mts                 # Storybook play and a11y tests
├── playwright.config.ts              # App journeys
├── playwright.visual.config.ts       # Visual regression
├── next.config.mjs, tsconfig.json
└── package.json
```

## Tests

- App tests live in `src/__tests__/`, mirroring the source folders.
- Design-system tests sit next to their component (`ui/Button/Button.test.tsx`), and every story
  runs as a Storybook test with an axe check.
- The journeys in `e2e/app/` find things by role and accessible name only, so they survive a
  migration.

## Naming

- Components: PascalCase folders and files (`ProductCard/ProductCard.tsx`).
- Hooks: camelCase with the `use` prefix (`useProducts.ts`).
- Design-system CSS Modules: kebab-case class names (`.icon-only`).
- Tests: `.test.ts` or `.test.tsx`; journeys: `.spec.ts`.
