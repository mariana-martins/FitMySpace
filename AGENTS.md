# FitMySpace conventions

FitMySpace is a search engine for home organisation products across stores:
Next.js 16 (App Router), React 19, TypeScript, TanStack Query and Zod, styled
with CSS Modules on the Style Dictionary tokens of Nook UI, the in-repo design system (no
Tailwind: `docs/adr/0011-css-modules-only.md`). See README.md and `docs/` for the architecture.

## Working with Mariana

- She writes in Portuguese: answer in Portuguese. Code, comments, stories,
  commit messages and docs stay in English.
- Do not commit or push until she asks. She reviews every change first; leave
  the work uncommitted and list what changed.
- Stay inside the requested scope. If you find a problem outside it (a bug in
  another component, an outdated doc), report it and ask before fixing it.
- Before deciding how something should look or work, check how the codebase
  already does it and follow that pattern. Consistency beats novelty.

## Architecture

- **App (`src/app/`, `src/components/app/`)**: the routes in `src/app/`, and the app's own
  components in `src/components/app/`, one folder each. Smart components (data, state, business
  rules) live here. The page frame
  (SkipLink, header, `main#main-content`, Footer) is composed in `src/app/layout.tsx`, as the
  Page Layout pattern says, and pages render only their content.
  App tests live in `src/__tests__/`, mirroring the source folders.
- **Data**: TanStack Query hooks in `src/hooks/`, API helpers and Zod schemas in
  `src/lib/`. Validate external data and search params with Zod.
- **State**: filters and pagination live in the URL (search params), not in
  React state.
- Do not add a `loading.tsx` above `/products/[id]`: it makes unknown products
  return 200 instead of 404.
- **Brand mark**: `src/app/icon.svg` is the one drawing of the app's mark (the SVG favicon, the
  header's brand and the shared-link picture in `src/app/opengraph-image.tsx`). After changing it,
  run `npm run brand:icons`: it redraws `src/app/favicon.ico`, `src/app/apple-icon.png` and
  `public/icons/*.png`. Never edit those by hand. Nook UI, the design system, has its own mark and
  logo in `.storybook/brand/`: Storybook's tab icon, sidebar logo and Introduction.

## Design system (`src/components/design-system/`)

The design system is **Nook UI** (`docs/adr/0013-nook-ui-name.md`), not tied to FitMySpace: its
components, stories and examples never name the app (the sample site is Tidy Home, a made-up one).
Only the README, the Introduction and a pattern's **In the App** section mention FitMySpace, as the
first app built on it.

Read `src/PLANNING.md` (the design system's plan and status) and the design system README before
any design-system work; the rules below are its essentials.

- **Strict boundary**: presentational components only. No app state, business
  logic, API calls or data fetching. Data comes in through props, events go out
  through callbacks.
- **Migrating legacy components** follows `docs/migration-plan.md` only: its order, one legacy
  component per PR across the whole app, deleted in that PR, and the
  legacy-to-design-system map. Never swap one in passing in an unrelated change. The migration is
  complete: `PageLayout` was the last legacy component (the `templates/` folder is gone) and the
  `about/page.tsx` markup step — the last one — landed with the deletion of the `/design-system`
  check page, whose token and font guard lives on the About page.
  An app component that holds URL or query state, or reads the app's data or routes, is not deleted:
  once the design system owns its look it stays in `src/components/app/` as a smart component
  (`ProductCard`, `ProductGrid`, `SearchResults`, `Navbar`, `Footer`, `ProductDetail`). The migration is the composition, not the folder
  (`docs/adr/0010-smart-organisms-stay.md`; the folder was `organisms/` until
  `docs/adr/0012-app-components-folder.md`).
- **Look**: modern, luxurious, serene. Do not copy how the legacy component was
  designed.
- **Folders**: components in `ui/`, Foundation pages in `foundations/`, the
  Introduction page in `introduction/`, the Changelog page in `changelog/` (renders
  `CHANGELOG.md` through a `?raw` import), the Contributing & Accessibility page in
  `contributing/` (the new-component checklist; it links to this file instead of copying
  it, so keep its links in step when a heading here changes), Storybook-only helpers in `docs/`,
  plain helpers shared by components in `utils/` (e.g. `joinIds` for
  `aria-describedby`, `UTILITY_VARIANTS` with the icon and label of each, shared by `Alert`, `Toast`, the field errors and the variant types of `Button` and `Badge`). Reuse them instead of copying a helper into a component.
  Sidebar: `Design System/Components/<Category>/<Name>` with the categories
  Actions, Forms, Navigation, Display, Feedback, Overlays, Typography and Utilities (add one to
  `storySorts` in `.storybook/main.ts` when needed).
- **Folder per component** in `ui/`: `Name.tsx`, `Name.types.ts`,
  `Name.module.css`, `Name.test.tsx`, `Name.stories.tsx` and an `index.tsx`
  barrel that exports the component and its types (`export type`). `Button` is
  the reference implementation. Add one `export * from './ui/Name';` line to the
  entry point `design-system/index.ts` (`index.test.ts` fails without it).
- **Entry point**: the app imports the design system from `@/components/design-system`
  only. ESLint rejects any deeper path outside the folder, alias or relative, except
  `tokens/tokens.css`. Inside the design system, components import each other relatively
  (`../Icon`), never through the entry point. Stories and patterns are the exception: they import
  every other design-system component from `@/components/design-system`, as the app does, because
  the Storybook MCP and `storybook tools docs show` print a story's imports as the example an agent
  copies. Only the story's own component (`./`), the `docs/` helpers and `utils/` stay relative.
- **Storybook-only helpers** (used by the Foundation pages, not public API) live
  in `docs/`, not `ui/`. Reuse them instead of copying markup between stories:
  `CopyTokenButton` copies a token's `var(--…)` reference, with an icon and a
  screen-reader announcement (`iconOnly` for narrow cards); `LinkCard` /
  `LinkCardGrid` link to another Storybook page with a whole-card link;
  `LabelledField` puts a visible label above a bare `Input`, `Select` or
  `Textarea` in their stories (never use `aria-label` alone in an example). Foundation pages
  never hard-code token lists or values: read them with `getTokens` from
  `docs/tokens.ts` (generated `tokens/tokens.docs.json`) and lay them out with
  `FoundationPage`, `TokenGroup` and `TokenRow`.
- **API**: extend native props with `ComponentPropsWithoutRef<'el'>`, omitting
  conflicting ones (e.g. `size` on `<input>`). Take `ref` as a prop (React 19)
  and pass it to the native element:
  `function Name({ ref, ...props }: NameProps & { ref?: Ref<HTMLElement> })`. ESLint
  rejects `forwardRef` in the design system. Add `'use client'` only to components that use client-only React
  (state, effects, refs, event handlers, or a Radix primitive with hooks).
  `useId` works on the server, and rendering a client component such as Radix
  `VisuallyHidden` does not make a component client: `Textarea`, `TextareaField`,
  `Breadcrumb` and `Skeleton` stay server components.
- **Icon props**: a component with one icon that may sit on either side of its text takes `icon`
  and `iconPosition` (`Button`). A form control names the icon by its end, `iconStart` and
  `iconEnd`, because its own parts already hold fixed places (the `Select` chevron at the end, so
  `Select` and `SelectField` take `iconStart` only; `Input` can hold one at each end). Choose by
  that, not by taste.
- **Icons**: every icon is drawn through `Icon` with an entry from `DS_ICONS`
  (`ui/Icon/icons.tsx`), the only file that imports `lucide-react`; ESLint
  rejects the import anywhere else in the design system. An `icon` prop takes a
  name (`icon="search"`), never an element. A component sizes its icon by
  writing `--icon-size` from its own token in the class it passes. A new icon
  goes into the registry, with its current Lucide name (not an old alias) and a
  `usedIn` line.
- **Screen-reader-only text**: use `VisuallyHidden` from
  `@radix-ui/react-visually-hidden` (e.g. the "Error: " prefix, a `role="status"`
  announcement). Never add a local `.visually-hidden` class or inline style. The design
  system does not wrap it: `ui/VisuallyHidden/` holds only its Storybook page
  (Components/Utilities), which explains when to use it, and `VisuallyHidden.docs.tsx`, Radix's
  component under a local name that carries the page's JSDoc and its `@import` from Radix (a meta
  `component` from `node_modules` makes the MCP import every example component from that package).
  Never export it from the entry point.
- **MDN check**: for every new component, verify the ARIA attributes and DOM
  typings against MDN before writing the API.
- **Never use tier-1 tokens** (`--ds-colour-*`, `--ds-radii-*`, `--ds-font-*`…,
  anything that is not `--ds-semantic-*` or `--ds-component-*`) outside `tokens/`:
  not in components, stories, docs helpers, or the app's CSS and TSX. Read the
  semantic role instead, and add one to tier 2 if none fits. Only the pages that
  document tier 1 (`foundations/`, `introduction/`) may name it.
  `tokens/tokens.usage.test.ts` scans all of `src` and fails on any other use.
- **Tokens**: three tiers of JSON in `tokens/` (tier 1 literal values, tier 2
  semantic, tier 3 component). Components use tier-3 (or tier-2) variables only,
  never hex values. Tier-3 JSON references tier 2, never tier 1
  (`tokens/tokens.tiers.test.ts` enforces it): add a semantic role first. Button
  and Input share `semantic.size.control.*` heights (32/40/48/56px). Every size,
  spacing, shadow offset and blur, and duration is a multiple of 4; only stroke
  widths (1px, 2px) are exempt. The typography `shorthand` tokens are generated
  by a preprocessor in `sd.config.mjs`, not written in the JSON. In colour
  tokens `subtle` means neutral, not faint: `border.subtle` is darker than
  `border.default`. After editing JSON run `npm run tokens:build`; never edit
  `tokens.css`, `tokens.docs.json` or `foundations/token-reference/TokenReference.mdx` (every
  semantic token by name, value and comment, in plain MDX for the Storybook MCP) by hand. Never name a token key `value` inside a group (e.g.
  `text.value`): Style Dictionary reads it as the token's value and outputs
  `[object Object]`. Use `default`. Never write braces in a token `comment` (`animated={false}`):
  Style Dictionary reads `{…}` as a reference and the build fails.
- **Every value is a token**: a component's CSS reads a token for each colour, size, spacing,
  radius, border width, shadow, duration, easing and aspect ratio (`semantic.aspect-ratio.*`), never
  a literal (`aspect-ratio: 4 / 3`, `200ms`; Stylelint rejects a literal `aspect-ratio`). Tokens
  hold values, not behaviour: a variant that only switches something on or off (e.g. `Link`'s
  `animated={false}`) is a prop that reuses the tier-3 tokens of the values it shares, and says so
  in their `comment`; it adds a tier-3 token only for a value of its own. A new kind of value (as
  aspect ratio was) gets all three tiers and a Foundation page in `foundations/`, listed in
  `storySorts`, the Introduction and the README.
- **Stories** mirror `Button.stories.tsx`, in CSF 4 (`docs/adr/0009-csf-4-stories.md`):
  - `import preview from '#.storybook/preview'`, then `const meta = preview.meta({...})` and
    `export const Name = meta.story({...})`; no `Meta`, `StoryObj` or `satisfies`;
  - title `Design System/Components/Name`, `tags: ['autodocs']`;
  - the component's description lives in its JSDoc, above the function the meta's `component`
    names, not in the meta: an intro, `### Best Practices`, `### Key Features` (ending with a
    **Pass-through** line: where the other props and `ref` go) and `### Patterns`, then a
    `@summary` of at most 90 characters and an `@import` line from `@/components/design-system`
    that names this component alone (the MCP reads only the first name, and a list turns into
    `import { Dialog as DialogContent }`). The Docs page and the Storybook MCP both read it; the
    MCP ignores `parameters.docs`;
  - a compound component lists its other parts in the meta's `subcomponents`
    (`subcomponents: { Dialog, DialogTrigger, DialogTitle, … }`), and each part has a short JSDoc
    of its own: what it renders, where it goes, its key props, a **Pass-through** sentence and its
    own `@import`. The MCP then prints a props table per part and imports every part from
    `@/components/design-system` in the examples; the Docs page shows a tab per part;
  - `Default` with explicit `args`, an `argTypes` `description` for every
    control, and "Use the controls below to experiment...";
  - then `AllSizes`, `WithIcon` (named 'With Icons'), `Disabled`, and
    `PseudoStates` (named 'Interactive Pseudo States', using
    `storybook-addon-pseudo-states`);
  - every state the component can reach that the stories above do not show gets its own story:
    an error, loading, empty, open or long-text state (e.g. `WithError`, `LongText`);
  - recipes that show this one component in a real setting, e.g. 'Form Example (A11y)'
    (a composition of several components is a pattern, see **Patterns**);
  - a render that needs state or a handler lives in a named function passed by reference,
    `render: RoomDimensionsForm`, never wrapped as `render: () => <RoomDimensionsForm />`: the
    Storybook MCP prints the code of the function it is given, so the arrow shows an agent one
    line and the reference shows the whole recipe. Patterns follow the same rule;
  - every story has a `/* --- Name --- */` header comment, a JSDoc description right above its
    export (`/** … */` then `export const Name = meta.story`), a `play` test where it adds value,
    and `docs.source.code` when the render is complex. The Docs page and the Storybook MCP both
    read the JSDoc; `parameters.docs.description.story` reaches the Docs page only, so never use it;
  - `play` takes `canvas` and `userEvent` from its context (`play: async ({ canvas, userEvent })`),
    never `within(canvasElement)` or the `userEvent` import; a helper that clicks receives that
    `userEvent` as an argument. `canvas` sees only the story, so what Radix renders in a portal
    (a dialog, a select list, a toast) is found with `within(document.body)`;
  - a visible story's `play` only checks the resting state. Storybook runs it on
    every load, so a play that clicks, types, hovers or opens something leaves the
    story changed before anyone touches it (a list flashes open, an error shows up).
    Put the interaction in a copy named `NameInteraction`: `Name.extend({...})`, named
    'Name: Interaction (Test Only)', with `tags: ['!dev', '!autodocs']` and the interactive
    `play`. It is hidden
    from the sidebar and the docs page, and `npm run test:storybook` still runs it;
  - layouts use inline `style`, not meta decorators or shared style constants;
  - the meta links the component's node in the Figma file with
    `parameters: { design: figmaDesign('6:2543') }` (`docs/figmaDesign.ts`, shown in the Design
    panel of `@storybook/addon-designs`). A story overrides it only where the file has a node that
    shows exactly that story (an error variant; a pattern's example in the Patterns section). A
    component missing in Figma has no link. Neither the Docs page nor the Storybook MCP reads it;
  - the global decorator in `.storybook/preview.tsx` centres every story on both axes. A
    story that should fill the width (a grid of cards) sets `width: '100%'` on its root; one
    that should stay narrow sets `width` with `maxWidth: '100%'`, not `maxWidth` alone, which
    collapses to its content. Full pages set `layout: 'fullscreen'` and are not centred.
- **Patterns** (`patterns/<Name>/<Name>.stories.tsx` and its Docs page `<Name>.mdx`, sidebar
  `Design System/Patterns/<Group>/<Name>`, folders flat as in `ui/`): recipes that compose
  several design-system components (search page, product card). Stories only: no new
  component, no CSS Module, layout in inline `style`, sample data local to the file, or shared
  from `docs/` when several patterns use it (`docs/sampleImages.ts`, `docs/sampleProducts.tsx`,
  `docs/sampleSite.tsx`), no fetch. The app owns the state (URL, queries), and the pattern says
  where it goes.
  - Groups: **Page Sections** (a piece of a page made of several components), **Tasks**
    (something people do from start to finish), **Pages** (Page Layout, the template, and
    whole pages) and **Guides** (choosing between components). Add a pattern to its group in
    `storySorts` in `.storybook/main.ts` and to its group's grid in `patterns/Overview.stories.tsx`.
  - The description lives in `<Name>.mdx`, a Docs page attached to the stories:
    `<Meta of={NameStories} />`, `<Title />`, the description in Markdown, then `<Stories />`.
    It has the same sections: the problem, `### What It Solves` (what goes wrong without it),
    `### When to Use` (with what it is not for), `### Anatomy`, `### Accessibility` and
    `### In the App`. A component page links to its patterns under `### Patterns`.
  - Never in the meta: with CSF 4 neither the Docs page nor the Storybook MCP reads a JSDoc above
    `preview.meta`, and the MCP ignores `parameters.docs`; it prints an attached MDX page whole,
    under `## Docs`. The meta has no `tags: ['autodocs']` (Storybook refuses it beside an attached
    page), and `parameters.docs.stories.filter` in `.storybook/preview.tsx` keeps the test-only
    copies off the page. Storybook's MDX has no GFM, so no tables: write a list.
  - A pattern that needs a missing component waits for it instead of drawing its own, and
    the gap goes on the Overview's "Not in the design system yet" list.
- **CSS Modules**: kebab-case class names (`.icon-only`, `.error-icon`), read
  with bracket access (`styles['error-icon']`). Stylelint (`stylelint.config.mjs`,
  `npm run lint:css`) enforces it and fails on any unknown `--ds-*` token or any
  tier-1 token in any CSS under `src/`, the app's included; `tokens/tokens.usage.test.ts` checks the
  `--ds-*` names used in `.ts`, `.tsx` and `.mdx` files.
- **No inline styles** outside stories: put styling in a CSS Module with design
  tokens, in the app as well as in the design system. The app's layout is CSS Modules
  too: the page column is `src/app/container.module.css` (`.container`, `.page`), and
  a page or app component keeps its margins, gaps and grids in its own module, each a token. ESLint rejects the `style`
  prop everywhere else; the only exceptions are the Storybook-only helpers in
  `docs/` and a value known only at run time (`Skeleton`'s width and height).
- **Focus**: new components draw the ring with `semantic.focus.ring.colour`,
  `width` and `offset` (or `offset-inset` inside clipped or packed containers);
  add a tier-3 `focus-ring` token only when the default colour lacks 3:1 contrast.
- **Breakpoints**: `semantic.breakpoint.*` (sm 640, md 768, lg 1024, xl 1280). A media query
  cannot read `var()`, so write the value out in range syntax, `@media (width < 640px)`, with
  the token name in a comment. `tokens/tokens.breakpoints.test.ts` fails on any other width.
- **Layers**: `z-index` only through `semantic.layer.sticky` (a band that sticks to the top
  of the window, such as the site header), `semantic.layer.overlay` (dialog and its scrim),
  `semantic.layer.floating` (Select list, Tooltip) and `semantic.layer.toast` — never a
  bare number. Put them only on the root of what Radix renders in a portal (a direct child
  of `<body>`), or, for `sticky`, on the sticky band in the page frame; anywhere else inside
  the page an ancestor with `transform`, `opacity` or
  `filter` traps the layer. A component with stacking of its own inside sets
  `isolation: isolate`, so its inner layers cannot leak out. The multiple-of-4 rule does
  not apply to `z-index`.
- **Reset**: `reset.css` (in `@layer reset`, loaded first by `globals.css` in the app and
  Storybook) is what every component is drawn on: border-box, no default margins, padding or
  bullets, borders that start `0 solid` (a width and a colour are enough), form controls in the
  page's type. Keep it to that; a component that wants a browser default back sets it itself.
- **Typography outside components**: use the generated shorthand,
  `font: var(--ds-semantic-typography-<role>-<size>-shorthand)`, plus its
  `letter-spacing` token. Never rebuild a style from separate font tokens.
- **Tests** mirror `Button.test.tsx`: `describe('Name — area')` blocks under
  `/* === AREA === */` banners, React Testing Library queries by role and name,
  and a `jest-axe` check.
- Storybook runs a11y checks with `test: 'error'`: any violation fails the run.
  Exception: `storybook-addon-pseudo-states` only applies hover, active and
  focus styles in the Storybook UI, not in the Vitest runner, so axe never
  checks those states. Their contrast is enforced by
  `tokens/tokens.contrast.test.ts`: when you add a component or a colour token,
  add its text/background and border/focus pairs there.
- **Storybook MCP**: `.mcp.json` registers `@storybook/addon-mcp` as `storybook`
  (`http://localhost:6006/mcp`), live only while `npm run storybook` runs. Its
  `docs-show` returns the component's JSDoc, the props table (server docgen, on by default
  since Storybook 11), a section per entry of the meta's `subcomponents` and the code of the
  first three stories, printed with the `@import` lines and each story's JSDoc; it never shows
  `parameters.docs` (`description`, `source.code`). A page with no props table (a pattern) shows
  every story, and an attached MDX page follows whole under `## Docs`. With no meta `component`,
  Storybook picks a component whose name is in the title, so Product Card opens with `Card`'s
  JSDoc and Dialog Form with `Dialog`'s, before the pattern's own page. The table merges a discriminated union into
  loose optional props (`invalid?: boolean`) and leaves out inherited native props, so the JSDoc
  says both. For an MDX page it prints the source, so the generated Token Reference
  (`design-system-foundation-token-reference--docs`) is where an agent reads the token names: the
  Foundation pages draw theirs at run time and their code names none. Without a dev server,
  `npx storybook tools docs show --id <id>` prints the same props and examples (ids from
  `npx storybook tools docs list`), and `npx storybook tools test run --changed` runs only the
  stories your uncommitted changes affect, before the full `npm run test:storybook`.
- **Manifest and llms.txt**: `manifest.json` (the design-system root) and `llms.txt` (the repo root;
  `staticDirs` publishes it at the Storybook site root) index every component, pattern and foundation
  page — summary, props, accessibility lines — generated from the stories, the types files and the
  patterns' MDX by `npm run manifest:build`. CI fails on drift (`npm run manifest:check`):
  regenerate after changing any JSDoc, prop, story title or pattern description.

## Code style

- Prettier decides formatting (`.prettierrc`: 2 spaces, single quotes,
  semicolons, trailing commas, width 100, sorted imports). Lint-staged runs
  ESLint and Prettier on commit.
- ESLint (type-checked TypeScript, React, hooks, Next, `jsx-a11y`, Storybook)
  must pass with no errors or warnings.
- Readable code: descriptive names, no one-letter variables (`(product) =>`,
  not `(p) =>`; `index`, not `i`), in source and tests. Prefer named functions
  over long chains or dense inline lambdas.
- Comments explain the non-obvious why only. Do not restate the code. Do not
  comment every item: inside a type (between its props or members) and between CSS
  declarations, add a comment only when the name or value does not already explain it.
- Use the `@/` path alias for imports from `src/`.

## Accessibility (WCAG 2.2 AA)

- Semantic HTML first; ARIA only when no native element fits.
- Text contrast 4.5:1; UI parts, borders and focus indicators 3:1. Check the
  real hex values, including states (hover, disabled, placeholder).
- Every form control has a visible label tied to it. Errors name the field and
  say how to fix it, are linked with `aria-describedby`, and never rely on
  colour alone.
- Visible keyboard focus everywhere; respect `prefers-reduced-motion` and
  `forced-colors`.

## Checks

Run what applies before saying a change is done, and report failures honestly:

- `npx tsc --noEmit -p .` — types. On a fresh checkout run `npx next typegen` first: it writes
  `next-env.d.ts` and the route types, which git ignores (CI does the same).
- `npm run lint` — ESLint.
- `npm run lint:css` — Stylelint (design-system CSS).
- `npm test` — Jest (app and design system).
- `npm run test:storybook` — Storybook play and a11y tests (design system).
- `npm run tokens:check` — `tokens.css` and `tokens.docs.json` match the token JSON (run
  `npm run tokens:build` if it does not).
- `npm run manifest:check` — `manifest.json` and `llms.txt` match the stories, types and MDX pages
  (run `npm run manifest:build` if they do not).
- `npm run test:e2e` — Playwright journeys through the app (search, filters,
  pagination, a search the server fails to answer and its "Try again", the product page and its
  404, Recent Arrivals, the header's main navigation, a new page opening at its top, and the
  keyboard path, the last also in WebKit, plus
  the phone layout on a Pixel 7 viewport and the design system's tokens and font checked on the
  About page),
  against a production build. Find things by role and accessible name only, so a
  journey survives the swap from a legacy component to a design-system one.
- `npm run test:visual` — Playwright screenshots of the stories of the components
  in `e2e/visual/covered-components.ts`, against the Linux baseline in
  `e2e/visual/baselines/`. A local run on macOS differs in font rendering: trust CI.
- `npm run test:e2e:ui` and `npm run test:visual:ui` open the same suites in
  Playwright's UI Mode, to watch and step through them. For people, not for agents.
- `npm run adoption` — which design-system and legacy components the app's
  production code imports. A measurement, never a failure; CI writes it to the
  job summary.
- For visual changes, look at the result in Storybook (`npm run storybook`) or
  the app (`npm run dev`, on http://localhost:3200); jsdom never sees colour or layout.

When a change is meant to alter the look, the CI visual job fails and writes the
new baseline. Run `npm run visual:baseline` (it waits for CI and downloads it),
look at every PNG it changed, and commit them in the same pull request. Never
make a baseline on macOS, and never raise the screenshot tolerances to get a run
to pass.

`.github/workflows/storybook-pages.yml` publishes the Storybook (never the app)
to GitHub Pages once CI passes on `main`. Links between Storybook pages must stay
relative (`StorybookLink`, `LinkCard`) so they work under the Pages sub-path.

GitHub Actions (`.github/workflows/ci.yml`) runs all of these, plus
`npm run format:check` and `npm run build`, on every pull request and on pushes
to `main`.

## Git

- Conventional Commits, enforced by commitlint (`feat(button): ...`,
  `fix(typography): ...`). Keep the header and each body bullet on a single line
  of at most 100 characters (`header-max-length`, `body-max-line-length`).
- The pre-commit hook runs lint-staged, the token and manifest checks and the full test suite.
  The pre-push hook runs the app journeys (`npm run test:e2e`) on a fresh build;
  it fails if something already listens on port 3300, so it never tests an old build.
- Versions, tags and `CHANGELOG.md` come only from `npm run release`. Never
  bump versions or edit the changelog by hand.
- `main` is protected: every change goes through a pull request, and the required CI
  jobs must pass before it merges.

### Breaking changes and deprecations

A change is breaking when code that uses the design system stops compiling or
behaves differently after it: a removed or renamed component, prop, value or
token, a prop that becomes required, a changed default, or a changed DOM or ARIA
contract that a consumer or a test relies on.

- Mark it with a `BREAKING CHANGE:` footer in the commit (release-it bumps the
  version and lists it in the changelog) and add a migration note in the same PR:
  what to change, before and after.
- Deprecate before removing: the old API keeps working for one minor version,
  marked `@deprecated` in its JSDoc with what replaces it, and is removed in the
  next one with the `BREAKING CHANGE:` footer.
- The pull request template asks "Breaking?": answer it in every PR.

### Decisions

Decisions that outlive a PR go in `docs/adr/` as short Architecture Decision
Records (`NNNN-title.md`: context, decision, consequences). Supersede an ADR
with a new one instead of rewriting it.

## Figma

- **Code and Storybook are the source of truth** for the design system; the
  Figma file holds brand and exploration (`docs/adr/0001-code-is-the-source-of-truth.md`).
  It is not expected to mirror every component, so a component missing in Figma
  is not drift. Figma catch-up is optional, in the order Typography, Input /
  TextField / Select, Dialog, List, Card, with prop names mirrored from the code.
- The design-system file is `2vgKu1CEc6b79vwFHLYcFM`. The account is on the
  free Starter plan and the Figma MCP allows very few calls before it blocks
  until the reset. Upgrading is not an option.
- `npm run figma:drift` (no Figma call) lists the token declarations that changed since the
  variables were last synced to Figma (`LAST_SYNCED` in `scripts/figma-token-drift.sh`). After
  syncing them, set `LAST_SYNCED` to that commit in the same pull request. The pull request
  template asks whether a change reached Figma.
- Plan the whole job first, combine reading, editing and the screenshot into as
  few `use_figma` calls as possible, and save long scripts to a file before
  running them so a blocked call loses nothing.
- Code Connect needs an Organization plan and is not available.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
