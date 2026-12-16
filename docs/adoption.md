# Design-system adoption over time

How much of the design system the app's production code imports, one row per release. `npm run
release` adds the row (`npm run adoption -- --record <version>`, called from `.release-it.mjs`), so
the history grows on its own; `npm run adoption` prints today's numbers and the per-component
table, and CI writes them to each job summary.

The numbers count files that import a component, not how often it renders, and leave out tests,
stories and the design system itself (`scripts/adoption-report.mjs`). "Not yet used" components are
built and documented but no screen needs them yet; that is a fit question for the next screens, not
a sign that the app routes around them. The rows before v0.10.0 were measured afterwards, by
running today's script on each tag's source.

| Version | Date       | Components in use | Importing files | Not yet used | Legacy still imported |
| ------- | ---------- | ----------------: | --------------: | -----------: | --------------------: |
| v0.7.0  | 2026-11-18 |           0 of 32 |               0 |           32 |              14 of 14 |
| v0.8.0  | 2026-12-09 |          18 of 32 |              17 |           14 |                0 of 0 |
| v0.9.0  | 2026-12-10 |          19 of 33 |              16 |           14 |                0 of 0 |
| v0.10.0 | 2026-12-14 |          19 of 33 |              16 |           14 |                0 of 0 |
| v0.11.0 | 2026-12-16 |          19 of 33 |              16 |           14 |                0 of 0 |
