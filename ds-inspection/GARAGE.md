# GARAGE.md — FitMySpace

_Checked in: 2026-12-14 · Re-confirm at next inspection_
_Previous check-ins: 2026-11-18 and 2026-08-04 (their profiles live on in git history and are compared in `reports/`)._

## Vehicle

- System: Nook UI (named FitMySpace Design System until 2026-12-16, ADR 0013), serving the FitMySpace app (a search engine for home organisation products across stores)
- Team: Solo — one maintainer (Mariana), design and engineering, with AI agents doing much of the build under `AGENTS.md` · Consumers: 1 product (the FitMySpace app), which now runs on the design system: the migration finished on 2026-12-09 and no legacy component is left
- Age: ~5.5 months (v0.1.0 on 2026-06-30); v0.10.0 on 2026-12-14
- Reason for service: re-inspection after the continuity plan's Fases 0–7 (migration, visual regression, agent context, Figma catch-up), ahead of the scheduled 2027-02-18 pass at the maintainer's request

## Assets

- Design library: Figma file `2vgKu1CEc6b79vwFHLYcFM`, free Starter plan (about 20 MCP calls a month, 3 pages, no Code Connect, no upgrade possible). Pages: Foundations, Components (45 component sets and standalone components covering all 33 code components, plus 3 pattern examples), Icons (48 icons). Variables in Primitives / Semantic / per-component collections, synced from `tokens.css`.
- Code library: Next.js 16 / React 19 / TypeScript, in-repo at `src/components/design-system/` (not a published package). CSS Modules on Style Dictionary tokens (3 tiers: 10 tier-1, 12 tier-2, 29 tier-3 files → `tokens.css`). Radix primitives. 33 component folders, 22 patterns, 11 foundation pages.
- Docs: Storybook 10, published to GitHub Pages after green CI on `main`: Introduction, Foundation pages, generated Token Reference, a page per component, Patterns (22 recipes in 4 groups, each with an MDX page), Contributing & Accessibility, Changelog. Each component's story links its Figma node (Design panel).
- Process: GitHub PRs gated by a ruleset (5 required CI checks), Conventional Commits (commitlint), Husky pre-commit (lint-staged, tokens:check, manifest:check, Jest) and pre-push (e2e on a fresh build), release-it → `CHANGELOG.md` and tags, 11 ADRs in `docs/adr/`. Planning in `src/PLANNING.md` (git-ignored, local only). No issue tracker in use.
- AI surface: `AGENTS.md` (+ `CLAUDE.md`); generated `manifest.json` and `llms.txt` (CI checks drift); `@storybook/addon-mcp` registered in `.mcp.json` (live while the dev server runs) and the `storybook tools docs` CLI; Figma MCP connected; agent skills in `.agents/skills/` and `.claude/skills/`.

## Evidence access map

| Asset          | Access | Verified how                                                                                                                                                         |
| -------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design library | live   | No new Figma call this pass (call budget): read script results from 2026-12-11/12 in the same work session (45 sets, 4 example frames, IDs) and the token-drift diff |
| Code library   | live   | Repo files; lint, Stylelint, tokens:check, manifest:check and Jest run fresh on 2026-12-14                                                                           |
| Docs           | live   | `llms.txt`, `manifest.json`, `storybook tools docs` CLI; the Storybook MCP was down (dev server not running)                                                         |
| Process        | live   | `gh` (ruleset, PRs, issues), git tags, CI workflow files, PR #79's CI run                                                                                            |

## Known symptoms

- The screen-reader test plan from the 2026-11-18 work order is still unwritten
- 14 of 33 components are built but not used by the app yet
- Benchmark gaps the app has not asked for: Button loading, Menu, Accordion, Avatar, Stepper, DatePicker, Table

## Probable greens

- Code craft, accessibility testing, token architecture, testing and CI, machine-readable docs

## Intentional deviations

- **Code is canonical** (`docs/adr/0001`): the Figma file follows the code, by hand, within the Starter call budget; Code Connect is not available on the plan.
- **No npm package:** the design system is a folder in the app until a second consumer appears.
- **Components only when the app asks** (Fase 8 rule): benchmark gaps stay open until a screen needs them.
- **Light theme only:** there is no dark mode; contrast is validated for the one theme.
- **Breaking icon-prop change in v0.5.0 not flagged** in the changelog: accepted by the maintainer (no consumer then).

## Scope & frame

- Stations this pass: all 10 · Scoring frame: solo / small team
- Out of scope: the app's own smart organisms beyond how they use the design system
