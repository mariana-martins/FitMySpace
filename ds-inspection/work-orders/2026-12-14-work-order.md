# Work Order — FitMySpace Design System

_From inspection: `reports/2026-12-14-inspection.md` · Written: 2026-12-14_

Reds get fixed now. Yellows get scheduled. Greens get left alone (and celebrated). Every item cites its station and evidence — no vibes-based work items. The team owns prioritization; this is the technician's recommendation.

## 🔴 Fix now (reds)

None. No station is red.

## 🟡 Schedule (yellows, and the open items behind the greens)

### 1. Show agents the entry-point import in every example

- **Station:** 9, Machine-readable docs · **Evidence:** [verified] `storybook tools docs show` prints `import { SelectItem } from '../Select'` in the SelectField examples, and `'../../ui/Alert'` and others in Form Validation. Only the documented component gets the `@/components/design-system` `@import` line.
- **First move:** decide between two options. (a) Stories and patterns import every design-system component from `@/components/design-system`; this needs an ESLint exception for story files, because components inside the system must import each other relatively. (b) The manifest/MCP step rewrites relative design-system imports in printed examples. Then re-run the generation test.
- **Done when:** no printed example in `docs show` imports a design-system component through a relative path.
- **Effort:** S–M · **Suggested timing:** this month

### 2. Write the screen-reader test plan (open since 2026-11-18)

- **Station:** 3, Accessibility · **Evidence:** [verified] `src/PLANNING.md` still marks it "Pending (from the 2026-11-18 service)"; there is no VoiceOver or NVDA checklist in the repo.
- **First move:** write one page with a checklist per interactive component, saying what is announced and in what order. Start with Combobox, Dialog/AlertDialog/Sheet, Tabs, Select and Toast. Then do one VoiceOver + Safari run before v0.11.0 (that run is human work).
- **Done when:** the plan exists, and the release PR records a run.
- **Effort:** M · **Suggested timing:** before the next minor release

### 3. Notice when Figma falls behind a component change

- **Station:** 6, Orchestration · **Evidence:** [verified] `figma-token-drift.sh` runs by hand and lives outside the repo; nothing flags a component API or look change that Figma lacks; `figmaDesign(...)` node IDs break silently when a node is rebuilt.
- **First move:** move the drift script into `scripts/`, with the last-synced commit recorded in the repo. Add one PR-template line: "Changes a component's API or look? Figma updated / deferred (why)".
- **Done when:** token drift can be checked from the repo, and every component PR answers the Figma question.
- **Effort:** S · **Suggested timing:** this month

### 4. Give adoption a history

- **Station:** 8, Feedback & adoption · **Evidence:** [verified] `npm run adoption` shows 19 of 33 components and no legacy, and CI writes it to the job summary, but no dated record is kept. 14 components are unused by the app.
- **First move:** add the adoption line to each release PR body (or a small dated `docs/adoption.md`). Note which unused component a planned screen will pick up.
- **Done when:** the next inspection reads at least two dated adoption points.
- **Effort:** S · **Suggested timing:** at the next release

### 5. Make the parts findable, and complete Typography

- **Station:** 9 · **Evidence:** [verified] the manifest nests every compound part under `parts`, but `llms.txt` does not name them and `SelectField` never says where `SelectItem` comes from; `Caption`, `Heading`, `Label` and `Text` have no `accessibility` lines. _(Corrected: the first version said the manifest had no parts.)_
- **First move:** name each component's parts in its `llms.txt` line, say on the field pages which parts their children are, and give the Typography parts an accessibility line in their JSDoc.
- **Done when:** an agent reading only `llms.txt` finds every part, and every component has an `accessibility` field.
- **Effort:** S · **Suggested timing:** with item 1

### 6. Widen the visual net to the app's components

- **Station:** 5, Testing · **Evidence:** [verified] `e2e/visual/covered-components.ts` lists 11 of 33. Badge, Card, Chip, Breadcrumb, Pagination, Select, EmptyState, Link and Typography (all used by the app) have no screenshots.
- **First move:** add Card, Badge, Chip and Pagination, then accept the CI baseline with `npm run visual:baseline`.
- **Done when:** every component the app imports has a screenshot story.
- **Effort:** S · **Suggested timing:** this quarter

### 7. Fill the guidance gaps the generation test hit

- **Station:** 9 · **Evidence:** [verified] the test agent had to guess:
  - the form column width (stories use inline `28rem` / `22rem`) and the spacing between form blocks;
  - whether a lone `title` counts as an Alert "message";
  - focus timing after a failed submit (TextField focuses at once, Form Validation uses `requestAnimationFrame`);
  - form reset for `Select`.
- **First move:** one sentence each in the relevant JSDoc or pattern MDX, plus a semantic form-width token if a form column is a real recurring layout.
- **Done when:** a re-run of the same brief needs no guesses on these points.
- **Effort:** S · **Suggested timing:** this quarter

### 8. Small naming tidy-ups

- **Station:** 2 and 4 · **Evidence:** [verified]
  - `Button.tsx:73` names the event `e`, against the `AGENTS.md` naming rule, in the reference implementation;
  - icon props come as `icon` + `iconPosition` (Button) and as `iconStart`/`iconEnd` (Input, Select);
  - the component count reads 32 in `docs/migration-plan.md` and `src/PLANNING.md`, and 33 elsewhere.
- **First move:** rename `e` the next time Button is touched. Decide and document whether the two icon-prop shapes stay. Update the two counts.
- **Done when:** the decision is written in `AGENTS.md` and the counts agree.
- **Effort:** S · **Suggested timing:** whenever Button next changes

## 🔧 Access upgrades (sharper next inspection)

- **Connect a design-systems knowledge MCP** so the Station 1 benchmark is `[verified]`: `claude mcp add --transport http design-systems https://design-systems-mcp.southleft.com/mcp`.
- **Budget two or three Figma calls** for the February inspection (a `get_metadata` on the Components page), so Stations 2, 4 and 6 read the file live instead of from the build records.
- **Run the Storybook dev server during the inspection**, so Station 10 can test the MCP itself, not only the CLI.

## 🟢 Keeping the greens green

- **Station 1, Coverage:** add a component only when a screen asks (the Fase 8 rule), and list each gap on the Patterns Overview so it stays visible.
- **Station 2, Best practices:** keep turning `AGENTS.md` rules into lint rules, as with `forwardRef`, deep imports and tier-1 tokens.
- **Station 3, Accessibility:** add contrast pairs with every colour token, and keep `a11y.test: 'error'`.
- **Station 4, Shared language:** check new props against the vocabulary (`size` `xs`–`lg`, `variant`/`appearance`, `on<Thing>Change`, `invalid` + `error`) in review.
- **Station 5, Testing:** keep all 5 CI checks required in the ruleset.
- **Station 7, Governance:** keep releasing at phase boundaries through `npm run release`, and keep writing an ADR per lasting decision.
- **Station 10, Agent access:** re-run the generation test after any change to the JSDoc rules or the manifest generator.

## Cadence

- Re-inspect (deep, all stations): 2027-02-18, as planned, or at v0.12.0 if that comes first.
- Everyday checks to wire into CI now: the visual coverage for the app's components (item 6) and the Figma token-drift diff (item 3).
- Owner of this work order: Mariana · Review: at each release PR, check which items moved.
