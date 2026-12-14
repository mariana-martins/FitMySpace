# Multi-Point Inspection Report — FitMySpace Design System

_Inspected: 2026-12-14 · Technician: Claude Code (Claude Opus 5.5) · Previous inspection: 2026-11-18_
_Vehicle profile: `ds-inspection/GARAGE.md` (checked in 2026-12-14)_

## The short version

The system is in very good shape, and the gap the last inspection worried about has closed. The app now runs on the design system (19 of 33 components, no legacy left), the Figma file covers all 33 components and links both ways with Storybook, `main` is protected by 5 required CI checks, and agents get a generated, CI-checked manifest and `llms.txt`. A cold agent built a correct, on-system form from the docs alone. No light is red. The two yellows are the joints that still depend on memory: nothing notices when Figma falls behind a component change (Station 6), and the adoption number has no history and 14 components wait for a screen (Station 8). **The most useful next moves are small: write the screen-reader test plan that is still open from November, and fix the story examples so they show agents the `@/components/design-system` import instead of relative paths.**

**Overall: 79/100** — a conversation starter, not a grade. Fix the reds, schedule the yellows, re-run on a cadence.

## Inspection sheet

|   # | Station                         | Quality      | Light |      Score |
| --: | :------------------------------ | :----------- | :---: | ---------: |
|   1 | Coverage & gaps                 | Complete     |  🟢   |       8/10 |
|   2 | Best practices                  | Sound        |  🟢   |       9/10 |
|   3 | Accessibility                   | Sound        |  🟢   |       8/10 |
|   4 | Shared language                 | Sound        |  🟢   |       8/10 |
|   5 | Testing & validation            | Sound        |  🟢   |       8/10 |
|   6 | Orchestration                   | Synchronized |  🟡   |       7/10 |
|   7 | Governance & version control    | Extensible   |  🟢   |       8/10 |
|   8 | Feedback & adoption             | Extensible   |  🟡   |       7/10 |
|   9 | Machine-readable docs & context | AI-Ready     |  🟢   |       8/10 |
|  10 | Agent access                    | AI-Ready     |  🟢   |       8/10 |
|     | **Overall**                     |              |       | **79/100** |

**Lights:** 🟢 8 green · 🟡 2 yellow · 🔴 0 red · 0 not inspected

**Key:** 🔴 Red (0–3) — broken or missing; the light is ON · 🟡 Yellow (4–7) — drift or gaps; schedule a fix · 🟢 Green (8–10) — healthy, no action needed · **N/I** — not inspected (no evidence access; never guessed)

## Evidence basis

- Access used this pass:
  - **Design library, live but no new call.** The Figma Starter budget is about 20 calls a month, so this pass made no Figma call. It uses the read-script results from 2026-12-11/12 in the same work session (45 sets and 4 example frames, with their IDs, read live for the Storybook design links) and `figma-token-drift.sh`, which diffs `tokens.css` against the commit last synced to Figma, with no call.
  - **Code, live.** The repo, plus ESLint, Stylelint, `tokens:check`, `manifest:check` and Jest, all run fresh.
  - **Docs, live.** `llms.txt`, `manifest.json` and the `storybook tools docs` CLI. The Storybook MCP itself was down: the dev server was not running.
  - **Process, live.** `gh` (ruleset, PRs, issues), git tags, the CI workflow files and PR #79's CI run.
- Findings tagged `[verified]`: 56 · `[reported]`: 0.
- Evidence gathering was not blind to the earlier scores. The technician had worked on the system all through the continuity plan, and the previous report was read only after stations 1–8 had been scored.
- No design-systems knowledge MCP was connected, so the Station 1 benchmark comes from the technician's own knowledge of Material, Carbon, Polaris, Primer and Atlassian.

## Station records

### Station 1 — Coverage & gaps: GREEN (8/10)

- **Inventory:**
  - 33 components in code (`ui/`, all exported from `index.ts`) and 33 in design (45 Figma component sets and standalone components, counting sub-parts such as Select item and Tab);
  - 33 documented, plus 22 patterns (each with an MDX page) and 11 foundation pages (sampled: the whole library).
- **Evidence level:** design live (from this session's reads), code live, docs live.
- **Findings:**
  - [verified] The three legs are now even:
    - every code component has a Figma counterpart, a Storybook page and a manifest entry;
    - the Figma file is up from 2 components (2026-11-18) to all 33;
    - every component folder holds its 5 files, except the two documented exceptions: `Typography` keeps its 4 stories per part, and `VisuallyHidden` is a docs-only page.
  - [verified] Staples:
    - Button, Link, the full input set, form validation (the Form Validation pattern), Card, modal (Dialog, AlertDialog, Sheet), Tabs, Alert/Toast, Badge, Pagination, Breadcrumb, navigation (the Main Navigation and Site Header patterns), Tooltip, Popover, Combobox;
    - loading, empty and error states (`Skeleton`, `EmptyState`, the Results States and Page Errors patterns).
    - **Table, Accordion and Avatar are absent.**
  - Benchmark, from the technician's knowledge: against Material, Carbon, Polaris and Primer, the classic misses are Menu (dropdown actions), Accordion, Avatar, Stepper, DatePicker, Table and a loading state on `Button`. All are on the Fase 8 list, and Table is on the Overview's "Not in the design system yet" list.
  - [verified] Tokens:
    - all three tiers are in place (10 tier-1, 12 tier-2 and 29 tier-3 files): colour, typography, spacing, size, radii, border width, shadow, motion, focus, layer, aspect ratio and breakpoints;
    - no hex value appears in any component CSS Module;
    - the only `px` literals are `0px` resets, a `1px` forced-colours border, `max(0px, …)` guards and one `240px` minimum in a Storybook-only helper (`docs/LinkCard.module.css`).
  - [verified] Distribution:
    - Storybook is published to GitHub Pages after green CI;
    - the Figma file is the design artifact;
    - there is no npm package (see deviations).
- **Not inspected:** Figma variant depth beyond the build notes (no new call this pass).
- **Deviations noted:**
  - no npm package until a second consumer appears;
  - components only when the app asks (Fase 8).
- **First move:** none required. When a screen needs one of the gaps, start with the cheapest, `Button` loading.

### Station 2 — Best practices: GREEN (9/10)

- **Sampled:**
  - code: `Button.tsx`, `Chip.module.css` and a CSS sweep over the whole design system;
  - design: the build notes for Button, the fields, the overlays and Typography;
  - docs: the Contributing page and the pattern MDX structure.
- **Evidence level:** code live, docs live, design from this session's build records.
- **Findings:**
  - [verified, format] Logical properties throughout: 137 `inline`/`block`/`inset` declarations in the design-system CSS, and 0 physical `margin-left`/`padding-right`/`left`/`right`/`top`/`bottom` declarations. `Sheet`'s slide flips under `:dir(rtl)`.
  - [verified, org] `npm run lint` and `npm run lint:css` pass clean. Stylelint rejects unknown `--ds-*` tokens, tier-1 tokens and literal `aspect-ratio`. ESLint rejects `forwardRef`, deep imports and `lucide-react` outside the icon registry. The house rules in `AGENTS.md` are machine-enforced, not only written down.
  - [verified, industry] Semantic markup: native `<button>` (with `type="button"` by default), `<a>` through `asChild`, `<nav>`/`<ol>` in Breadcrumb, `<dl>` for measurements. Discriminated unions enforce `aria-label` on icon-only buttons.
  - [verified, format] Figma craft, from the build records:
    - auto-layout everywhere;
    - variables bound for fills, strokes, padding, radius and gap;
    - per-component variable collections, real variant properties, instance swaps for icons;
    - meaningful layer names ("Focus ring", "Underline", "Glyph").
  - [verified, org] One house-rule slip: `Button.tsx:73` names the click event `e`, in the reference implementation that `AGENTS.md` tells every other component to mirror. It is the only one-letter variable in `src/`.
  - [verified, format] Docs are structured the same way everywhere:
    - each component: JSDoc intro, Best Practices, Key Features, Patterns;
    - each pattern: What It Solves, When to Use, Anatomy, Accessibility, In the App.
- **Not inspected:** Figma structure live (budget).
- **Deviations noted:** none.
- **First move:** rename `e` to `event` in `Button.tsx` the next time Button is touched (the loading work, for example).

### Station 3 — Accessibility: GREEN (8/10)

- **Sampled:** Button, Chip and Combobox (keyboard model), plus the contrast suite, the CI wiring and the docs. Theme: light, the only one.
- **Evidence level:** code live, CI live.
- **Findings:**
  - [verified] Storybook runs axe with `test: 'error'` (`.storybook/preview.tsx`), in CI on every PR: any violation fails the run.
  - [verified] Contrast is validated at the token level: `tokens.contrast.test.ts` checks 131 text/background, border and focus pairs, per component, including hover/pressed/disabled states that axe cannot see in the Vitest runner.
  - [verified] Keyboard:
    - 14 component test files assert keyboard behaviour (Arrow, Escape and Tab sequences);
    - the e2e keyboard journey runs in Chromium and WebKit;
    - Combobox follows the APG editable-combobox key map.
  - [verified] Motion and forced colours: `prefers-reduced-motion` is handled in 25 component folders and `forced-colors` in 31. Touch targets come from `semantic.size.target-min`.
  - [verified] Each component's JSDoc carries its accessibility contract, as do the manifest's `accessibility` lines and each pattern's `### Accessibility` section. The Contributing & Accessibility page puts manual checks in the checklist (focus order, what a screen reader announces, reading order).
  - [verified] **Still open from the last work order: no screen-reader test plan.** `src/PLANNING.md` marks it "Pending (from the 2026-11-18 service)", and no VoiceOver/NVDA checklist exists anywhere in the repo.
- **Not inspected:** a hands-on screen-reader run (that is human work).
- **Deviations noted:** light theme only, so contrast covers the one theme there is.
- **First move:** write the screen-reader checklist for the interactive components (Combobox, Dialog/AlertDialog/Sheet, Tabs, Select, Toast first) and record one VoiceOver + Safari run before v0.11.0.

### Station 4 — Shared language: GREEN (8/10)

- **Swept:**
  - every `*.types.ts` in `ui/` (size scales, variant props, callbacks, error and icon props);
  - the token names;
  - the design↔code naming from the Figma build records;
  - the component counts in the docs.
- **Evidence level:** code live, design from build records.
- **Findings:**
  - [verified] One size scale everywhere: all 26 `*Size` types draw from `xs | sm | md | lg` (Typography's `DisplaySize` adds `md | lg` for display). There is no `large`/`scale`/`sz` drift.
  - [verified] Variant props are consistent:
    - `variant` (7 components), `appearance` (7), `shape` (2);
    - no `kind`/`tone`/`intent` competing for the same idea;
    - callbacks follow Radix's `on<Thing>Change` (`onValueChange`, `onCheckedChange`, `onInputValueChange`).
  - [verified] Field errors use one contract across 8 field components: the `invalid` + `error` union and `hint`.
  - [verified] Tokens are named by role at tiers 2 and 3 (`semantic.colour.text.default`, `component.chip.background.default`). Tier-3 → tier-2-only references are enforced by `tokens.tiers.test.ts`.
  - [verified] Figma mirrors code names (`Size`, `Appearance`, `State`; prop names "mirrored from the code", per `AGENTS.md`). Variables carry the CSS names. Each story links to its node.
  - [verified] Two small drifts:
    - Icon props come in two shapes: `Button` takes `icon` + `iconPosition`, while `Input`/`Select` take `iconStart` / `iconEnd`. The meanings are close, but the names differ.
    - The component count reads 33 in `README.md`, `docs/ROADMAP.md` and `docs/IMPLEMENTATION_SUMMARY.md`, 32 in `docs/migration-plan.md` and `src/PLANNING.md`, and 37 in `llms.txt` (which counts the four typography parts and VisuallyHidden).
  - [verified] Guardrails exist for tokens (Stylelint unknown-token rule, `tokens.usage.test.ts`) and for docs (`manifest:check`). No lint checks prop names.
- **Not inspected:** Figma layer names live.
- **Deviations noted:** none.
- **First move:** decide whether `icon` + `iconPosition` and `iconStart`/`iconEnd` should converge, and write the answer next to the API rules in `AGENTS.md`. Settle "32 vs 33" in the two docs that still say 32.

### Station 5 — Testing & validation: GREEN (8/10)

- **Inspected:** the CI config, the ruleset, the Jest/Storybook/e2e/visual suites and the visual coverage list. Read the test design of Button and the e2e journeys.
- **Evidence level:** code live, CI live.
- **Findings:**
  - [verified] CI runs 5 jobs on every PR and on `main`, and all 5 are required by the ruleset:
    - format, lint, Stylelint, tokens:check, manifest:check and Jest;
    - Storybook play and a11y tests;
    - the production build;
    - the app journeys (Chromium, WebKit, phone);
    - visual regression.
  - [verified] Volume: Jest 77 suites and 1228 tests, passing today; e2e 34 journeys (30 → 34 in PR #79).
  - [verified] Tests assert behaviour, not just rendering: keyboard sequences, focus return, live-region text, `aria-*` states. The e2e suite finds everything by role and name.
  - [verified] Visual regression (Playwright, Linux baseline in CI) covers **11 of 33 components** (`e2e/visual/covered-components.ts`): Button, Input, List, Dialog, Toast, AlertDialog, Tabs, Popover, Sheet, Combobox, PageHero. Of the components the app uses, Badge, Card, Chip, Breadcrumb, Pagination, Select, EmptyState, Link and Typography have no screenshot net.
  - [verified] AI output is evaluated through generation tests (Fase 7: three runs, the last PASS on 2026-12-11, and one more this pass, see Station 9). They are manual and run ad hoc, with no rubric file and nothing in CI.
  - [verified] Nothing lints the design library itself. Token parity with Figma is a manual script (`figma-token-drift.sh`, kept outside the repo).
- **Not inspected:** Storybook test count, which was not re-run locally (PR #79's CI run passed it).
- **Deviations noted:** none.
- **First move:** add the app's most-used uncovered components (Card, Badge, Chip, Pagination) to `covered-components.ts`. The next token change to them is the one that bites.

### Station 6 — Orchestration: YELLOW (7/10)

- **Diffed:**
  - design ↔ code: Button, the fields, the overlays, List and Card, from the build records plus the token drift diff;
  - docs ↔ code: `manifest:check`;
  - the token pipeline.
- **Evidence level:** code live, design from this session's reads, docs live.
- **Findings:**
  - [verified] One token source: the JSON goes through Style Dictionary to `tokens.css`, `tokens.docs.json` and `TokenReference.mdx`, and `tokens:check` fails CI on drift. The Figma variables are synced from `tokens.css` by script.
  - [verified] `figma-token-drift.sh` reports "No token drift since 770ab2d" today, so Figma's variables still match the code.
  - [verified] Docs are generated from the source: `manifest.json` and `llms.txt` come from the JSDoc, types and MDX, with a drift check in CI. The JSDoc feeds both the Storybook Docs page and the MCP, so the guidance is written once.
  - [verified] Two-way links between design and docs:
    - every story's Design panel opens its Figma node (PR #77);
    - every Figma set carries a documentation link to its Storybook page.
  - [verified] The weak joint is component drift between Figma and code. Nothing notices when a component's props or look change in code but not in Figma:
    - the token-drift script runs by hand and lives outside the repo (in the agent's memory folder);
    - Figma node IDs in `figmaDesign(...)` break silently if a node is rebuilt;
    - Code Connect is unavailable on the Starter plan.
  - The workflow's definition of done names code, stories and docs, but not Figma. That is consistent with ADR 0001 (code is canonical), but it means Figma will drift the first time a component changes.
- **Not inspected:** Figma variants live against the current code (budget).
- **Deviations noted:** code is canonical (ADR 0001); there is no Code Connect.
- **First move:** move `figma-token-drift.sh` into the repo (for example `scripts/`) with the last-synced commit recorded there. Add a line to the PR template: "Changes a component's API or look? Figma updated / deferred".

### Station 7 — Governance & version control: GREEN (8/10)

- **Inspected:**
  - the ruleset;
  - the PR template, `CHANGELOG.md`, the tags, the ADRs and the Contributing page;
  - the issue tracker;
  - the PR history since 2026-11-18.
- **Evidence level:** process live.
- **Findings:**
  - [verified] `main` is protected by an active ruleset:
    - no deletion, no force-push, PRs required;
    - all 5 CI checks required;
    - the admin role may bypass, through PRs only.
    - This was the first fix-now item last time; it is done.
  - [verified] Versioning:
    - 10 semver tags, `v0.1.0` → `v0.10.0`, every one through release-it;
    - releases at phase boundaries (v0.8.0, v0.9.0 and v0.10.0 in December);
    - `CHANGELOG.md` is generated, never edited by hand.
  - [verified] Breaking changes: `AGENTS.md` has a written breaking-change and deprecation policy (`BREAKING CHANGE:` footer, migration note, one minor of deprecation), and the PR template asks "Breaking?". There have been no breaking commits since v0.7.0.
  - [verified] Paper matches reality: 67 PRs merged since 2026-11-18. The last ones (#77, #78, #79) follow the documented path: branch, hooks, PR, 5 green checks, merge commit.
  - [verified] There are 11 ADRs in `docs/adr/`, one per lasting decision.
  - [verified] The contribution path lives in Storybook (Contributing & Accessibility page) and `AGENTS.md`. There is no root `CONTRIBUTING.md` and no issue tracker (0 issues): the backlog lives in `src/PLANNING.md`, which is git-ignored. That is fine for a solo maintainer; it would block a second contributor.
  - [verified] Ownership is clear: one maintainer.
- **Not inspected:** nothing material.
- **Deviations noted:** solo team; the planning is local.
- **First move:** none required. If a second contributor or consumer appears, move the roadmap essentials into the repo or into issues first.

### Station 8 — Feedback & adoption: YELLOW (7/10)

- **Measured:** `npm run adoption` (the app's production imports) and the CI job summary.
- **Evidence level:** code live.
- **Findings:**
  - [verified] Adoption, against the previous pass: the app imports **19 of 33** design-system components in 16 files, and **no legacy component is left**. On 2026-11-18 the app imported none. The migration plan finished on 2026-12-09.
  - [verified] Coverage is ahead of adoption: 14 components are built but unused by the app (AlertDialog, Checkbox, Combobox, Dialog, Input, Popover, RadioGroup, SelectField, Switch, TextField, Textarea, TextareaField, Toast, Tooltip). Most are form and overlay pieces the app has no screen for yet. This is a fit question, not a trust problem.
  - [verified] The measurement is wired: CI writes the adoption table to the job summary on every run. The numbers are not kept over time, though, so there is no trend line.
  - [verified] The feedback loop is the maintainer herself:
    - the app's needs shape the backlog (the Fase 8 rule: "only what a screen uses");
    - migration pains were fixed in the design system, not in the app (`feedback-fix-in-design-system` practice).
    - There is no channel beyond that, which is appropriate for one consumer.
  - [verified] The inspection runs on a cadence: the next deep pass was planned for 2027-02-18, and this one is an early extra run.
- **Not inspected:** Figma library analytics (not available on Starter).
- **Deviations noted:** a single consumer, by design.
- **First move:** keep a dated adoption line per release (for example in the release PR body or a small `docs/adoption.md`), so the next inspection reads a trend instead of a snapshot.

### Station 9 — Machine-readable docs & context: GREEN (8/10)

- **Inventoried:**
  - `manifest.json` (37 entries, each with name, category, import, summary, props and accessibility, plus patterns, foundations and the token reference);
  - `llms.txt` (published at the Storybook site root);
  - `TokenReference.mdx` (every semantic token by name, value and comment, generated);
  - the JSDoc contract per component (`@summary`, `@import`, Best Practices, Key Features, Patterns);
  - the `AGENTS.md` rules and `tokens.css`.
- **Generation test:** run.
  - **Setup:** a cold agent allowed only `AGENTS.md`, `llms.txt`, `manifest.json`, the Token Reference and the `storybook tools docs` CLI, with no access to `ui/`, `patterns/` or the app's code, built a "Room preferences" form: text field with validation, dropdown, radio group, checkbox, switch, two buttons and a success confirmation.
  - **Result:** pass with minor stumbles. It used the right components and real props, wired the error spread correctly, used a persistent `Alert` live region, and used only semantic tokens in its CSS. `tsc`, ESLint and Stylelint all passed. The files were deleted after grading.
- **Evidence level:** docs live, test live.
- **Findings:**
  - [verified] The surface is generated from the source and checked in CI (`manifest:check`, `tokens:check`), so it cannot quietly rot. The fourth generation test since 2026-12-10 is the first run with the manifest and `llms.txt` in place.
  - [verified] **The examples teach relative imports.** `docs show` prints the documented component from `@/components/design-system` (the `@import` line), but every other component in a story keeps its relative path:
    - `SelectField` examples print `import { SelectItem } from '../Select'`;
    - Form Validation prints `'../../ui/Alert'`, `'../../ui/RadioGroup'` and others.
    - An agent copying them into the app would break the entry-point rule. The test agent only found `SelectItem` in the entry point through the Select page's Subcomponents section.
  - [verified] **The parts are hard to find, and Typography has no accessibility lines.**
    - The manifest does list every compound part, nested under its component's `parts` (`Select` → `SelectItem`, `SelectGroup`). `llms.txt` does not name them, and the `SelectField` page never says where its `SelectItem` children come from, so the test agent looked for `SelectItem` at the top level and missed it. _(Corrected on 2026-12-14: the first version of this report said the manifest had no parts.)_
    - `Caption`, `Heading`, `Label` and `Text` have no `accessibility` key, which broke the agent's first script.
    - Inherited props (`name`, `placeholder`, `onValueChange`) appear only in the CLI's props table, not in the manifest.
  - [verified] Guidance gaps the agent had to guess:
    - which spacing tokens go between form blocks, and which width fits a form column (stories use inline `28rem` / `22rem`; no token is described as a form width);
    - whether a lone `title` counts as an Alert "message";
    - focus timing after a failed submit (TextField's example focuses at once, Form Validation uses `requestAnimationFrame`);
    - form reset for `Select`.
  - [verified] The rules worked where they were written as rules. Switch's "immediate settings only, use `Checkbox` in a submitted form" made the agent flag that the brief itself was off-pattern.
- **Not inspected:** a test through the Storybook MCP itself (server down; the CLI prints the same content).
- **Deviations noted:** none.
- **First move:** make story examples import every design-system component from `@/components/design-system` (or have `docs show` rewrite them). Then name the compound parts in `llms.txt` and on the field pages, and add the Typography accessibility lines.

### Station 10 — Agent access: GREEN (8/10)

- **Surfaces mapped:**
  - the Storybook MCP (`.mcp.json`, `@storybook/addon-mcp`);
  - the `storybook tools docs` / `test run` CLI;
  - `llms.txt` on the public Storybook;
  - the Figma MCP (connected, Starter budget);
  - `AGENTS.md` / `CLAUDE.md`;
  - agent skills in `.agents/skills/` and `.claude/skills/`.
- **Live test:** run through the CLI and the files (the Station 9 test). Output grade: on-system, 8/10. It needed no source reading, made no invented props and used no hard-coded values.
- **Evidence level:** tools live.
- **Findings:**
  - [verified] The MCP is registered for the repo, and `AGENTS.md` documents what it returns and what it ignores. That closes last pass's item 4 ("not registered, wrong import path").
  - [verified] The MCP is alive only while `npm run storybook` runs. At the start of this session it failed with `ECONNREFUSED`. The CLI fallback (`npx storybook tools docs show`) gives the same content without a server, and `AGENTS.md` says so.
  - [verified] The design↔code bridge is manual:
    - there is no Code Connect (not on the Starter plan);
    - story → Figma node links and Figma → Storybook documentation links exist both ways;
    - the Figma MCP's ~20 calls a month make it unfit for routine agent reads.
  - [verified] Repeatable AI workflows are written down: the `AGENTS.md` conventions and checks, `storybook tools test run --changed` before the full run, the generation-test recipe in the planning notes, and this inspection skill in the repo.
- **Not inspected:** agents in tools other than Claude Code (none in use).
- **Deviations noted:** no Code Connect (plan limit).
- **First move:** none required. Optionally, start the Storybook dev server from the agent session's setup (or note in `AGENTS.md` to fall back to the CLI at once) so the MCP is not silently down.

## What changed since last inspection

Score movement (2026-11-18 → 2026-12-14): **65 → 79**.

- Station 1: 6 → 8. Figma went from 2 to 33 components; Sheet, Tabs, Popover, AlertDialog and Combobox were built. The yellow light turned off.
- Station 2: 8 → 9. Logical properties everywhere, lint clean; one one-letter variable left in `Button`.
- Station 3: 8 → 8. WebKit keyboard e2e added; the screen-reader plan is still open.
- Station 4: 8 → 8. Defaults unified (D9); the icon-prop shape and the doc counts are new small drifts.
- Station 5: 7 → 8. Visual regression (11 components) and e2e (34 journeys) added, all checks required. The yellow light turned off.
- Station 6: 4 → 7. Figma caught up, token parity verified, docs generated with a drift check; component drift to Figma is still unwatched.
- Station 7: 7 → 8. The `main` ruleset with 5 required checks, the breaking-change policy and 11 ADRs. The yellow light turned off.
- Station 8: 4 → 7. Adoption 0 → 19 of 33, legacy gone, adoption measured in CI.
- Station 9: 7 → 8. Manifest and `llms.txt` generated and checked; the generation test passed. The yellow light turned off.
- Station 10: 6 → 8. MCP registered and documented, live test on-system. The yellow light turned off.

Work order of 2026-11-18:

- **Done:**
  1. protect `main`;
  2. decide the design leg's role (ADR 0001, then the Figma catch-up);
  3. migration plan (written and finished);
  4. make the Storybook MCP real;
  5. generation test and agent index;
  6. visual regression;
  7. staple gaps (5 built; Table moved to nice-to-have);
  8. breaking-change policy;
  9. API and token tidy-ups (defaults, breakpoint tokens).
- **Still open:** 10, the screen-reader test plan.
- **Access upgrades:**
  - WebKit installed;
  - the design-systems knowledge MCP is not connected;
  - `src/PLANNING.md` is still git-ignored.

New lights: none red. New small findings:

- the story examples' relative imports;
- the compound parts that are hard to find from `llms.txt`;
- the icon-prop naming;
- the doc counts;
- visual coverage at 11 of 33.

## Next service

- Work order: `ds-inspection/work-orders/2026-12-14-work-order.md`
- Recommended cadence: deep inspection quarterly (next on 2027-02-18, as planned, or at v0.12.0, whichever comes first); everyday checks to wire into CI: visual coverage for the app's components (Station 5) and the Figma token-drift diff (Station 6)
- Re-inspect by: 2027-02-18
