# Nook UI

Nook UI is a design system for calm, accessible interfaces: design tokens on three tiers, the
components built from them, and the patterns that compose those components into page sections,
tasks and pages. It is not tied to one product. FitMySpace, the search engine in this repository,
is the first app built on it; the patterns show their recipes on Tidy Home, a made-up site. The
system lives in this directory, as an in-repo package with a strict boundary: the app imports it
from `@/components/design-system` only.

## Structure

```
design-system/
├── index.ts         # Entry point: the app imports every component and type from here only
├── index.test.ts    # Every ui/ folder is re-exported by index.ts
├── manifest.json    # Generated: the component, pattern and foundation index for agents (npm run manifest:build, with llms.txt at the repo root)
├── reset.css        # The reset every component is drawn on (in @layer reset); loaded first by globals.css
├── tokens/          # Tier 1, 2, and 3 JSON token files + Style Dictionary config
│   ├── tier-1-definitions/    # Core literal values (do not use directly in components)
│   │   ├── colour.json         # Hex codes and raw colour palettes
│   │   ├── typography.json    # Font families, raw sizes, weights, and letter-spacing
│   │   ├── spacing.json       # Base 4px scale (4–128px), also used by sizes
│   │   ├── size.json          # Widths above the spacing scale (240/288/384/400/560/640/720/768/1024/1280px)
│   │   ├── aspect-ratio.json  # Raw frame ratios (1:1, 4:3, 16:9)
│   │   ├── border-width.json  # Raw stroke widths (0/1/2/4px)
│   │   ├── radii.json         # Raw border-radius pixel values
│   │   ├── motion.json        # Durations on 80ms steps and easing curves
│   │   ├── layer.json         # Raw z-index values (50 / 100 / 200 / 300)
│   │   └── shadow.json        # Layered box-shadows tinted with charcoal.900
│   ├── tier-2-definitions/    # Intent-based semantic aliases (use these in components)
│   │   ├── breakpoint.json    # Viewport widths for media queries (sm 640 / md 768 / lg 1024 / xl 1280)
│   │   ├── colour.json         # Semantic backgrounds, text, borders and focus halos (e.g. brand, utility)
│   │   ├── typography.json    # Display, heading, body, control, label, and caption roles (+ generated shorthand)
│   │   ├── spacing.json       # Inset (padding), control padding, gap, and section layout spacing
│   │   ├── aspect-ratio.json  # Picture frames (square, landscape, wide)
│   │   ├── size.json          # Control heights, icons, brand mark, header bar, short fields, checkbox/radio boxes, switch tracks and knobs, badge heights, click targets, thumbnails, containers, card grid, dialog/popover/sheet/listbox/tooltip/toast widths, prose width
│   │   ├── border-width.json  # Stroke roles (default, interactive, selected, indicator, halo)
│   │   ├── radii.json         # Interactive, container, and surface border radiuses
│   │   ├── focus.json         # Focus ring colour, width, offset and inset offset
│   │   ├── motion.json        # Duration (instant → deliberate) and easing (standard, enter, exit, move, linear) roles
│   │   ├── layer.json         # Stacking layers (sticky, overlay, floating, toast)
│   │   └── shadow.json        # Elevation roles (raised, floating, overlay, sunken)
│   ├── tier-3-definitions/    # Component-level token mappings
│   │   ├── alert-dialog.json  # AlertDialog surface, edge, shadow, header text, footer divider, spacing and motion
│   │   ├── alert.json         # Alert background, text and border for each utility colour, soft and fill, plus padding and gaps
│   │   ├── badge.json         # Badge fill and soft colours, sizes, and shapes
│   │   ├── card.json          # Card surface, border, shadow, media frame and ratios, padding and gap
│   │   ├── breadcrumb.json    # Breadcrumb link, current page and separator colours, sizes, target height
│   │   ├── button.json        # Button variant colours, sizes, shapes, and icon sizing
│   │   ├── checkbox.json      # Checkbox box, mark, label, hint and error colours and sizes
│   │   ├── chip.json          # Chip resting, hover, selected and disabled colours, sizes, edge
│   │   ├── combobox.json      # Combobox list, active option, and empty-message styling
│   │   ├── dialog.json        # Dialog surface, edge, shadow, header text, footer divider, spacing and motion
│   │   ├── empty-state.json   # EmptyState icon circle, title and description colours, spacing
│   │   ├── icon.json          # Icon box sizes (xs 12 / sm 16 / md 20 / lg 24px)
│   │   ├── input.json         # Input + TextField colours, states, halo, sizes, and unit styling
│   │   ├── link.json          # Link colours, underline widths and offset, motion, standalone sizes
│   │   ├── list.json          # List surface, dividers, title and description colours, leading circle, row sizes
│   │   ├── page-hero.json     # PageHero column width, icon circle, title and description colours, spacing
│   │   ├── pagination.json    # Pagination page, current page, ellipsis and disabled colours, sizes, shape
│   │   ├── popover.json       # Popover surface, edge, shadow, title and footer divider
│   │   ├── radio-group.json   # RadioGroup circle, dot, label, hint and error colours and sizes
│   │   ├── search-field.json  # SearchField label and hint colours, spacing
│   │   ├── select.json        # Select + SelectField trigger, list, option, and group-label styling
│   │   ├── sheet.json         # Sheet surface, edge, shadow, header text, footer divider, spacing and motion
│   │   ├── skip-link.json     # SkipLink fill, text, shadow, layer, padding, offset from the window edge, motion
│   │   ├── skeleton.json      # Skeleton pulse colours, shape radii and ratios, motion, and text sizes
│   │   ├── switch.json        # Switch track edge and fill, knob, label, hint and error colours and sizes
│   │   ├── tabs.json          # Tabs list, trigger and selected-bar colours, sizes, motion
│   │   ├── textarea.json      # Textarea + TextareaField colours, states, halo, and sizes
│   │   ├── toast.json         # Toast card surface, text and edge per variant, sizes, spacing and motion
│   │   └── tooltip.json       # Tooltip bubble surface, text, shadow, shape, max width, padding and motion
│   ├── sd.config.mjs              # Style Dictionary build config (+ typography shorthand preprocessor)
│   ├── tokens.breakpoints.test.ts # Every width in a media query is a breakpoint token value
│   ├── tokens.contrast.test.ts    # WCAG contrast checks for every colour pair and state
│   ├── tokens.layers.test.ts      # Each semantic layer sits above the one before it
│   ├── tokens.tiers.test.ts       # Each tier references only the tier below it
│   ├── tokens.usage.test.ts       # Every --ds-* name used in .ts/.tsx/.mdx exists
│   ├── tokens.css                 # AUTO-GENERATED — do not edit manually
│   └── tokens.docs.json           # AUTO-GENERATED — token list for the Foundation pages
├── docs/            # Storybook-only helpers (not public API)
│   ├── index.tsx
│   ├── CopyTokenButton.tsx        # Copy-to-clipboard button with icon and status announcement
│   ├── CopyTokenButton.test.tsx
│   ├── figmaDesign.ts             # figmaDesign('6:2543'): a story's link to its node in the Figma file (Design panel)
│   ├── figmaDesign.test.ts
│   ├── formText.ts                # Reads a text field's value from FormData (patterns that validate)
│   ├── formText.test.ts
│   ├── FoundationPage.tsx         # Page shell, token group card, token row, inline code, StorybookLink
│   ├── LabelledField.tsx          # Visible label above a bare Input, Select or Textarea in their stories
│   ├── LabelledField.test.tsx
│   ├── LinkCard.tsx               # LinkCard + LinkCardGrid: whole-card links to other Storybook pages
│   ├── LinkCard.module.css
│   ├── LinkCard.test.tsx
│   ├── iconSizeStyle.ts           # Sizes an Icon box to any CSS length (a size token or a percentage)
│   ├── priceStyle.ts              # The price type style shared by the product patterns
│   ├── sampleImages.ts            # Inline SVG pictures for stories and patterns (SHELF_IMAGE)
│   ├── sampleProducts.tsx         # Sample catalogue + SampleProductGrid for the search patterns
│   ├── sampleProducts.test.tsx
│   ├── sampleSite.tsx             # SampleSiteHeader + SampleFooter for the page patterns
│   ├── sampleSite.test.tsx
│   ├── tokens.ts                  # Reads tokens.docs.json: getTokens, groupTokens, labels
│   └── tokens.test.ts
├── introduction/    # Storybook landing page: token architecture, linked foundation and component cards
│   └── Introduction.stories.tsx
├── changelog/       # Storybook page that renders CHANGELOG.md, so a release needs no code change
│   └── Changelog.mdx
├── contributing/    # Storybook page: new-component checklist and accessibility, linking to AGENTS.md
│   └── Contributing.mdx
├── foundations/     # One Storybook page per tier-2 token file, plus the generated Token Reference
│   ├── aspect-ratio/AspectRatio.stories.tsx
│   ├── border-width/BorderWidth.stories.tsx
│   ├── colour/Colours.stories.tsx
│   ├── focus/Focus.stories.tsx
│   ├── layer/Layer.stories.tsx
│   ├── motion/Motion.stories.tsx
│   ├── radii/Radii.stories.tsx
│   ├── shadow/Shadow.stories.tsx
│   ├── size/Size.stories.tsx
│   ├── spacing/Spacing.stories.tsx
│   ├── token-reference/TokenReference.mdx  # GENERATED by tokens:build: every semantic token, value and comment
│   └── typography/Typography.stories.tsx
├── patterns/        # Recipes: stories plus an attached MDX Docs page each; groups Page Sections, Tasks, Pages, Guides (folders flat)
│   ├── Overview.stories.tsx       # Sidebar: Patterns/Overview (what a pattern is, the rules, every pattern)
│   ├── ChoosingFeedback/ChoosingFeedback.{mdx,stories.tsx}
│   ├── DeleteConfirmation/DeleteConfirmation.{mdx,stories.tsx}
│   ├── DialogForm/DialogForm.{mdx,stories.tsx}
│   ├── FilterBar/FilterBar.{mdx,stories.tsx}
│   ├── FitCheck/FitCheck.{mdx,stories.tsx}
│   ├── Footer/Footer.{mdx,stories.tsx}
│   ├── FormValidation/FormValidation.{mdx,stories.tsx}
│   ├── IconToolbar/IconToolbar.{mdx,stories.tsx}
│   ├── MainNavigation/MainNavigation.{mdx,stories.tsx}
│   ├── PageErrors/PageErrors.{mdx,stories.tsx}
│   ├── PageLayout/PageLayout.{mdx,stories.tsx}
│   ├── PaginatedResults/PaginatedResults.{mdx,stories.tsx}
│   ├── Preferences/Preferences.{mdx,stories.tsx}
│   ├── ProductCard/ProductCard.{mdx,stories.tsx}
│   ├── ProductDetails/ProductDetails.{mdx,stories.tsx}
│   ├── ProductPageHeader/ProductPageHeader.{mdx,stories.tsx}
│   ├── ProductSearch/ProductSearch.{mdx,stories.tsx}
│   ├── RemoveWithUndo/RemoveWithUndo.{mdx,stories.tsx}
│   ├── ResultsStates/ResultsStates.{mdx,stories.tsx}
│   ├── SearchResultsPage/SearchResultsPage.{mdx,stories.tsx}
│   ├── SiteHeader/SiteHeader.{mdx,stories.tsx}
│   └── StoreOffers/StoreOffers.{mdx,stories.tsx}
├── ui/              # Components only (colocated with stories)
│   ├── Alert/       # Sidebar: Components/Feedback/Alert (live region: role="status", "alert" or none, set by live)
│   │   └── … (same files as Button)
│   ├── AlertDialog/ # Sidebar: Components/Overlays/AlertDialog (Radix AlertDialog: AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogBody, AlertDialogFooter, AlertDialogCancel, AlertDialogAction)
│   │   └── … (same files as Button)
│   ├── Badge/       # Sidebar: Components/Display/Badge
│   │   └── … (same files as Button)
│   ├── Breadcrumb/  # Sidebar: Components/Navigation/Breadcrumb (Breadcrumb, BreadcrumbItem, BreadcrumbLink)
│   │   └── … (same files as Button)
│   ├── Button/      # Sidebar: Components/Actions/Button
│   │   ├── index.tsx
│   │   ├── Button.types.ts
│   │   ├── Button.tsx
│   │   ├── Button.module.css
│   │   ├── Button.test.tsx
│   │   └── Button.stories.tsx
│   ├── Card/        # Sidebar: Components/Display/Card (Card + CardMedia, asChild via Radix Slot)
│   │   └── … (same files as Button)
│   ├── Checkbox/    # Sidebar: Components/Forms/Checkbox (Radix Checkbox)
│   │   └── … (same files as Button)
│   ├── Chip/        # Sidebar: Components/Actions/Chip (toggle button, aria-pressed)
│   │   └── … (same files as Button)
│   ├── Combobox/    # Sidebar: Components/Forms/Combobox (editable combobox with list autocomplete, written by hand)
│   │   └── … (same files as Button)
│   ├── Dialog/      # Sidebar: Components/Overlays/Dialog (Radix Dialog: Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogBody, DialogFooter, DialogClose)
│   │   └── … (same files as Button)
│   ├── EmptyState/  # Sidebar: Components/Display/EmptyState (icon, heading, description, actions)
│   │   └── … (same files as Button)
│   ├── Icon/        # Sidebar: Components/Display/Icon (the box every icon is drawn in: hidden unless labelled)
│   │   └── … (same files as Button, plus icons.tsx: the DS_ICONS set, the only lucide-react import)
│   ├── Input/       # Sidebar: Components/Forms/Input
│   │   └── … (same files as Button)
│   ├── Link/        # Sidebar: Components/Navigation/Link (inline or standalone, asChild via Radix Slot)
│   │   └── … (same files as Button)
│   ├── List/        # Sidebar: Components/Display/List (List + ListItem: icon or leading, title, description, trailing)
│   │   └── … (same files as Button)
│   ├── PageHero/    # Sidebar: Components/Display/PageHero (the page's h1, a line under it, optional icon and children)
│   │   └── … (same files as Button)
│   ├── Pagination/  # Sidebar: Components/Navigation/Pagination (Pagination, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, getPaginationRange)
│   │   └── … (same files as Button, plus getPaginationRange.ts)
│   ├── Popover/     # Sidebar: Components/Overlays/Popover (Radix Popover: PopoverTrigger, PopoverContent, PopoverTitle, PopoverFooter, PopoverClose)
│   │   └── … (same files as Button)
│   ├── RadioGroup/  # Sidebar: Components/Forms/RadioGroup (Radix RadioGroup: RadioGroup, RadioGroupItem)
│   │   └── … (same files as Button)
│   ├── SearchField/ # Sidebar: Components/Forms/SearchField (form role="search", Clear and Search buttons)
│   │   └── … (same files as Button)
│   ├── Select/      # Sidebar: Components/Forms/Select (Radix Select: Select, SelectItem, SelectGroup)
│   │   └── … (same files as Button)
│   ├── SelectField/ # Sidebar: Components/Forms/SelectField
│   │   └── … (same files as Button)
│   ├── Sheet/       # Sidebar: Components/Overlays/Sheet (Radix Dialog: Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose)
│   │   └── … (same files as Button)
│   ├── Skeleton/    # Sidebar: Components/Display/Skeleton (loading placeholder, aria-hidden)
│   │   └── … (same files as Button)
│   ├── SkipLink/    # Sidebar: Components/Navigation/SkipLink (first link of the page, shown on focus)
│   │   └── … (same files as Button)
│   ├── Switch/      # Sidebar: Components/Forms/Switch (Radix Switch)
│   │   └── … (same files as Button)
│   ├── Tabs/        # Sidebar: Components/Navigation/Tabs (Radix Tabs: Tabs, TabsList, TabsTrigger, TabsContent)
│   │   └── … (same files as Button)
│   ├── TextField/   # Sidebar: Components/Forms/TextField
│   │   └── … (same files as Button)
│   ├── Textarea/    # Sidebar: Components/Forms/Textarea (native <textarea>, no client hooks)
│   │   └── … (same files as Button)
│   ├── TextareaField/ # Sidebar: Components/Forms/TextareaField
│   │   └── … (same files as Button)
│   ├── Toast/       # Sidebar: Components/Feedback/Toast (Radix Toast: ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription, ToastAction, ToastClose)
│   │   └── … (same files as Button)
│   ├── Tooltip/     # Sidebar: Components/Overlays/Tooltip (Radix Tooltip: TooltipProvider, Tooltip, TooltipTrigger, TooltipContent)
│   │   └── … (same files as Button)
│   ├── VisuallyHidden/ # Sidebar: Components/Utilities/VisuallyHidden (docs only: the Radix component, not wrapped)
│   │   ├── VisuallyHidden.docs.tsx    # Radix's component under a local name, for the page's JSDoc
│   │   └── VisuallyHidden.stories.tsx
│   └── Typography/  # Sidebar: Components/Typography/{Heading,Text,Label,Caption}
│       ├── index.tsx
│       ├── Typography.types.ts
│       ├── Typography.tsx
│       ├── Typography.module.css
│       ├── Typography.test.tsx
│       ├── Heading.stories.tsx
│       ├── Text.stories.tsx
│       ├── Label.stories.tsx
│       └── Caption.stories.tsx
└── utils/           # Plain helpers shared by components (no state, no styles)
    ├── index.ts
    ├── joinIds.ts   # Joins ids for aria-describedby / aria-labelledby
    ├── joinIds.test.ts
    ├── utilityVariants.ts   # The four utility variants, their icons and labels (Alert, Toast, field errors, Button and Badge variants)
    └── utilityVariants.test.ts
```

- Components are built using CSS Modules with native CSS custom properties (generated by Style Dictionary) and Radix UI primitives (`@radix-ui/react-slot`, `@radix-ui/react-label`, `@radix-ui/react-checkbox`, `@radix-ui/react-radio-group`, `@radix-ui/react-select`, `@radix-ui/react-switch`, `@radix-ui/react-dialog`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-popover`, `@radix-ui/react-tabs`, `@radix-ui/react-toast`, `@radix-ui/react-tooltip`, `@radix-ui/react-visually-hidden`, and the `@radix-ui/react-use-controllable-state` and `@radix-ui/react-compose-refs` utilities). Interactive form controls with a custom look (`Checkbox`, `RadioGroup`, `Select`, `Switch`) use Radix, which keeps a hidden native input for form submission; text fields stay native `<input>` and `<textarea>`.
- **Server rendering:** anything without client-only React renders on the server — no `'use client'`, no JavaScript to show it: `Alert`, `Icon`, `List`, `SkipLink`, `Textarea`, `TextareaField`, `Breadcrumb`, `Pagination`, `Link`, `Card`, `EmptyState`, `PageHero`, `Skeleton`, `Typography`. `useId` works on the server, and a server component may render a client one (such as Radix `VisuallyHidden`) without becoming one. `Input` and `TextField` are client components because of a ref and a click handler, `Button` and `Chip` because of theirs, `SearchField` because of its state, and every Radix control (`Checkbox`, `RadioGroup`, `Select`, `SelectField`, `Switch`, `Dialog`, `AlertDialog`, `Popover`, `Sheet`, `Tabs`, `Tooltip`, `Toast`) because of its hooks, and `Combobox` because of its state.
- Accessibility rules (such as `aria-label` on icon-only `Button`, `htmlFor` on `Label as="label"`, and a required `error` message when `TextField`, `TextareaField`, `SelectField`, `Checkbox` or `Switch` is `invalid`) are enforced at compile time via TypeScript discriminated unions.
- Design tokens are managed using Style Dictionary.
- **Entry point:** the app imports from `@/components/design-system` (`index.ts`); ESLint rejects deeper imports outside the folder, except `tokens/tokens.css`. Components take `ref` as a prop (React 19), not through `forwardRef`, which ESLint rejects inside the design system. Stories and patterns import every other component from the entry point too, as the app does, so the examples Storybook prints are the ones to copy.

The conventions every component follows are in the repo's `AGENTS.md`; the plan, the status of each step and what is left are in `src/PLANNING.md`.

---

## Operations

### Storybook

Storybook is used to develop, test, and document Design System components in isolation.

**How to run:**

```bash
npm run storybook
```

**Where it serves:** `http://localhost:6006`

**When to run:** During component development. Open Storybook whenever you are building, reviewing, or testing a Design System component. It hot-reloads on file changes.

**Building for production:**

```bash
npm run build-storybook
```

This generates a static Storybook site in `storybook-static/` (already in `.gitignore`).

**Publishing (GitHub Pages):** `.github/workflows/storybook-pages.yml` publishes the static Storybook, and only the Storybook, to GitHub Pages after the CI workflow passes on `main` (it builds the exact commit CI tested). A static build has no dev server, so `.storybook/main.ts` leaves out the panels that would do nothing there (Vitest test runner, MCP server, onboarding checklist), the app's `public/` folder and `project.json`. It is live at https://mariana-martins.github.io/FitMySpace/ (the path follows the repository name and is case-sensitive). Links between pages are relative, so they work under that sub-path.

**Running Storybook interaction and accessibility tests:**

```bash
npm run test:storybook
```

Runs all story `play` functions and automated WCAG accessibility checks (`@storybook/addon-a11y` configured with `test: 'error'`) in a headless Chromium browser via Vitest and Playwright.

> ℹ️ **Interactive states:** `storybook-addon-pseudo-states` only applies hover, active and focus styles in the Storybook UI, not in the test runner, so axe checks every story in its default state only. Colour contrast in every state is covered by `tokens/tokens.contrast.test.ts` (run with `npm test`).

---

### Style Dictionary (Token Pipeline)

Style Dictionary processes the JSON token files in `tokens/` and generates three files: `tokens.css` — a single CSS file with all design tokens as CSS custom properties — and `tokens.docs.json`, one entry per token (CSS variable, JSON path, resolved value and `comment`; the tier-1 alias is left out so the pages never point consumers at tier 1) that the Storybook Foundation pages read; and `foundations/token-reference/TokenReference.mdx`, which spells out every semantic token with its value and comment in plain MDX: the Token Reference page, and the place the Storybook MCP (which prints an MDX page's source) gives agents the token names.

**How to run:**

```bash
npm run tokens:build
```

**Where the output goes:** `src/components/design-system/tokens/tokens.css`, `tokens.docs.json` and `foundations/token-reference/TokenReference.mdx`

**When to run:** After editing **any** `.json` file inside the `tokens/` directory. `npm run tokens:check` rebuilds in memory and fails if any of the three committed outputs differs; the pre-commit hook and CI both run it. The generated `tokens.css` is committed to the repository so that downstream consumers (Storybook, CSS Modules, components) can use the tokens without needing to run the build step first.

> ⚠️ **Important:** Never edit `tokens.css`, `tokens.docs.json` or `TokenReference.mdx` manually — it will be overwritten on the next build. Always edit the source `.json` files instead.

**Tier rule:** tier-2 tokens reference tier-1 literals; tier-3 tokens reference tier-2 (or other tier-3) tokens, never tier-1 directly. `tokens/tokens.tiers.test.ts` fails the build if a reference skips a tier. If a component needs a value with no semantic role yet, add the role to tier 2 first.

**The 4px rule:** every size, spacing step, shadow offset and blur, and motion duration (80ms steps) is a multiple of 4. Only stroke widths are exempt: hairlines are 1px and 2px.

**Typography shorthand:** `sd.config.mjs` generates a `shorthand` token for every text style, e.g. `--ds-semantic-typography-heading-lg-shorthand` = `600 1.875rem/1.25 'DM Sans', sans-serif`, built from references to the style's own tokens so it can never drift. Outside a component, style text with `font: var(--…-shorthand)` and, for display and label styles, `letter-spacing: var(--…-letter-spacing)` (the CSS `font` property cannot carry letter spacing). Never rebuild a style from its separate font tokens.

**Control sizes:** Button and Input share the `semantic.size.control.*` heights (`xs` 32, `sm` 40, `md` 48, `lg` 56px, all multiples of 4), so a button lines up with the field next to it. `Textarea` takes the same heights as its `min-height`, so even a one-row field matches the button beside it. Checkboxes and radios use `semantic.size.selection-control.*`, and switches their own `semantic.size.switch.{height,width,thumb}.*` (the track is always 8px taller than its knob, so the knob sits 4px inside the edge).

**About `subtle`:** in colour tokens, `subtle` means neutral (low-chroma), not faint. `background.subtle` is a dark charcoal fill (the secondary Button) and `border.subtle` is darker than `border.default`. For a faint divider use `border.disabled`.

**Contrast checks:** `tokens/tokens.contrast.test.ts` resolves every token to its hex value and checks text (4.5:1) and UI/focus (3:1) contrast for each component variant and state. When you add a component or a colour token, add its text/background and border/focus pairs there, then run:

```bash
npm test -- tokens.contrast
```

---

### Linting CSS (Stylelint)

```bash
npm run lint:css
```

`stylelint.config.mjs` extends `stylelint-config-recommended` (rules that catch errors, no formatting: Prettier owns that) and adds the design-system rules:

- `selector-class-pattern`: CSS Module class names are kebab-case, read with `styles['error-icon']`;
- `csstools/value-no-unknown-custom-properties`: every `var(--ds-*)` exists in `tokens.css`;
- `declaration-property-value-disallowed-list`: no tier-1 token (`--ds-*` that is not `--ds-semantic-*` or `--ds-component-*`) in any CSS, the app's included.

It covers the app's CSS Modules and `globals.css` too, with the same token rules; only `tokens.css` (generated) is ignored. Lint-staged runs `stylelint --fix` on staged CSS, and CI runs `npm run lint:css`.

---

### Visual regression (Playwright)

```bash
npm run test:visual        # build Storybook, compare every covered story with the baseline
npm run visual:baseline    # after a failed CI run: download the new Linux baseline to review
```

`e2e/visual/stories.spec.ts` screenshots every visible story of the components listed in `e2e/visual/covered-components.ts`, read from the built `storybook-static/index.json`, so a new story is covered without editing the spec. Overlays (Dialog, Sheet, Popover, AlertDialog, Toast, Combobox) are opened first, and the clock is paused so a toast never closes mid-shot. The per-pixel colour `threshold` is 0.01: Playwright's default of 0.2 let Sage 700 move from `#335f3f` to `#2f6b3f` without a failure.

Baselines are made only on Linux, by CI (ADR 0007). When the visual job fails it uploads two artifacts: `visual-diffs` (expected, actual and diff images) and `visual-baseline` (the folder with the changed screenshots rewritten). If the change was meant, `npm run visual:baseline` waits for the CI run of the pushed commit, downloads `visual-baseline` into `e2e/visual/baselines/chromium/` and lists what changed; review the PNGs and commit them in the same pull request. A local run on macOS reports font-rendering differences: use it to look, not to judge.

---

### Manifest and llms.txt (for agents)

```bash
npm run manifest:build   # after changing a JSDoc, a prop, a story title or a pattern's MDX
npm run manifest:check   # CI and the pre-commit hook: fails when the files are stale
```

`scripts/generate-ds-manifest.mjs` reads the stories, the types files and the patterns' MDX pages and writes `manifest.json` (here) and `llms.txt` (the repo root, published at the Storybook site root). Each component carries its summary, `@import`, props, accessibility lines and the parts of a compound component; `llms.txt` lists every component (with its parts), pattern and foundation page with a link. An agent with the Storybook MCP reads the same JSDoc through `docs-show`; without a dev server, `npx storybook tools docs show --id <id>` prints it.

---

### Figma

The Figma file (`2vgKu1CEc6b79vwFHLYcFM`) follows the code, not the other way round (ADR 0001). `npm run figma:drift` lists, with no Figma call, the token declarations that changed since the variables were last synced (`LAST_SYNCED` in `scripts/figma-token-drift.sh`); move `LAST_SYNCED` in the pull request that syncs them. The pull request template asks whether each change reached Figma.

---

### Adoption

`npm run adoption` counts the design-system components the app's production code imports (and any legacy component left). CI writes it to each job summary, and `npm run release` adds a dated row to `docs/adoption.md`, so the history grows with every version.

---

### Foundation docs helpers

Each tier-2 token file has a Foundation page in `foundations/` (Colour, Typography, Spacing, Size, Aspect Ratio, Radii, Border Width, Layer, Shadow, Focus, Motion), followed by the generated Token Reference. The pages never keep their own token lists: they read `tokens.docs.json` through `docs/tokens.ts` (`getTokens('semantic', 'spacing')`, `groupTokens(tokens, 2)`, `formatTokenLabel`) and render it with `docs/FoundationPage` (`FoundationPage`, `TokenGroup`, `TokenRow`, `InlineCode`). To link from a story to another Storybook page use `StorybookLink` (a story renders in an iframe, so a plain link would open inside it); in a story's JSDoc or a `docs.description` Markdown string a plain `[text](?path=/docs/...)` link already works. A new token shows up on its page after `npm run tokens:build`; only the prose (group descriptions) is written by hand.

The Introduction page uses `docs/LinkCard` inside a `LinkCardGrid` (a list) to link to each foundation and component page. The title's link stretches over the whole card with `::after`, so the link's name stays the title; the preview is `aria-hidden` and `inert`, so real components can be rendered in it without taking focus.

They use `docs/CopyTokenButton` to copy a token's `var(--…)` reference. It shows a copy icon, switches to a check (copied) or alert (failed) icon, and announces the result to screen readers through a `role="status"` live region. In narrow layouts (the Colour swatch cards) use `iconOnly`: render the token name as wrapping text next to a square icon button whose accessible name is "Copy var(--…)". These helpers exist only for Storybook and are not part of the public design-system API.

---

### Versioning and Commits

This Design System enforces the **Conventional Commits** standard to automatically generate version bumps and changelog updates.

- **Commit Validation:** All commits are linted using Husky and Commitlint. You must follow the Conventional Commits format (e.g., `feat(button): add new variant`, `fix(typography): correct font-size`).
- **Release Process:** Do not manually bump versions or edit `CHANGELOG.md`. Instead, run:
  ```bash
  npm run release
  ```
  This command will automatically determine the next semantic version, generate the changelog, and create the Git tag.
- **Changelog page:** `changelog/Changelog.mdx` renders `CHANGELOG.md` through a `?raw` import and the addon-docs `Markdown` block, so a new release reaches the published Storybook without a code change. The page is MDX because the addon-docs blocks only render inside a docs page: in a story canvas their styled components have no theme and throw. The page writes its own `# Changelog` heading and drops the file's identical line, then demotes each release heading from `#` to `##`, so `### Features` never skips a level. Its `slugify` prefixes each section anchor with the release (`#v0-3-0-features`): every release has a "Features" heading, and duplicate ids would send every copied link to the first one. The Introduction hero shows the version from `package.json` and links here with `StorybookLink`.
