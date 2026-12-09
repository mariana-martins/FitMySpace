# 🏠 FitMySpace

![FitMySpace Preview](public/images/fitmyspace-preview.jpg)

**FitMySpace** is a modern, search engine designed to help users find the perfect home organization products across various e-commerce platforms.

Inspired by the clean and aesthetic approach of _The Home Edit_, this project combines a minimalist design with powerful filtering capabilities, allowing users to organize their homes room by room with ease.

## ✨ Key Features

- **Smart Search:** Find organizers across multiple stores (IKEA, Target, The Container Store, etc.) in one place.
- **Advanced Filtering:** Filter by room (Kitchen, Pantry, Bathroom, etc.) and store to find exactly what you need.
- **Product Details:** Detailed product views with dimensions and direct links to purchase.
- **Recent Arrivals:** Stay updated with the latest organizational products.
- **Accessible by Design:** Built with Radix UI Primitives and strictly following WCAG AA standards (Keyboard nav, Screen Readers).
- **Premium Aesthetic:** A clean, clutter-free UI with subtle rainbow accents and smooth micro-interactions.
- **High Performance:** Powered by Next.js 16 (SSR/ISR/SSG) and TanStack Query.

## 🛠️ The Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** CSS Modules on the design system's Style Dictionary tokens (no Tailwind)
- **Components:** Radix UI Primitives & Lucide Icons
- **Data Fetching:** TanStack Query (React Query)
- **Validation:** Zod (runtime API validation)
- **State Management:** URL-based state (search params)
- **Testing:** Jest, React Testing Library, MSW, `jest-axe`, Playwright (app journeys and visual regression)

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

# Run accessibility tests
npm test -- --testPathPatterns="a11y"

# App journeys in a real browser (Chromium; the keyboard path also in WebKit; the phone layout on a Pixel 7)
npx playwright install chromium webkit   # once
npm run test:e2e
npm run test:e2e:ui      # the same journeys in Playwright's UI Mode

# Design-system screenshots against the Linux baseline
npm run test:visual
npm run test:visual:ui   # the same screenshots in UI Mode, with the diffs
```

GitHub Actions (`.github/workflows/ci.yml`) runs formatting, lint (ESLint and Stylelint), types, the token check, Jest, the Storybook tests, a production build, the app journeys and the visual regression on every pull request. A change that alters the look fails until its new baseline is committed: see `npm run visual:baseline` in the design-system README.

## 📂 Documentation

For deeper architectural details, check out the `docs/` folder:

- [File Structure](docs/FILE_STRUCTURE.md)
- [Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)
- [Roadmap](docs/ROADMAP.md)

---

Built with 🌈 by Mariana Martins.
