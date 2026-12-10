# 📋 Project Requirements - Home Organizer Finder

## 1. Project Overview

A web application built with Next.js that allows users to search for home organization products across multiple e-commerce platforms using a web crawler (simulated via MSW for now). The goal is to help users find the perfect organizing solution for specific rooms or needs.

## 2. Functional Requirements (FR)

- **FR01: Global Search:** Users must be able to search for products via a text input on the home page.
- **FR02: Store Filtering:** Users must be able to filter search results by specific e-commerce stores.
- **FR03: Room Filtering:** Users must be able to filter results by room categories (e.g., Kitchen, Pantry, Bathroom, Closet, Office).
- **FR04: Recent Arrivals:** A dedicated page to display the latest items found by the crawler.
- **FR05: Product Details:** Display essential info: Photo, Price, Store Name, Product Name, Product Description, and Dimensions.
- **FR06: About Page:** Information about the project's purpose and technology.

## 3. Non-Functional Requirements (NFR)

- **NFR01: Accessibility (WCAG 2.2 AA):** Must meet WCAG 2.2 Level AA, using Radix UI Primitives where they fit, so the whole app works with a keyboard and a screen reader, keeps a visible focus, and respects reduced motion and forced colours. Checked by `jest-axe`, Storybook's axe checks and the keyboard journey in Playwright.
- **NFR02: Performance:** Implementation of SSR (Server-Side Rendering) for search results and ISR (Incremental Static Regeneration) for the "Recent Arrivals" page. **SSG (Static Site Generation):** For the "About" page to ensure lightning-fast loading since content changes rarely.
- **NFR03: Design System:** Minimalist UI inspired by 'The Home Edit' (clean, white-space focused, modern and serene), built from an in-repo design system: three tiers of design tokens, presentational components and patterns, documented in Storybook. The app styles nothing outside it but its own layout.
- **NFR04: Internationalization:** The interface and data results must be in English.
- **NFR05: Responsiveness:** The layout must be fully responsive (Mobile, Tablet, Desktop).

## 4. Technical Stack

- **Frontend:** React 19, Next.js 16 (App Router), TypeScript.
- **Styling:** CSS Modules on Style Dictionary design tokens. TailwindCSS 4 styled the first version and was removed once the design system covered the app ([ADR 0011](adr/0011-css-modules-only.md)).
- **State Management & Data Fetching:** URL search params for filters and pagination; React Query (TanStack Query) for data; Zod for validation.
- **Components:** the in-repo design system, on Radix UI Primitives and Lucide icons.
- **Testing:** Jest, React Testing Library, MSW (Mock Service Worker), `jest-axe`, Storybook with Vitest, and Playwright (app journeys and visual regression).
- **Tooling:** ESLint, Stylelint, Prettier (with sort-imports), Husky, lint-staged, commitlint, release-it.
