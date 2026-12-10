# 🗺️ Project Roadmap & Execution Plan (FRONTEND)

Phases 1 to 5 are the first version of the app; 6 to 8 rebuilt its look on an in-repo design
system. What was built is in [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md).

## Phase 1: Environment Setup & Tooling 🏗️

- [x] Initialize Next.js project with TypeScript and App Router.
- [x] Install and configure TailwindCSS 4 (removed in Phase 8).
- [x] Setup ESLint, Prettier, and Prettier-plugin-sort-imports.
- [x] Configure Husky for pre-commit hooks.
- [x] Initialize Jest and React Testing Library environment.
- [x] Setup `new-component` templates for faster development (dropped: the design system's
      folder per component, with `Button` as the reference, took their place).

## Phase 2: Architecture & Data Mocking ⚙️

- [x] Configure MSW (Mock Service Worker) with realistic product data.
- [x] Setup React Query Provider and basic fetch services.
- [x] Define TypeScript Interfaces for Products, Stores, and Rooms.

## Phase 3: UI Foundation (The Home Edit Style) 🎨

- [x] Create Global Styles and Typography settings in Tailwind 4 (now design tokens).
- [x] Develop Base UI Components with Radix UI (Button, Input, Select, Dialog), since replaced
      by the design system's.
- [x] Implement Layout components (Navbar, Footer, Container).

## Phase 4: Feature Implementation 🚀

- [x] **Search Engine:** Build the Home page with the search bar and logic.
- [x] **Results Grid:** Create the product card and responsive grid.
- [x] **Filtering System:** Implement Room and Store filters using React Query state.
- [x] **Pagination:** Implement pagination for search results.
- [x] **Recent Arrivals:** Build the page using ISR (Incremental Static Regeneration).
- [x] **About Page:** Static page with project details.
- [x] **Product Details:** Build dynamic product detail page.

## Phase 5: Testing & Quality Assurance 🧪

- [x] Unit tests for individual components (Atoms, Molecules, Organisms).
- [x] Integration tests for the search and filter flow using RTL and MSW.
- [x] Accessibility audit using `jest-axe` to ensure WCAG compliance.

## Phase 6: Design System 🧩

- [x] Build an in-repo design system in `src/components/design-system/`: three tiers of Style
      Dictionary tokens, 33 components and 22 patterns.
- [x] Document it in Storybook, published to GitHub Pages, with play and axe tests for every story.
- [x] Guard it: token tests (tiers, usage, contrast, breakpoints), Stylelint and visual regression
      with Playwright.
- [x] Version it with `npm run release` and record decisions as ADRs in `docs/adr/`.

## Phase 7: Migration onto the Design System 🔁

- [x] Replace the legacy components one per PR, in the order of
      [migration-plan.md](migration-plan.md).
- [x] Keep the smart organisms (data, URL state) as compositions of the design system
      ([ADR 0010](adr/0010-smart-organisms-stay.md)).
- [x] Measure progress with `npm run adoption` in CI.

## Phase 8: Off Tailwind 🍃

- [x] Share the top of each page as the design system's `PageHero`.
- [x] Move the pages' and organisms' layout into CSS Modules on tokens.
- [x] Remove Tailwind, replacing its Preflight with the design system's own `reset.css`
      ([ADR 0011](adr/0011-css-modules-only.md)).

## Next 🌱

- [ ] Add more product images.
- [ ] Add sorting options.
- [ ] Add favorites/wishlist functionality.
