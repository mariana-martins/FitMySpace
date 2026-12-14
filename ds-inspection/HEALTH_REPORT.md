# Design system health report (How healthy is my design system?)

Nothing here should worry you: in four weeks the system went from well built but unused to well built and used, with no legacy left, every component in Figma and every CI check binding on `main`. What is left is follow-through. The fixes from today's inspection sit on an unpushed branch, the screen-reader plan is still unwritten, and Adoption and Platform maturity can only reach Strong once a second consumer exists. Here's the dimension-by-dimension picture.

**Date:** 2026-12-14
**Assessment type:** Direct inspection of the repo on branch `chore/inspection-2026-12-14` (head `e4e5984`): scripts run fresh today (`npm run adoption`, `npm run figma:drift`, token counts). Today's companion reports were reused where they overlap. No Figma MCP call was made (Starter budget).
**Library type:** Design system: three-tier tokens, 33 components, 22 patterns, a documentation site, versioned releases, ADRs and a changelog
**Previous assessment:** 2026-11-18 · Companion reports: `ds-inspection/reports/2026-12-14-inspection.md` (10-station inspection) and `ds-inspection/reports/2026-12-14-full-diagnostic.md` (six chained audits), both from the same day

> Note: no numeric scores are used below. Instead, each dimension gets a status label: 🟢 Strong / 🟡 Functional / 🟠 Weak / 🔴 Absent. Numeric scores invite false precision that this assessment can't actually back up.

> Branch note: several findings below describe fixes committed on `chore/inspection-2026-12-14`. They are not on `main` yet, and the published Storybook still shows the old examples until that branch merges.

---

## Overall health

| Dimension         | Status        | Key finding                                                                                                                   |
| ----------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Tokens            | 🟢 Strong     | Three tiers enforced by tests and lint, role-named and commented, one source. Figma is one token behind (`brand.wash`)        |
| Components        | 🟢 Strong     | 33 components on one API contract with all states covered. A written in/out rule and no duplication; gaps wait for a screen   |
| Documentation     | 🟢 Strong     | 33 of 33 components and 22 of 22 patterns guided; generated surfaces checked in CI; a Contributing & Accessibility page       |
| Adoption          | 🟡 Functional | The app uses 19 of 33 components and no legacy is left; a dated history now exists. One consumer, 14 components not yet used  |
| Governance        | 🟢 Strong     | A ruleset with 5 required checks, 12 ADRs, a breaking-change and deprecation policy in use, the plan tracked in the repo      |
| AI readiness      | 🟢 Strong     | Manifest, `llms.txt`, Token Reference, MCP and CLI. Agent-layer gaps fixed on the branch; the generation test not re-run yet  |
| Platform maturity | 🟡 Functional | Semver through release-it at phase boundaries, with a migration-note and deprecation policy; no package or pinning, by choice |

**Maturity stage: Measured (early).**

- Adoption is measured in CI and now recorded per release (`docs/adoption.md`).
- Reviews recur: this is the third, after 2026-08-04 and 2026-11-18.
- Decisions are recorded as ADRs.
- Quality gates block merges.

To reach **Optimised**, the system needs two things:

- **Trends, not only snapshots.** Adoption has started a history; drift and docs coverage have none yet.
- **A second consumer** to test the platform contract.

---

## Summary

Every Weak or Absent dimension from November has moved up.

- **Adoption** went from absent to in use: the migration finished on 2026-12-09.
- **Governance** became binding: a ruleset, ADRs and a breaking-change policy.
- **AI readiness** went from a promising rules file to a full agent layer that passed a cold generation test.

The work now is closing loops rather than building:

- merge the branch that fixes the agent layer and records adoption;
- re-run the generation test to prove those fixes;
- write the screen-reader plan, which has been open since November.

The two Functional dimensions are bounded by having one consumer. That is not a fault to fix, so don't chase it.

---

## Dimension findings

### 🟢 Tokens

- **Count:** 1,478 tokens (144 primitive, 293 semantic, 1,041 component) across 10 tier-1, 12 tier-2 and 29 tier-3 files.
- **Growth:** up 15% since November, in step with the new components (Sheet, Tabs, Popover, AlertDialog, Combobox) and the new value kinds (aspect ratio, breakpoints).
- **Enforcement:**
  - `tokens.tiers.test.ts` checks tier 3 → tier 2.
  - `tokens.usage.test.ts` and Stylelint reject tier-1 tokens outside `tokens/`.
  - `tokens.breakpoints.test.ts` closes November's one escape: breakpoints are now tokens, written out in `@media` with their names.
- **Since this morning, on the branch:**
  - `semantic.colour.background.brand.wash` gives the share image a role instead of a tier-1 colour.
  - The image's hex copies now have a test that fails when a token changes and its copy doesn't.
  - `component.switch.track.gap` (never read) is marked deprecated, to go in the next minor release.
- **Figma:** `npm run figma:drift` reports one declaration Figma lacks, `--ds-semantic-colour-background-brand-wash`. It is expected after this morning's change and is small, but it is the first drift since the 770ab2d sync.
- **Action:** sync `brand.wash` to Figma in the next budgeted pass, then move `LAST_SYNCED`.

### 🟢 Components

- **Inventory:** 33 components in 8 categories.
  - Most are foundational.
  - Field wrappers and overlays form the compound layer.
  - Feature compositions live in 22 stories-only patterns.
- **No duplication:** `Dialog`, `AlertDialog` and `Sheet` share Radix Dialog under separate, documented contracts.
- **In/out rule:** stated in `AGENTS.md` and ADR 0010. The design system is presentational only. Smart components stay in the app, now in `src/components/app/` after ADR 0012 dropped the Atomic Design folder name.
- **November's API inconsistency is resolved:**
  - The icon-prop shapes are now a documented rule: `icon` + `iconPosition` when the icon can sit on either side, `iconStart` / `iconEnd` for form controls.
  - The reference implementation no longer has a one-letter variable.
- **Benchmark gaps:** Table, Menu, Accordion, Avatar, Stepper, DatePicker and a Button loading state. No drift sits behind any of them, so by the system's own rule (build when a screen asks) they wait.
- **Action:** none now. Build Button loading first when a screen asks.

### 🟢 Documentation

- **Coverage:** every component reaches the top rung (Best Practices, Key Features, Patterns and a `@summary`), and so does every pattern (What It Solves, When to Use, Anatomy, Accessibility, In the App). Nothing is undocumented or orphaned, and `manifest:check` fails CI if that changes.
- **Contribution process:** the Contributing & Accessibility page carries it in Storybook and links to `AGENTS.md` instead of copying it. This closes November's main gap.
- **Plan:** `src/PLANNING.md` is tracked now. The READMEs were brought up to date today.
- **Still copied by hand:** some guidance between `AGENTS.md`, the READMEs and `src/PLANNING.md`. Today's refresh needed three files changed for one folder rename.
- **Action:** when a rule changes, update `AGENTS.md` first and let the others link to it rather than restate it.

### 🟡 Adoption

- **Use, not just coverage:** the app imports 19 of 33 components in 16 files (Button and Typography in 8 each), and no legacy component is left (`npm run adoption`).
- **History:** `docs/adoption.md` now holds a dated row per release, from v0.7.0 (0 of 32) to v0.10.0 (19 of 33). release-it appends the next row on its own, which answers November's ask for tracking.
- **The 14 unused components** are mostly form and overlay pieces (TextField, Checkbox, Dialog, Toast, Combobox…). The app has no form, account or settings screen yet, so this is a fit question for the next screens, not a sign the app routes around them.
- **No drift:**
  - no hard-coded colours in the app;
  - no native controls rebuilt outside the system;
  - inline styles only in the share-image route, where the renderer needs them.
- **Design side:** the Figma file covers 33 of 33 components (it covered 2 in November).
- **Why Functional:** there is one consumer and one maintainer, so "teams adopting" cannot be measured beyond this app. Reaching Strong needs a second consumer, not more work here.
- **Action:** when a planned screen will use an unused component, note it in that screen's issue or PR.

### 🟢 Governance

- **Binding gates:** `main` is protected by a ruleset with 5 required CI checks. In November nothing made CI binding.
- **ADRs:** 12 of them in `docs/adr/`, amended rather than rewritten (ADR 0012 amends 0010 today).
- **Breaking changes:**
  - the breaking-change and deprecation policy is in `AGENTS.md`;
  - the PR template asks "Breaking?" and, since today, whether Figma was updated;
  - the policy is in use: `switch.track.gap` is deprecated for one minor version before it is removed.
- **The roadmap:** `src/PLANNING.md` is readable by anyone with the repo. This was flagged twice before.
- **Calibration:** with one owner, this is the right weight. Nothing here would become overhead.
- **Action:** keep it as is; add an ADR per lasting decision.

### 🟢 AI readiness

- **Agent layer:** `manifest.json` and `llms.txt` are generated from the stories, types and pattern MDX and checked in CI. The generated Token Reference gives every semantic token's name, value and comment. The Storybook MCP is registered in `.mcp.json`, and `storybook tools docs show` works without a server.
- **Generation test:** the third test (2026-12-11) passed. An agent with only the MCP built a working screen, but stumbled on relative imports in printed examples, compound parts it couldn't find, and four unguided layout choices.
- **Fixed on the branch** (commit `1dc3595`):
  - stories and patterns import other components from `@/components/design-system`;
  - `llms.txt` names each component's parts;
  - SelectField says where `SelectItem` comes from;
  - the Typography parts gained Best Practices with accessibility notes;
  - the four guidance gaps got a sentence each.
- **Not yet proven:** the generation test has not been re-run against these fixes.
- **Action:** after the merge, re-run the same generation brief and record whether the agent still guesses.

### 🟡 Platform maturity

- **Releases:** semantic versioning through release-it (v0.1.0 → v0.10.0), now at phase boundaries rather than per component, so the cadence is plannable.
- **Migration notes:** the breaking-change policy requires one in the same PR, with before and after.
- **Not a package:** the system is a folder inside the app, so no consumer can pin a version. That is a deliberate choice while there is one consumer.
- **Support:** no response-time expectations, which is reasonable for one maintainer.
- **Why Functional:** the contract exists on paper and is in use for deprecations, but no outside consumer tests it.
- **Action:** revisit packaging, pinning and support terms when a second consumer appears.

---

## Health trend

| Dimension         | 2026-08-04    | 2026-11-18    | 2026-12-14    | Direction since November                                    |
| ----------------- | ------------- | ------------- | ------------- | ----------------------------------------------------------- |
| Tokens            | 🟢 Strong     | 🟢 Strong     | 🟢 Strong     | Steady: breakpoints became tokens; one token awaits Figma   |
| Components        | 🟡 Functional | 🟢 Strong     | 🟢 Strong     | Steady: 27 → 33 components; icon-prop rule written          |
| Documentation     | 🟢 Strong     | 🟢 Strong     | 🟢 Strong     | Steady: contribution page added; plan now tracked           |
| Adoption          | 🔴 Absent     | 🔴 Absent     | 🟡 Functional | Improved: migration done, 19 of 33 used, history recorded   |
| Governance        | 🟡 Functional | 🟡 Functional | 🟢 Strong     | Improved: ruleset, ADRs, breaking-change policy             |
| AI readiness      | 🟠 Weak       | 🟡 Functional | 🟢 Strong     | Improved: manifest, `llms.txt`, MCP, generation test passed |
| Platform maturity | 🟠 Weak       | 🟠 Weak       | 🟡 Functional | Improved: release cadence and migration-note policy         |

System health has improved since 2026-11-18: four dimensions moved up and none regressed. The maturity stage moved from early Systematic to early Measured.

---

## Prioritised action list

Done since the diagnostic this morning, on `chore/inspection-2026-12-14`:

- the agent layer (entry-point imports, parts in `llms.txt`, Typography guidance, the four gaps);
- the Figma drift check moved into `scripts/`, plus the PR-template question;
- the dated adoption history;
- the naming tidy-ups;
- the `brand.wash` role and the share-image colour test;
- the plan tracked in the repo;
- the `src/components/app/` rename (ADR 0012).

**Immediate (next 4 weeks)**

1. **Open the PR for `chore/inspection-2026-12-14` and merge it.** Until then, `main` and the published Storybook still teach agents relative imports, and the adoption history isn't recorded on release.
2. **Re-run the generation test** with the same brief after the merge. It is the only proof that the agent-layer fixes work.
3. **Write the screen-reader test plan** (open since 2026-11-18). Start with Combobox, the Dialog family, Tabs, Select and Toast, then do one VoiceOver + Safari run before v0.11.0. The run itself is human work.

**Near-term (next quarter)**

4. **Widen visual regression** to the components the app uses without a screenshot. Today 11 of 33 are covered; add Card, Badge, Chip and Pagination first, then accept the CI baseline.
5. **Spend the Figma budget once** in the February pass:
   - sync `brand.wash` and move `LAST_SYNCED`;
   - check for orphaned or unscoped variables in the file.
6. **Remove `component.switch.track.gap`** in the minor release after the one that ships its deprecation, with the `BREAKING CHANGE:` footer. At the same time, confirm or prune the four unread semantic candidates: `colour.text.subtle.hover/active`, `border-width.indicator`, `size.target-comfortable` and `shadow.raised-hover`.

**Longer-term (6+ months)**

7. **Build components only as screens ask** (Fase 8), Button loading first, and let each new screen take up the unused form and overlay pieces.
8. **Revisit packaging, version pinning, a tracker and support terms** when a second consumer or contributor appears. That is the only thing that moves Adoption and Platform maturity to Strong.

---

## Scope

- **Inspected:**
  - `src/components/design-system/` (components, types, CSS, tokens, stories, manifest);
  - the app's production code, through `npm run adoption` and the drift scan;
  - `docs/adoption.md`, `docs/adr/`, `AGENTS.md`, `src/PLANNING.md` and the PR template;
  - `e2e/visual/covered-components.ts` and `npm run figma:drift`;
  - git history on this branch;
  - both same-day companion reports.
- **Not inspected:**
  - the Figma file live (no call this pass);
  - the Storybook MCP itself (the dev server was down; the CLI stands in);
  - real screen-reader behaviour;
  - the ruleset and CI were not re-queried since this morning's diagnostic.
- **Assumptions:** one maintainer and one consumer, as recorded in `GARAGE.md`; the branch's commits are judged as they stand, ahead of their review and merge.

> **A note on context:** This assessment sees your system's artefacts — it does not see the history, constraints, or trade-offs behind them. Some findings may flag gaps your team has already considered and accepted. If any finding describes an intentional decision or a known limitation, let me know — I'll calibrate future assessments to your system's actual priorities rather than a generic ideal. The goal is to surface blind spots, not to question choices you've already made deliberately.
