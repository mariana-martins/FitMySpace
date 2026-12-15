# 🏠 FitMySpace

![FitMySpace Preview](public/images/fitmyspace-preview.jpg)

**FitMySpace** is a modern search engine designed to help users find the perfect home organization products across various e-commerce platforms.

Inspired by the clean and aesthetic approach of _The Home Edit_, this project combines a calm, minimalist design with powerful filtering capabilities, allowing users to organize their homes room by room with ease. Every screen is built from **Nook UI**, the in-repo design system, documented in a public [Storybook](https://mariana-martins.github.io/FitMySpace/).

> **A portfolio project, not a real store.** The catalogue is sample data: nothing is for sale,
> nothing can be ordered, the store names only label the listings, and every product image is
> AI-generated. It is a showcase of product design and front-end engineering.

## ✨ Key Features

- **Smart Search:** Find organizers across multiple stores in one place (the sample listings are labelled IKEA, Target, The Container Store and others).
- **Advanced Filtering:** Filter by room (Kitchen, Pantry, Bathroom, etc.) and store to find exactly what you need.
- **Product Details:** Detailed product views with dimensions, room and a link to the store.
- **Recent Arrivals:** Stay updated with the latest organizational products.
- **Accessible by Design:** Following WCAG 2.2 AA (keyboard navigation, screen readers, visible focus, reduced motion and forced colours), with Radix UI primitives under the components whose behaviour is hardest (dialogs, menus, selects, tooltips).
- **Calm, Modern Look:** Sage green on warm neutrals, DM Sans, generous white space and quiet micro-interactions.
- **Design System:** Nook UI, 33 components and 22 patterns on three tiers of design tokens, each with stories, interaction and accessibility tests, and visual regression, plus a generated `manifest.json` and [`llms.txt`](llms.txt) so AI agents can build with it.
- **High Performance:** Powered by Next.js 16 (SSR/ISR/SSG) and TanStack Query.

## 🛠️ The Tech Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Language:** TypeScript
- **Styling:** CSS Modules on the design system's Style Dictionary tokens (no Tailwind: [ADR 0011](docs/adr/0011-css-modules-only.md))
- **Components:** Nook UI, the in-repo design system (`src/components/design-system/`), with Radix UI primitives where behaviour is hard, and Lucide icons
- **Documentation:** Storybook, published to GitHub Pages
- **Data Fetching:** TanStack Query (React Query)
- **Validation:** Zod (runtime API validation)
- **State Management:** URL-based state (search params)
- **Testing:** Jest, React Testing Library, MSW, `jest-axe`, Storybook with Vitest, Playwright (app journeys and visual regression)

## 🖼️ AI-Generated Product Imagery

The catalogue holds no real products: every product image is generated with AI, locally, with
`FLUX.2 [klein] 4B — mflux 4-bit quantized`, served through MLX-Serve on the machine itself —
nothing leaves it. The workflow runs in the terminal with the Claude Code harness: each product
carries its own prompt in [`docs/image-prompts.md`](docs/image-prompts.md), and the images are
generated, reviewed and converted to 512×512 WebP in `public/images/products/`. The About page
tells the same story, with four of the images.

## 🚀 Getting Started

Prerequisites: Node.js 22.12+ (see `engines` in `package.json`) and npm.

```bash
# Clone the repository
git clone https://github.com/mariana-martins/fitmyspace.git

# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3200](http://localhost:3200) with your browser to see the result. The app
runs on port 3200, not Next.js's default 3000, so it can run beside other local projects.

## 🧪 Running Tests

We maintain a rigorous testing standard with over 1,200 tests covering unit, integration, and accessibility scenarios.

```bash
# Run all tests
npm test

# Run the app's page and app-component accessibility tests (jest-axe)
npm test -- --testPathPatterns="a11y"

# Design-system stories: play and accessibility tests
npm run test:storybook

# App journeys in a real browser (Chromium; the keyboard path also in WebKit; the phone layout on a Pixel 7)
npx playwright install chromium webkit   # once
npm run test:e2e
npm run test:e2e:ui      # the same journeys in Playwright's UI Mode

# Design-system screenshots against the Linux baseline
npm run test:visual
npm run test:visual:ui   # the same screenshots in UI Mode, with the diffs
```

To browse the design system locally, run `npm run storybook` and open
[http://localhost:6006](http://localhost:6006).

GitHub Actions (`.github/workflows/ci.yml`) runs formatting, lint (ESLint and Stylelint), types, the token and manifest checks, Jest, the Storybook tests, a production build, the app journeys and the visual regression on every pull request, and writes the design-system adoption numbers (`npm run adoption`) to the job summary. A change that alters the look fails until its new baseline is committed: see `npm run visual:baseline` in the design-system README.

## 📂 Documentation

For deeper architectural details, check out the `docs/` folder:

- [File Structure](docs/FILE_STRUCTURE.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)
- [Roadmap](docs/ROADMAP.md)
- [Nook UI, the design system](src/components/design-system/README.md)
- [Design-System Plan](src/PLANNING.md): the design system's plan, status and what is left
- [Migration Plan](docs/migration-plan.md): how the app moved onto the design system, and off Tailwind
- [Adoption](docs/adoption.md): how much of the design system the app uses, one row per release
- [Architecture Decision Records](docs/adr/README.md)

---

Built with 🌈 by Mariana Martins.
