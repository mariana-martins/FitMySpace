# Migrating the app onto the design system

How the app's legacy components (`src/components/atoms`, `molecules`, `organisms`, `templates`;
the atoms and the molecules are all done) are replaced by the design system (`src/components/design-system`). The decisions behind it are in
[ADR 0006](adr/0006-migration-order.md) (one component across the whole app at a time) and
[ADR 0008](adr/0008-e2e-before-migration.md) (the journeys run on every migration PR).

## When it starts

When the pre-migration work (phase 5) is on `main`. There is no date: this is a personal project,
and the order below matters more than the calendar.

## What "finished" means for the component set

The set is finished when every step below has a design-system component or pattern to move onto.
That is true today: 33 components and 22 patterns. `Table` is not part of it. Store Offers is laid
out with `List` until a page needs columns, and `Table` waits for that page.

## Before the first PR

These are already in place:

- The app loads `tokens.css` before `globals.css` (`src/app/layout.tsx`).
- DM Sans comes from `next/font` (`src/app/fonts.ts`), in the app and in Storybook. The
  `font.family.sans` token reads the `--font-dm-sans` variable it defines, and Tailwind's
  `font-sans` reads the token, so legacy and design-system text share one font.
- `/design-system` rendered design-system components inside the app, and
  `e2e/app/design-system.spec.ts` checked their brand colour, text colour and font. The page was
  linked from nowhere and marked `noindex`, kept on purpose (decision 2026-12-08) until the
  `about/page.tsx` step, because those journeys — including `fonts.check`, "loaded, not only
  named" — are what catch a broken `tokens.css` or font. That step has landed and deleted the
  page; the guard lives on: the spec now checks the About page, which renders design-system
  components on a real route (the about/page.tsx entry below).
- `npm run adoption` counts what the app imports from each side, in CI on every PR (in the job
  summary of "Format, lint, types, tokens and unit tests"). Today: 18 of 32 design-system
  components, and no legacy component left. Until 2026-12-09 it counted `organisms/` as a legacy
  tier, so the smart organisms [ADR 0010](adr/0010-smart-organisms-stay.md) keeps showed as "8 of
  8 legacy" (the entries below quote that count); it now counts only `atoms/`, `molecules/` and
  `templates/`, which are gone.

## Step 0: the page's text colour

Design-system text (`Heading`, `Text`, `Label`, `Caption`, and the components built on them)
inherits its colour, like the canvas in Storybook does. The legacy `body` in `globals.css` is
indigo (`--color-brand-secondary`). A design-system heading dropped into a legacy page would turn
indigo.

The first PR sets the `body` colour to `var(--ds-semantic-colour-text-default-base)`, on its own.
Every legacy element that inherits the indigo turns charcoal at the same time. Look through the
pages in that PR, and give an element its own legacy class if it has to stay indigo until its
component migrates.

Done. A comparison of every visible text's computed colour, with the old rule and the new, on
every page at desktop and phone widths, with the store list and the phone menu open, found one
element that changed: the store filter's trigger, which carried `text-brand-secondary` until
FilterBar migrated. The other changes were `sr-only` headings. `e2e/app/design-system.spec.ts`
checks the body colour.

## The order

One legacy component per PR, replaced everywhere it is used, then deleted in the same PR (ADR 0006).
The adoption report's "nothing imports" line is the check that it can go.

1. **Drop-in:** SkipLink, Pagination, Breadcrumbs, EmptyState, Skeleton (with SkeletonCard and
   ProductGridSkeleton) and Badge. All done.
2. **Forms and actions:** Button, Input, Select, SearchInput with SearchBar, CustomLink. All done.
3. **Organisms the patterns mirror:** RoomFilter with FilterBar (done), ProductCard (done),
   ProductGrid with SearchResults (done), Navbar (done), Footer (done), ProductDetail (done) and
   PageLayout (done). The order is complete: what is left is page markup, which no legacy
   component owns (see "When it is done").

Done: SkipLink. It no longer has the legacy arrow icon and its bounce, and it slides in at the top
start of the window above the sticky header.

Done: Pagination. The page buttons became real links — every page has a URL, so it can be opened
in a new tab, reloaded and shared — and the row takes the design system's look: still centred under
the results, the ends greyed as disabled links instead of disabled buttons, and a new summary line
above the products ("Showing 13–24 of 47 products") takes the focus after a page change. To keep
the row on one line on a 360px phone, the app shows only the current page between the ellipses
(`siblingCount: 0`), and below 640px Previous and Next show only their chevron.

Done: Breadcrumbs, on the product, About and Recent Arrivals pages. The current page is now a link
to itself with `aria-current="page"`, as the design system asks, instead of plain text, so the trail
has one link per step. The house icon comes from `home`, and the trail wraps instead of truncating
a long product name.

Done: EmptyState, in the product grid (a search with no matches, and the empty recent arrivals) and
on the results' out-of-range page. `title` and `description` stay; the heading takes
`headingLevel={3}` to sit under the page's results heading, and the icon is a name from the registry
— `search-x` (the default) for a search and a missing page, `clock` for the empty recent arrivals.
The "Go to page N" button is a child of the EmptyState now. The component is no longer a live
region: the results summary above the grid takes `role="status"`, as in the Results States pattern,
and says "No products" when the grid is empty. It is announced since the status line moved above
the keyed boundary (below). The journeys find the empty-state heading by role and name, not inside
a `role="status"`.

Done: Skeleton, in the product grid's loading state — the search page's Suspense fallback and
`recent/loading.tsx`. `SkeletonCard` and `ProductGridSkeleton` are gone: the loading card is a
`Card` with `Skeleton`s, as in the Results States pattern, laid out like the product card: a
`rectangle` for the image (4:3 on a phone, square from 640px), then the name, the store, two lines
of description, and the price beside the room. `ProductGrid` takes a `loading` prop, so both pages
render one and the same grid, and `loadingCount` for how many cards: 12 on the search page, a page
of results, and 8 on Recent Arrivals (`RECENT_PRODUCTS_COUNT`), where there used to be 8 on both.
The status region keeps announcing "Loading products…", and the placeholders stay hidden from
assistive technology, as before.

Done: Badge, in the product card (the store and the room) and on the product page (the room). The
old `variant` named the shape, so `square` became `shape="rounded"` and `rounded` became the
default `shape="pill"`; the new `variant` is the colour role — `primary` for the room, `secondary`
for the store, both in the default `soft` appearance — and the sizes follow the patterns, `sm` in
the card and `md` on the product page. The nine per-room colours of `ROOM_COLORS` go away with the
badge: one colour per role, not per room. The constant itself stayed until `RoomFilter` migrated,
since it tinted its buttons by room; it went with RoomFilter.
The migration found two faults in the component, fixed in it rather than worked around in the app:
in the product page's flex column the badge stretched to the column's width, and a store name too
long for a narrow card spilled out of its badge. A badge now keeps the width of its text and wraps
text that does not fit.

Done, ahead of ProductGrid and SearchResults: the results status line. It moved out of
`SearchResults` into `SearchResultsRegion`, above the keyed boundary in `src/app/page.tsx`, so it
stays mounted across searches and every change to its text is read. The region is the results
`<section>`. While loading, `aria-busy` marks the results under the status line, not the whole
section as the Results States pattern shows it: inside a busy subtree a screen reader may hold back
the status line, and with it "Loading products…". `SearchResults` reports its summary with
`useResultsStatus`; while nothing reports, the line says "Loading products…", so the search page's
fallback grid takes `announceLoading={false}` and has no status of its own. A failed search and the
out-of-range page leave the line empty: the alert and the empty-state heading carry the news. After
a page link, the focus still moves to the line. No legacy component goes in this step, so
`npm run adoption` does not move.

Known gap: until the page hydrates, the status line says "Loading products…" above products that
are already on screen, and the results are marked `aria-busy`. The line sits outside the Suspense
boundary, so the server renders it before the data, and `SearchResults` reports its summary from an
effect, which only runs in the browser. Without JavaScript the line stays that way. Before this step
the server HTML carried the summary ("Showing 1–12 of 20 products"), because the line was inside
`SearchResults`.

The fix is the one the Results States pattern describes: when the filters change, keep the old
products until the new ones arrive. It landed after the order was complete, and `SearchResultsRegion`
is gone with it.

Done: the results' known gap is closed.

- **The `key` on the error boundary became `resetKeys`** (the search key): a new search resets a
  failure the way the remount did, without dropping the results that are on screen.
- **The status line went back inside `SearchResults`**, rendered with the data it describes, so the
  server HTML carries the summary again and the line stays mounted across searches: every change to
  it is read, and it never says "Loading products…" above products that are already on screen. The
  focus flags ("Go to page N", "Try again", the way out of the empty state) moved to `statusFocus.ts`
  beside it, and the alert the fallback writes to is carried by the boundary itself, above the
  results the fallback replaces.
- **The shared "search pending" state** is `SearchPendingProvider` (`src/hooks/`): SearchBar,
  FilterBar, the page links and "Go to page N" run their navigation inside one `useTransition`, and
  while it runs the results are `aria-busy` and the status line says "Updating results…". The old
  results are not dimmed: there is no opacity token, and faded text that can still be clicked would
  fall under the 4.5:1 contrast minimum. `useSuspenseQuery` takes no `placeholderData` — its type leaves it out on
  purpose — and does not need it: React holds the old results on screen until the transition's new
  ones arrive, so with the 1 second of latency of `npm run dev` the wait is the old page, marked,
  instead of a flash of loading cards or a second of nothing.
- **The page links take the click themselves** (a modified click still opens a new tab natively):
  the navigation runs in the shared transition like the others, and the focus still moves to the
  status line once the new summary is on it.
- **The first load's fallback** is `SearchResultsLoading`: the same status line, saying "Loading
  products…", above the placeholder grid. The server does not wait for the products, so this is the
  first HTML; without the line the grid would move down when the summary arrives. `ProductGrid`
  marks the quiet placeholder grid `aria-busy`, but not one that announces itself: inside a busy
  subtree a screen reader may hold its status back.

- **The links to the search page** in the header and the footer (the brand, "All products", the
  rooms) are `SearchLink`s: Next.js's `onNavigate` hands their navigation to the same transition, so
  followed from a search they mark the old results busy too. The provider sits in
  `src/app/providers.tsx`, above the header and the footer.

`npm run adoption` does not move: no design-system component joins or leaves. The journeys find the
status line by role and name as before, and the filter journey holds the navigation and checks the
old products stay on screen, busy, under "Updating results…", until the new ones arrive.

Done: Button, the first of the forms. The not-found and error pages, the search form's submit, the
results' "Try again" (the error boundary and the out-of-range page) and the product page's actions
take it. `variant="default"` becomes the default (`primary`, `fill`); the product page's outline
becomes `appearance="outline"` with `variant="secondary"`, the second action as the Product Details
pattern shows it. The design system's sizes sit one step above the legacy ones at the same name, so
the legacy `lg` (48px) becomes `md`: the product page's actions, as in the pattern, and the search
submit, the height of the search input beside it. The "Buy at the store" button keeps its icon, now
by name (`icon="arrow-up-right"`, `iconPosition="end"`) with the pattern's `VisuallyHidden` "(opens
in a new tab)" in place of the raw Lucide element, and the app's `gap-2` goes with it: the size's own
gap spaces the icon. The app's `h-auto min-h-12 text-center` and `rounded-full` go too: the Button's
CSS Module is unlayered, so it wins over Tailwind's utilities layer and those classes did nothing.
For the same reason the desktop submit hides on phones through a wrapper `div`, not `hidden` on the
Button. The design system's `type` default is `"button"`, so a button in a form no longer submits by
accident; the search form already passes `type="submit"`, and no other call site sits in a form. No
`link` or `ghost` variant was in use. The journeys find every button by role and name, and the names
did not change, so no selector moved.

Done: Input with SearchInput, ahead of Select. `atoms/Input` had one importer, `SearchInput`, which
`SearchField` replaces, so the two go in one PR: the Input stops being imported the moment
SearchInput does (ADR 0006). Moving the legacy Input inside SearchInput first would have meant
restyling a component deleted in the next PR, since its Tailwind classes lose to the design
system's unlayered CSS Modules. `SearchBar` stays, thinner: it holds the URL wiring (`useSearch`),
and the design system holds no state, so it goes with the organisms, once they have a home outside
the legacy folders. It renders `SearchField` as the Product Search pattern does, with three
differences from the pattern's recipe: the value is controlled and follows the URL when it changes
without the field (Back, the home link), instead of a `defaultValue` that would keep a stale query;
emptying the field by hand shows every product again, as the legacy one did, and Clear goes through
the same path, so it searches once; and the field's `name` is `query`, the app's parameter, so a
search sent before JavaScript loads still lands on results. The label is now always visible, not a
floating label that showed only on focus. Phones get the same "Search" text button as desktops, so
the round icon-only submit and the wrapper that hid the other one are gone. The query is trimmed
before it reaches the URL. The journeys keep their names ("Search products", "Search", "Clear
search"), so no selector moved.

Done: Select, in the store filter of `FilterBar`. The Radix parts (`SelectTrigger`,
`SelectContent`, …) became `Select` + `SelectItem`, and the visible label is a `Label` with
`htmlFor` in place of the `<span>` the trigger pointed at with `aria-labelledby`. The trigger
takes `size="sm"`, the height the Filter Bar pattern uses for its selects, and keeps its 180px
width, so it does not change size with each store name. That width exposed a fault in the
component: its `inline-size: 100%`, unlayered, beat the app's width class in Tailwind's utilities
layer, so the trigger filled the whole row. The `Select` now has no width of its own, like a native
`<select>`: a column that stretches its children still fills it (`SelectField`, the patterns), and
anywhere else it is as wide as its value or the width it is given (story "Width in a Layout").
"All Stores" is now the chosen value while no store is in the URL (`value={currentStore || 'all'}`),
not the placeholder: it shows in the text colour and is checked in the list. Choosing it still
clears the filter through `handleStoreFilter`. The journeys find the trigger by role and name
("Filter by store", the option names), and neither changed, so no selector moved.

Done: CustomLink, the last atom, in the desktop links of `Navbar`. Each is a standalone `Link`,
`size="lg"`, wrapping Next.js `<Link>` with `asChild`, as in the Main Navigation pattern, and
`isActive` became `aria-current="page"`: the underline slides in on hover and stays on the current
page, so the state does not rest on colour. In `Navbar`, Next.js `<Link>` is imported as
`NextLink`, the name the pattern's code uses. The brand link and the phone menu's links are plain
`NextLink`s with Tailwind classes, not a legacy component: they move with `Navbar` and the Site
Header pattern. `Navbar`'s tests now check `aria-current`, which only the CustomLink test did.
With `src/components/atoms` gone, `npm run adoption` skips a tier that has no folder. The journeys
find the links by role and name ("Recent Arrivals", "About Us"), so no selector moved.

Done: RoomFilter with FilterBar, the first of the organisms. The legacy `RoomFilter` — a row of
per-room coloured buttons — becomes one `Chip` per room (`size="sm"`, `selected`,
`onSelectedChange`), and the per-room colours of `ROOM_COLORS` go away with it: one colour per
chip, not per room. The `RoomFilter` molecule and its test are deleted, since nothing imports them
any more (ADR 0006). `ROOM_LABELS` stays — the product card and the product page read it.
`FilterBar` takes the Filter Bar pattern's anatomy: a visible `Label` naming a `role="group"` of
chips, and a `Label` with `htmlFor` and the store `Select` at the end of the row. As in the pattern,
the row is a grid whose two fields are subgrids, so both labels share one line and the 32px chips
sit centred on the 40px trigger; with `items-end` the labels were 8px apart. The chips column takes
the free width, so the store filter sits against the end edge, under the page's content edge. The
store trigger keeps its 180px width and `size="sm"`. On a phone the same controls go in a `Sheet`
(`side="end"`, `size="sm"`, `initialFocus="first"`) behind a "Filters" button (`outline`,
`size="sm"`, `sliders-horizontal`), because the row would push the products off the first screen.
The button counts the filters in use, as the pattern does ("Filters (2)"), so a phone shows that a
filter is on while the sheet is closed. The app applies filters at once — every change updates the
URL — so the sheet keeps no draft. It is modal, though, which hides the page's status line from
screen readers while it is open, and covers the results: its footer carries a status line of its own
("4 products", read from the query `SearchResults` fills, through `useCachedSearchState`, which
makes no request and adds no query to the cache) and a "Show products" button that closes it and
gives the focus back to the trigger. The map row's "the sort order" and "with `Checkbox`es" are not
adopted: the app has no sort order and a single-select store filter, so the sheet carries the same
chips and store `Select` as the desktop row. The journeys find the chips by role and name
("Kitchen") and the store trigger by role and name ("Filter by store", the option names), and
neither changed, so no selector moved; a phone journey now opens the sheet, applies a room and
closes it. The migration also gave the `Chip` more colour, in the component: at rest it sits on the
pale brand tint with dark brand text and a brand edge, so the row carries the brand before any
filter is on, and the selected chip takes the full brand fill with white text, the check mark and a
darker edge. Its hover and pressed tints are two new semantic roles, `background.brand.soft-hover`
and `soft-active`. Moving the selection from one chip to another is one motion, where before the
widths jumped in a single frame: in the old chip the check mark shrinks, turns and fades in 160ms;
halfway through, the new chip's mark grows back and its check mark is drawn in, short stroke first,
in 240ms, while both chips resize (the `Chip`'s new `motion` tokens). The label changes colour in
one step when the fill is half way, because fading text and fill together crossed the same middle
tone and the label all but vanished. With reduced motion it changes at once. Each room chip carries
a decorative icon from the registry, as in the Chip's Room Filter story (`cooking-pot`, `wheat`,
`bath`, `shirt`, `lamp-desk`, `sofa`, `bed`, `warehouse`, `washing-machine`; five of them new to
`DS_ICONS`), and the check mark takes its place while the chip is on. The chips and the store select
show a choice at once, through `useOptimistic` in a transition, as the Next.js guide on interactive
apps does: the URL changes only once the server has rendered the new results (about 85ms in
development, more over a real network), and until then they showed the old filter, so the animation
started late. Each change sends both filters, taken from the last choice rather than the URL,
through `useSearch`'s new `setFilters`, which replaces `handleRoomFilter` and `handleStoreFilter`: a
store picked before the room reached the URL used to drop the room. A journey holds the server's
answer to check both.

Done: ProductCard, the second of the organisms. The legacy card, a styled `<article>` whose Tailwind
`after:` pseudo-element stretched the title link, becomes the Product Card pattern's composition: a
`Card` rendered as `<li>`, its picture in `CardMedia`, the room and the store as two `Badge`s
(`primary`, and `secondary` `rounded`), and the name as a `Heading` whose `stretched` `Link` makes
the whole card the click area. Two gaps in the design system were closed on the way: `CardMedia`
takes a ratio per breakpoint (`{ initial: 'landscape', sm: 'square' }`), so a one-column grid on a
phone no longer shows a full-width square, and its ratios come from new aspect-ratio tokens in the
three tiers, with a Foundation page; and a standalone `Link` takes `animated={false}`, because the
sliding underline is one bar under the last line of a name that wraps; without the slide it is a
text decoration under every line. The description and the dimensions are the app's own lines, in a
subtle `Text`: the pattern shows the card's core, a catalogue needs the two, and the search journey
reads the term off the description. The price is a plain `<p>` in the card's CSS Module (the
`label-lg` shorthand, tabular figures), not a `Text`: `Text`'s margin reset is unlayered and beat
Tailwind's `mt-auto`, so the prices in a row did not line up at the foot. The card is a smart
component (it formats the price and the dimensions), so it stays in `organisms/`; its look now comes
from the design system, and the hover lift is the `Card`'s own, in place of the legacy shadow and
image zoom. `ProductGrid` renders a real `<ul>`, the cards its `<li>`s, in place of a `<div
role="list">` of wrapper `<div role="listitem">`s, so it matches the loading grid. The journeys find
the grid by role and name, the cards by `listitem` and the link by the product's name; none of those
moved, so no selector changed. `npm run adoption` does not move: the card stays in the legacy
folder, and `Card`, `Link` and the typography were already imported by the grid, the navbar and the
results summary. The pages, the header and the footer share wider side margins (24, 40, 80 and 96px
from the phone up), the Recent Arrivals breadcrumb lines up with the grid, and the room chips wrap
five over four with 12px between them; below 1024px the store select sits under them, where beside
them it left one chip alone on a third line. The loading card draws its picture in the same
`CardMedia`, so it takes the same ratio.

Done: ProductGrid with SearchResults, the third of the organisms. The grid, its loading and empty
states and the page links already came from the design system; what was still legacy was the failed
search — a `div role="alert"` drawn by hand in Tailwind, `text-gray-900` and all — and the empty
state, which offered no way out. The failure is the Results States pattern's `Alert` now
(`variant="error"`, `live="assertive"`, `headingLevel={3}`), and the button is not inside it:
`role="alert"` holds text and never a control, and a live region inserted already filled is often
not read. So `SearchResultsRegion` keeps the `Alert` mounted above the results, empty until
something is wrong, and `SearchResultsErrorBoundary` writes to it with `useResultsError` the way
`SearchResults` writes its summary with `useResultsStatus`; the fallback under the boundary is only
the "Try again" button. An alert with nothing to say is an empty box, so it takes no space either:
`SearchResults.module.css` gives each message its own margin instead of a `gap` on the column, which
would charge for the empty one in every state. The migration found the same two faults in the
Results States pattern itself — it inserted the `Alert` already filled, and held the button inside
it — and fixed them there, so the recipe teaches what `Alert` documents. The empty state offers the
patterns' one way out, a single navigation through `useSearch`'s new `clearSearchAndFilters`, named
for what is set: "Clear search and filters" with a search (the Search Results Page pattern's name),
"Clear filters" with only a room or a store (Results States'), where the text now speaks of the
filters and not of searching, and nothing when the whole catalogue is already showing and still
matches nothing. Every action that disappears with the state it sits in — that button, "Try again",
and the out-of-range page's "Go to page N", which had no focus step at all — moves the focus to the
status line, which says what took its place; the line is only focused when it has words. When the
request fails instead, the fallback takes the request back (`cancelStatusFocus`) and puts the focus
on its own "Try again": left waiting, it would have fired on the next summary and pulled the focus
out of the search field. Both empty-state actions take the pattern's `variant="secondary"
appearance="outline" size="md"` in place of the default fill. `npm run adoption` moves: `Alert` is
in use, 15 of 32. The journeys find the new button by role and name, which made `getByRole('button',
{ name: 'Clear search' })` answer to both buttons — it takes `exact: true` now — and the empty-state
journey goes on to use the way out. Nothing is deleted in this step: `ProductGrid` and
`SearchResults` hold the query and the URL, so they stay in `organisms/` as smart components, as
`ProductCard` did ([ADR 0010](adr/0010-smart-organisms-stay.md)), and the legacy line stays at 9 of 9. The two pattern fixes do not move the visual job: it screenshots the components in
`e2e/visual/covered-components.ts`, and no pattern is among them.

The same PR took the two page heroes — the home page's and Recent Arrivals' — off their hand-written
Tailwind type, which no step of the order owned: the `h1` is a `Heading` with `displaySize="md"` and
the line under it a `Text size="lg"` in the subtle text colour, as the legacy grey was
(`src/app/hero.module.css`), and the Recent Arrivals medallion draws in the brand tint
(`background.brand.soft`, `text.brand.base`, in the same module) instead of the old indigo, its icon
through `Icon` and `DS_ICONS` like every other icon. Space between them lives in the parent and
never in a `mb-*` on the typography: the design system's margin reset is unlayered and beats
Tailwind's utilities layer, the same trap the price in the card and the search submit fell into.
`lucide-react` is now imported only by `Navbar`, `Footer`, `ProductDetail` and `about/page.tsx`,
each of which moves with its own step.

Done: Navbar, the fourth of the organisms. The desktop links were already standalone `Link`s from
the CustomLink step. What was still legacy was everything around them: the brand and the phone
menu's links were plain `NextLink`s with Tailwind classes, the phone menu was a hand-built Radix
`Dialog` that repeated the header row with its own close button, and the two icons came from
`lucide-react`. The `Navbar` now composes the Site Header and Main Navigation patterns.

- **The phone menu** is a `Sheet` behind an icon-only `Button` ("Open the menu", `menu`, ghost). It
  slides in from the end edge, the side the button sits on (`size="sm"`, `initialFocus="title"`,
  `closeLabel="Close the menu"`); the Site Header pattern said "start" in its anatomy and "the side
  of the menu button" in its accessibility notes, and now says the end edge in both. Its body is the
  same navigation as a `List` of rows, each a stretched `Link` with a registry icon (`sparkles`,
  `info`). The sheet's own title ("Menu"), description and Close replace the repeated brand row.
- **A tablet turned on its side** used to keep the menu open over the wide layout, with two "Main
  navigation" landmarks and a hidden button to return the focus to. `useCloseOnWideScreen`
  (`src/hooks/`) closes it once the screen reaches 768px (`semantic.breakpoint.md`). The
  `FilterBar`'s sheet had the same fault and takes the same hook. Jest's setup gives every test a
  phone-sized `matchMedia` that a test can grow (`src/__tests__/screenSize.ts`).
- **Both layouts render on the server** and a media query switches between them, as the pattern
  asks. On a phone the desktop `<nav>` is `display: none`, so the only "Main navigation" landmark
  there is the one in the open sheet.
- **The brand** is the site's mark beside its name: a standalone `Link` with `animated={false}`, so
  the hover underline sits under the name and not under the mark, in the `heading.sm` type it takes
  from its wrapper. The mark is `src/app/icon.svg`, the favicon's drawing, sized by the new
  `semantic.size.brand-mark` token (32px). The Site Header pattern draws the same brand, with the
  mark Storybook serves as its favicon.
- **The bar's look** moved to a CSS Module with tokens: the page canvas behind it and a
  `border.disabled` line under it, as the pattern draws the header; the legacy `shadow-sm` went
  with the Tailwind colours. Its layout classes (height and the shared side margins) stay.
- **Names changed on purpose** to the pattern's: "Open menu" became "Open the menu" and the dialog
  "Mobile navigation menu" became "Menu". The phone journey and the unit tests took the new names,
  and the tests now also cover the focus on the title, the focus back on the button, the current
  page in the sheet and the close on a wide screen.

`lucide-react` leaves the `Navbar` and is now imported only by `Footer`, `ProductDetail` and
`about/page.tsx`. The `Navbar` holds the menu's open state and reads the current page, so it stays
in `organisms/` ([ADR 0010](adr/0010-smart-organisms-stay.md)). `npm run adoption` moves on the
design-system side only, from 15 to 17 of 32: `List` comes with this step, and `Icon` came with the
Recent Arrivals hero in the ProductGrid and SearchResults step, which did not count it.

The same PR gives the app its icons, drawn from that one mark: `src/app/icon.svg` (the SVG favicon),
and `npm run brand:icons` (`scripts/brand-icons.mjs`) redraws `src/app/favicon.ico`,
`src/app/apple-icon.png`, the web manifest's icons in `public/icons/` and Storybook's
`.storybook/favicon.svg` from it. The old `public/favicon.ico` was a text file holding the word
"placeholder". `src/app/manifest.ts` names the site for a phone's home screen, and Storybook's tab
shows the same mark. `src/app/opengraph-image.tsx` draws the picture a shared link shows (the mark,
the name and the tagline in DM Sans, which it fetches from Google Fonts at build time, as
`next/font` does), and the layout asks X for the large card.

Done: Footer, the fifth of the organisms. The legacy footer was a `lucide-react` shopping bag in
indigo, the name in bold and an italic tagline, right-aligned in Tailwind colours. It is now a
sitemap, as a shop's footer is, made of design-system components only:

- **The brand** again, as the header draws it: the mark (`src/app/icon.svg`) beside the name in the
  `heading.sm` type, a standalone `Link` home with `animated={false}`, and the site's tagline in
  `Text` under it. The footer's brand link is named by its text ("Fit My Space"); the header's keeps
  "Fit My Space Home".
- **Two named groups**, each a `<nav>` labelled by its level-2 `Heading`, of standalone `Link`s
  (`size="sm"`): "Shop by room" lists the nine rooms of `ROOM_LABELS` in two columns, each to the
  search filtered by it (`/?room=kitchen`, the URL the room chips write); "Discover" links to All
  products (`/`), Recent Arrivals and About Us. No group is named after the site: the brand
  already leads the footer. The titles take `size="xs"` (16px), added for them in #44: at `sm`
  (20px) they matched the brand's name and outshouted the links.
- **Only pages that exist.** The pattern showed "How we check prices" and "Contact", which the app
  does not have, and said the prices are checked every day, which nothing promises. Both went: a
  group for help, contact or the legal pages joins when those pages do. A "Shop by store" group
  would need the stores from the API on every page, so it waits too.
- **The small print** is a `Caption` under a second faint line: "© {year} Fit My Space. Prices and
  stock come from each store and can change." The year is the build's.
- **The look** is a CSS Module with tokens (`Footer.module.css`): the page canvas under the
  `border.disabled` line the header draws under its bar, and a grid that puts the brand and the two
  groups in one row from 1024px (`semantic.breakpoint.lg`), the groups side by side under the brand
  from 640px (`semantic.breakpoint.sm`), and everything stacked on a phone. The shared side margins
  stay as Tailwind layout classes, as in the `Navbar`.

The Footer pattern now draws the same sitemap (`SampleFooter`, which Page Layout shows too), in a
wide and a phone story, and its anatomy says when a group joins. The footer has no state, but it
reads the app's rooms and routes, which the design system cannot hold, so it stays in `organisms/`
([ADR 0010](adr/0010-smart-organisms-stay.md), amended for it). `lucide-react` leaves it and is now
imported only by `ProductDetail` and `about/page.tsx`. `npm run adoption` does not move: `Link` and
`Typography` were already counted, and the `Footer` stays on its legacy line, as the other smart
organisms do.

Done: ProductDetail, the sixth of the organisms. The legacy product page — a hand-built two-column
grid with a Tailwind image, an `h1`, a description, a price, a "Product Details" card of icon rows
and two buttons — becomes the Product Details and Product Page Header patterns:

- **The header** is the Product Page Header: the `Breadcrumb` and the `h1`. The name moved out of the
  info column to sit under the breadcrumb, the one heading on the page. The trail stays Home and the
  product, as the journeys read it.
- **The picture** is a `CardMedia` in a square frame, with no `Card` around it: the outline's dark
  border boxed the photo in, and the media's own soft background already sets a white product photo
  off the page. The pattern dropped the frame with it. Its `alt` is now
  empty: the heading names the product, so the picture is decoration, as the pattern asks. On a
  phone it stacks above the facts; from 640px it takes two fifths of the row, so on a tablet it no
  longer fills the screen and pushes the price below the fold; from 1024px, half. Its `sizes`
  follows those columns, and the deprecated `priority` became `fetchPriority="high"`.
- **The room and the store** are two `Badge`s, the store as the pattern's secondary rounded one. The
  "Available at" and "Room" rows of the old details card go with it — the room was already a badge
  and the store is one now.
- **The price** is a `<p>` in the page's CSS Module, the `heading-md` shorthand with tabular figures,
  as the pattern's price is.
- **The details and the measurements** are two `Tabs`, as the pattern composes them: **Details**, the
  description, and **Measurements**, a description list of the length, the width and the height. The
  old "Product Details" card and its three lucide icons (`Store`, `Tag`, `Ruler`) go away with it.
  `Table` is not in the design system — it waits for a page that needs columns — so the measurements
  are a `<dl>`, as the pattern shows. A product without dimensions shows its description alone: a
  tab list of one would be noise. The tabs' own motion — a 400ms slide and a hover bar as heavy as
  the selection's — read as slow and ambiguous, so it changed first, in a design-system PR of its
  own (#47): the bars fade in place in 160ms, and the hover bar is faint.
- **The layout** — the gaps, the two columns and the actions' row — is in the page's CSS Module in
  spacing tokens, as the Footer's is; only the route's container stays in Tailwind.
- **The actions** were already design-system `Button`s and keep their names and the phone journey's
  stacked layout: "Buy at the store" and "Continue Shopping". They moved under the price, above the
  tabs, so they never move when a panel of another height opens; the pattern moved them with it. Its
  second action is a Save toggle the app does not have yet.
- **The pattern's "In the App"** now says how the page reads the product — on the server, by id,
  through `getProduct` in React `cache` — and what `ProductDetail` adds to the recipe, in place of a
  TanStack Query the product page never used.

The legacy "Back to results" link goes away: Home in the breadcrumb and "Continue Shopping" lead
back to the search. Without it `ProductDetail` no longer reads the router, so it drops
`'use client'` and renders on the server; only `Tabs` hydrates. `src/lib/navigation.ts`, which only
that link used, goes with it.

`lucide-react` leaves `ProductDetail` and is now imported only by `about/page.tsx`. `ProductDetail`
formats the price and the dimensions, so it stays in `organisms/` as a smart
component ([ADR 0010](adr/0010-smart-organisms-stay.md)). `npm run adoption` moves on the
design-system side only, from 17 to 18 of 32: `Tabs` comes with this step. The journeys find the
heading by role and name and the two actions by role and name, and none of those changed, so no
selector moved; the phone journey's check that the actions stack on a phone still holds.

Done: PageLayout, the last of the order. The template was a pure composition — the `SkipLink`, a
sticky header around the `Navbar`, `main#main-content` and the `Footer` — with no app state of its
own, so it is deleted (ADR 0006; ADR 0010 keeps only the organisms that hold state) and the frame
moves to `src/app/layout.tsx`, exactly as the Page Layout pattern's "In the App" says.

- **The frame** keeps the template's order: the `SkipLink` first, the sticky header around the
  `Navbar`, one `<main id="main-content" tabIndex={-1}>` and the `Footer`. Its look moves from
  Tailwind to `src/app/layout.module.css`, in tokens: the canvas colour in place of `bg-white`
  (written twice before), a column at least `100dvh` tall, and the sticky header on
  `semantic.layer.sticky` in place of `z-50`, a bare number the Layers rule forbids. That layer
  came first, in a design-system PR of its own (#49): 50, under a dialog's scrim. The `className`
  and props the template spread onto `main` go with it — no page ever passed them.
- **The pages** — home, About, Recent Arrivals, the product, the not-found and the error page —
  drop the wrapper and keep their own containers; page markup is no step of the order's concern.
- **The not-found and error pages** get the frame from the root layout like every page, so the
  navigation stays visible on an error. The error page's unit test that asserted the navigation
  went with the template: the new `src/__tests__/app/layout.test.tsx` covers the frame instead —
  the skip link pointing at `main#main-content`, which is focusable, and the order: skip link,
  header with the navigation, main, footer. How it looks stays out of jsdom; the keyboard and phone
  journeys walk it in a browser.
- **A failing layout** gets `src/app/global-error.tsx`. With the `Navbar`, the `Footer` and the
  providers in the root layout, an error they throw is beyond `app/error.tsx`, which never wraps
  the layout above it; before, each page's own `PageLayout` sat inside it. The global error page
  brings its own document, tokens and font, says what happened in an alert under the one heading,
  and offers "Try again" and a full load of the home page. It does not show the error message.
  The providers' own error boundary sits above the frame and catches a `Navbar` or `Footer` failure
  first; its fallback was a hand-drawn Tailwind box that showed the message, and is now the same
  page, drawn once in `src/app/frame-error.tsx` for both.
- **The last hand-drawn pieces** went with it (2026-12-09). `not-found.tsx` and `error.tsx` kept
  their Tailwind grey headings after the Button step, and `error.tsx` showed `error.message`: both
  are now the Page Errors pattern's `EmptyState` with an `h1`, and the error page shows a server
  error's `digest` as the reference instead. `globals.css` lost the unused slate and indigo theme
  and Select keyframes, and the body reads the body-md typography and the page background tokens
  (it read an undefined `--color-app-bg`). The product placeholder images, drawn in Tailwind's cool
  greys, take the token values written out, as the shared-link picture does.
- **A sweep after the order** (2026-12-09) found what nothing used any more and deleted it: the
  client hooks `useSearchProducts`, `useRecentProducts` and `useProduct` (the Recent Arrivals and
  product pages load on the server), with their fetchers, query keys and `ProductArraySchema`. The
  three `sr-only` classes (the two hidden section headings and the loading grid's status) became
  `VisuallyHidden`, as AGENTS.md asks. `npm run adoption` stopped counting `organisms/` as legacy.
- **Scrolling to a new page's top** broke with the move, and is fixed in it. Next.js scrolls to the
  first element of the new page when it is out of view; that was the template's frame, at the top
  of the document, and is now the content under the sticky header. With `scroll-behavior: smooth`
  in `globals.css` and no `data-scroll-behavior="smooth"` on `<html>`, Next.js left the glide on,
  measured before it moved, and scrolled the content to the top of the window — under the header,
  81px down. The attribute, on the root layout's `<html>` and the global error page's, makes the
  move between pages instant; in-page jumps still glide. `e2e/app/navigation.spec.ts` follows a
  link from the bottom of About to the home page and checks it opens at 0.
- **The loading states** fall inside the frame for free: `recent/loading.tsx` rendered its
  skeleton grid without a header or footer before, because the Suspense fallback sat outside every
  page's wrapper; the root layout wraps it now.
- **The `/design-system` check page** drops its own `<main id="main-content">` — the root layout
  provides it, and a nested main with a duplicate id is invalid — and becomes a plain `div`. It
  stays for now, by decision (see "Before the first PR"), to be deleted with the about/page.tsx
  step.
- **The patterns** now say how the app composes them: the Page Layout "In the App" describes the
  frame in `src/app/layout.tsx` (the `Navbar` and `Footer` organisms, the loading states inside
  the frame), and the Footer's says the root layout renders it after `<main>`.

`npm run adoption` moves on the legacy side only, from 9 to 8 of 8: the design-system count stays
at 18 of 32, because `SkipLink` moves from the template to the root layout. The journeys find
things by role and name and none of those changed, so no selector moved; the keyboard journeys
(Chromium and WebKit) still walk the skip link into `main-content`, and the phone journeys still
find the menu button in the sticky header.

Done: about/page.tsx, the last step — the app is fully on the design system. The page drew its
own cards, its own icons and its own brand colours (indigo and slate in Tailwind); it now
composes the design system, and the `/design-system` check page is deleted with it.

- **The hero** is the one the other two pages draw: the `h1` a `Heading` with `displaySize="md"`
  and the line under it a `Text size="lg"` in the subtle colour (`heroStyles.lead`), centred like
  the home page's.
- **The mission** is a tinted block, `about.module.css` in tokens: the pale brand tint
  (`background.brand.soft`) a tinted surface rests on, as the Chip does, with the heading in the
  brand text colour over it and the paragraph in the subtle text. The indigo gradient went with
  the legacy colours.
- **The feature cards** are a list: a `<ul>` named by its heading (`aria-labelledby`, and
  `role="list"` written out, as `ProductGrid` does, so Safari still announces it), each item a
  `Card asChild` around an `<li>` (the default `raised`, `padding="md"`), with the medallion from
  `hero.module.css` — the brand-tinted circle a decorative icon sits in, as Recent Arrivals' hero
  draws it — around a registry icon, the title a `Heading level={3} size="sm"` and the description
  a subtle `Text size="sm"`, as the product card's is. The icons are names now: `search`, `home`,
  `heart`, `sparkles`, `zap` and `store` — `store` in place of the legacy shopping bag, which fits
  "Multi-Store Support" better. `heart` and `zap` are new to `DS_ICONS`, and the four that already
  existed took the About page on their `usedIn` lines. The registry's other `usedIn` lines caught up
  too: `arrow-up-right` names the product page's store button, `x` the `Sheet`'s Close, and
  `arrow-right` and `chevron-left` the Link's "With an Icon" story.
- **The tech tiles** are a list the same way, `Card`s in the quiet `outline` appearance with
  `padding="sm"`, the name a `Text` and the category a subtle `Caption`, centred under the
  centred section heading.
- **The copy** caught up with the app: "Fast & Reliable" names TanStack Query, not React Query,
  and the styling tile reads CSS Modules, not TailwindCSS 4 — the design system's CSS Modules and
  tokens style the components, and Tailwind is left with the pages' layout.
- **Tests**: `src/__tests__/app/about.test.tsx` checks the heading outline (one `h1`, the three
  section `h2`s, an `h3` per feature), the two named lists, the hidden icons and the breadcrumb's
  current step, and `pages.a11y.test.tsx` runs axe on the page, which no test covered before.
- **The section headings** are `Heading`s at level 2 — the default `lg` (30px) the features and
  the tech stack carried, the mission's `md` (24px) — and the space under them lives in the
  section's flex `gap`, never an `mb-*` on the typography: the margin reset is unlayered and beats
  Tailwind's utilities layer, the trap the heroes and the card price fell into.
- **The route's container** and its side margins stay in Tailwind, as on every page; the mission
  block, the quiet text and the centred tiles are in `about.module.css`, in tokens.

`lucide-react` leaves the app with this step: `ui/Icon/icons.tsx`, the registry, is its only
importer left. The journeys that visit About (the phone menu's and the scroll-to-top one) find
nothing inside it by selector, so none moved. `npm run adoption` does not move: 18 of 32
design-system components — `Card`, `Icon`, `Heading`, `Text`, `Caption` and `Breadcrumb` were
already counted — and 8 of 8 legacy, `lucide-react` not being a tracked tier.

The `/design-system` check page is deleted, with its `noindex` journey and the adoption report's
ignore entry for it. Its guard stays, on the About page (decision 2026-12-09):
`e2e/app/design-system.spec.ts` checks the `h1` in the design system's text colour and in DM Sans,
set by the `Heading`'s own typography token, so the font is checked on a design-system component
and not only on the body; the mission heading in the brand colour (sage 700); and `fonts.check`,
"loaded, not only named" — so a broken `tokens.css` or font still fails a journey. About was
chosen over keeping the check page, which the plan always meant to delete and which would leave a
route nobody visits in production, and over the home page, whose content waits on the products
API. About is static, renders `Heading`, `Text`, `Card` and `Icon` on a real route, and needs no
data. The cost: a redesign of About moves the guard with it.

## Every migration PR

- `npm run test:e2e` passes. The journeys find things by role and accessible name. When a
  migration changes a role or a name on purpose (Pagination does), update the selector in the
  same PR and say why in its description.
- The visual job does not change: it screenshots components, and migrating the app changes none. A
  pattern fixed on the way is not screenshotted either.
- `npm run adoption` goes the right way: one more design-system component in use, one fewer
  legacy component.
- The design system is not changed to fit a legacy call site. If the app needs something the
  component cannot do, that is a design-system PR of its own, first.

## Legacy to design system

What each legacy component becomes, and the props that change. "Pattern" means a recipe under
Storybook → Patterns that already composes the replacement.

### Drop-in

| Legacy                                                                | Design system                                                                                                                        | What changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `atoms/SkipLink`                                                      | `SkipLink`                                                                                                                           | Nothing to change: `targetId` defaults to `main-content` and the text to "Skip to content" in both.                                                                                                                                                                                                                                                                                                                                                                           |
| `molecules/Pagination`                                                | `Pagination`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`, `getPaginationRange` | Buttons with `onPageChange(page)` become links: each page needs an `href` (the URL with `?page=`), and `currentPage` / `totalPages` go through `getPaginationRange`. Accessible names change from "Go to page 3" / "Go to previous page" to "Page 3" and "Previous" / "Next", and the ends become disabled links (`aria-disabled`), not disabled buttons. Update `e2e/app/pagination.spec.ts` with it. The Paginated Results pattern moves focus to the top of each new page. |
| `molecules/Breadcrumbs`                                               | `Breadcrumb`, `BreadcrumbItem`, `BreadcrumbLink`                                                                                     | `items={[{ label, href }]}` becomes children: a `BreadcrumbItem` per step, each with a `BreadcrumbLink` wrapping Next.js `<Link>` (`asChild`). The last one links to the current page and carries `aria-current="page"`; `home` draws the house on the first. Pattern: Product Page Header.                                                                                                                                                                                   |
| `molecules/EmptyState`                                                | `EmptyState`                                                                                                                         | `title` and `description` stay. Add `headingLevel` to fit the page's outline, an `icon` by name, and the actions as children. Pattern: Results States.                                                                                                                                                                                                                                                                                                                        |
| `atoms/Skeleton`                                                      | `Skeleton`                                                                                                                           | A `div` sized by Tailwind classes becomes a `span` with `shape` (`text`, `rectangle`, `circle`), `size`, `lines`, `width` and `height`.                                                                                                                                                                                                                                                                                                                                       |
| `molecules/SkeletonCard`, `organisms/ProductGrid/ProductGridSkeleton` | `Card` with `Skeleton`                                                                                                               | No component of their own: the loading card is composed. Pattern: Results States.                                                                                                                                                                                                                                                                                                                                                                                             |
| `atoms/Badge`                                                         | `Badge`                                                                                                                              | `variant` was the shape: `square` becomes `shape="rounded"`, `rounded` becomes `shape="pill"`. `variant` is now the colour role (`primary`, `secondary`, the utility roles), with `appearance` `soft` (default) or `fill`.                                                                                                                                                                                                                                                    |

### Forms and actions

| Legacy                                         | Design system                                  | What changes                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `atoms/Button`                                 | `Button` (and `Link`)                          | `variant="default"` becomes the default (`primary`, `fill`); `outline` becomes `appearance="outline"`; `ghost` becomes `appearance="ghost"`. `link` is not a button: use `Link`. Sizes `sm`/`md`/`lg` become `xs`/`sm`/`md`. Icons are names from the registry (`icon="trash-2"`), never elements. An icon-only button must have `aria-label`, and the types enforce it. |
| `atoms/Input`                                  | `TextField` (or `Input` inside a custom label) | `error` + `errorId` become `invalid` + `error`, which go together: `invalid` without `error` does not compile. `TextField` needs a visible `label` and wires the hint and the error to the input.                                                                                                                                                                        |
| `atoms/Select`                                 | `SelectField` (or `Select` with `SelectItem`)  | The Radix parts (`SelectTrigger`, `SelectContent`, …) become `Select` + `SelectItem` / `SelectGroup`. `SelectField` adds the visible label, hint and error like `TextField`.                                                                                                                                                                                             |
| `molecules/SearchInput`, `organisms/SearchBar` | `SearchField`                                  | `label` and `onSearch` stay. `searchButtonLabel` becomes `submitLabel`, a controlled `value` pairs with `onValueChange`, and Clear is built in (`onClear`, `clearLabel`). Pattern: Product Search.                                                                                                                                                                       |
| `atoms/CustomLink`                             | `Link`                                         | `isActive` becomes `aria-current="page"`. `appearance="standalone"` for navigation, `inline` inside text. Pattern: Main Navigation.                                                                                                                                                                                                                                      |

### Organisms (each one is a pattern)

| Legacy                                               | Pattern                                                | Built from                                                                                                                                                                                                                                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `molecules/RoomFilter`, `organisms/FilterBar`        | Filter Bar                                             | `Chip` per room (`selected`, `onSelectedChange`), `Select` for the store and the sort order, and the same controls in a `Sheet` on a phone, with `Checkbox`es                                                                                                                                   |
| `organisms/ProductCard`                              | Product Card                                           | `Card`, `CardMedia`, `Badge`, and a stretched `Link` so the whole card is one link                                                                                                                                                                                                              |
| `organisms/ProductGrid`, `organisms/SearchResults`   | Search Results Page, Results States, Paginated Results | The grid, its loading, empty and error states (`Skeleton`, `EmptyState`, `Alert`) and `Pagination`. The status line renders inside `SearchResults` with the data it describes and stays mounted across searches; the error alert is carried by `SearchResultsErrorBoundary`, above the results. |
| `organisms/SearchResults/SearchResultsErrorBoundary` | Results States (not Page Errors)                       | A failed list inside a working page is Results States: an `Alert` (`error`, `live="assertive"`) with a "Try again" `Button` under it. Page Errors is for a page that is gone or broke, as `not-found.tsx` and `error.tsx` do; the pattern says so itself.                                       |
| `organisms/Navbar`                                   | Site Header, Main Navigation                           | `Link` with `aria-current`, and the menu in a `Sheet` on a phone                                                                                                                                                                                                                                |
| `organisms/Footer`                                   | Footer                                                 | The brand, a sitemap of named groups of `Link`s and the small print                                                                                                                                                                                                                             |
| `organisms/ProductDetail`                            | Product Details, Product Page Header                   | `Breadcrumb`, `Heading`, `Badge`, `Card`, `Tabs` for details and measurements, `Button`                                                                                                                                                                                                         |
| `templates/PageLayout`                               | Page Layout                                            | `SkipLink`, Site Header, `main#main-content`, Footer                                                                                                                                                                                                                                            |

## When it is done

The component set is finished and the app is fully on it: `npm run adoption` reports no legacy
component left. The smart organisms [ADR 0010](adr/0010-smart-organisms-stay.md) keeps are not
legacy —
`ProductCard`, `ProductGrid`, `SearchResults`, `Navbar`, `Footer`, `ProductDetail`, `SearchBar`,
`FilterBar` and `SearchLink` — they hold app state and are made of design-system components, and
live in `src/components/app/` (`organisms/` until [ADR 0012](adr/0012-app-components-folder.md)). `atoms/`,
`molecules/` and `templates/` are gone, the `/design-system` check page went with the last step,
and `lucide-react` is imported only by the design system's icon registry.

Page markup was never a legacy component's concern, and every page now composes design-system
components: the two page heroes went with ProductGrid and SearchResults, and `about/page.tsx` —
the last one — landed with the check page's deletion, its token and font guard moving to the About
page (decision 2026-12-09).

## Next phase: off Tailwind

Done (2026-12-09): see **Done** at the end of this section. With every component on the design
system, Tailwind CSS was left doing two jobs, and both moved to the design system's own tools:

- **The app's layout**: about 80 class strings in 12 files — the four pages (`page.tsx`,
  `about/`, `recent/`, `products/[id]/`) and the organisms `FilterBar`, `Footer`, `Navbar`,
  `ProductCard`, `ProductGrid`, `ProductDetail`, `SearchBar` and `SearchResults`: the page
  container, grids, flex rows and columns, margins and gaps, and the switches between the wide and
  the phone layout (`hidden md:flex`).
- **The CSS reset**: `@import 'tailwindcss'` in `globals.css` brings Preflight, which `globals.css`
  also loads into Storybook. The design system leans on it without saying so: 22 rules set a
  `border-width` with no `border-style` (Preflight makes every border `solid`), and the margins,
  lists, buttons and images it zeroes.

Why: the app's layout is the last place where a size is not a token (`px-6`, `gap-10`, `mb-14` are
Tailwind's scale, not `semantic.spacing.*`), and Tailwind's utilities sit in a cascade layer that
loses to the design system's unlayered CSS Modules — the trap that made a class do nothing four
times in this migration (the card's price, the search submit, the page heroes, the store `Select`).
One way of styling the app is also one way for an agent to get it right.

### Step 1: the layout into CSS Modules

One PR per area, the way the migration went (pages, then the organisms), each class string moved
into the file's CSS Module, in tokens:

- **Spacing** reads `semantic.spacing.*`. Most of the scale in use has a token: `px-6` and `gap-6`
  are `inset.lg` and `gap.xl` (24px), `gap-4` is `gap.lg` (16px), `gap-2` and `gap-3` are `gap.sm`
  and `gap.md`, `py-8` is `inset.xl` (32px), `sm:px-10` and `gap-10` are `section.md` (40px),
  `mb-16` is `section.lg` (64px) and `lg:px-20` is `section.xl` (80px).
- **Widths** read `semantic.size.container.*`: `max-w-7xl` is `container.xl` (1280px), `max-w-5xl`
  is `container.lg`, `max-w-3xl` is `container.md`.
- **Values with no token** need a decision first, each a design-system PR of its own (ADR 0006: the
  design system is not bent to fit a call site): `xl:px-24` (96px) and `py-12` (48px) of the page
  container, `mb-14` (56px) under the hero, `gap-8` (32px) between the grid and the pagination,
  `max-w-2xl` (672px) and `max-w-xl` (576px) of the hero and the search field, the header's
  `h-16 sm:h-20` (64px and 80px), the store filter's `w-[180px]` and the chips' `md:max-w-[34rem]`.
  Round to the nearest token where the look allows it, or add a tier-2 role (a page gutter, the
  header height) with its three tiers.
- **The page container** (`mx-auto max-w-7xl px-6 sm:px-10 lg:px-20 xl:px-24`) repeats in the
  pages, the `Navbar` and the `Footer`: one class in one shared module, or a role in the Page Layout
  pattern, not five copies.
- **Wide and phone layouts** become media queries in range syntax with the breakpoint in a comment,
  as the rules ask (`@media (width >= 768px) /* semantic.breakpoint.md */`).
- **`cn()`** in `src/lib/utils.ts` drops `tailwind-merge` and becomes `clsx`, or goes: with no
  utilities left there is nothing to merge.

The journeys find things by role and name, so they hold through it; `npm run test:visual` does not
change (it screenshots the design system, not the app). Check each page at the four breakpoints in
the browser before and after: jsdom never sees layout.

### Step 2: Tailwind out

- **A reset of the design system's own** in place of Preflight, kept to what it relies on:
  `box-sizing: border-box`, the zeroed margins, and `border-style: solid` with `border-width: 0`
  (or each of those 22 rules given its `border-style`, which is clearer). It loads in the app and in
  Storybook, before `tokens.css` is read.
- Remove `tailwindcss`, `@tailwindcss/postcss`, `tailwind-merge`, `postcss.config.mjs` and the
  `@theme` block in `globals.css` (the `font-sans` bridge goes with the last `font-sans`).
- This is the risky PR: the reset reaches every component in Storybook, so expect the visual job
  to fail and redraw baselines. Look at every PNG it changes: a border that vanished or a margin
  that came back is a bug in the reset, not a new baseline.

### Step 3: the rules

An ADR (styling is CSS Modules in tokens, in the app as in the design system; Tailwind is gone),
AGENTS.md (the stack line, "No inline styles", the trap notes that name Tailwind's layer), the
README and FILE_STRUCTURE.

### When it is done

`tailwindcss` is not in `package.json`, no `className` in the app holds a utility class, and every
size in the app's CSS is a token. `npm run lint:css` covers the app's CSS Modules as it covers the
design system's.

### Done

Four PRs, each stacked on the one before, plus this record (`docs/adr/0011-css-modules-only.md`):

- **#55, `PageHero`**: the hero the home, About and Recent Arrivals each drew (an optional
  medallion, the `h1`, a quiet line) became a design-system component, with its own tokens. The
  Search Results Page pattern opens with it.
- **#56, the pages**: `src/app/container.module.css` holds the page column (`.container`) and the
  page with its block padding (`.page`); each page keeps its margins and grids in its own module.
  `hero.module.css` went. Recent Arrivals' loading state now sits in the column too.
- **#57, the organisms**: `Navbar`, `Footer`, `FilterBar`, `ProductCard`, `ProductGrid` and
  `SearchResults` in their modules; two tier-2 roles, `semantic.size.header.sm`/`md` (64/80px)
  and `semantic.size.field.sm` (240px); `cn()` and its tests went.
- **Tailwind out**: `design-system/reset.css` in `@layer reset`, loaded first by `globals.css`;
  `tailwindcss`, `@tailwindcss/postcss`, `tailwind-merge`, `postcss` and `postcss.config.mjs`
  removed; Stylelint's token rules cover all of `src`'s CSS. The app's pages were identical pixel
  for pixel before and after, at 390, 800, 1100 and 1440px.

Rounded to tokens (her decision, 2026-12-09): the 96px gutter from 1280px became 80px
(`section.xl`), the 48px page padding 40px (`section.md`), the hero's 672px column and 576px search
both `semantic.size.prose` (640px), the space under the heroes `section.lg` (64px), between the
breadcrumb and the hero `section.sm` (24px), over the pagination `section.md` (was 32px), the chips'
cap `container.sm` (was 544px) and the store filter `field.sm` (was 180px).
