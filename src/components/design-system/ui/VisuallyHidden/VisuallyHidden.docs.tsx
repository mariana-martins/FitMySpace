import { VisuallyHidden as RadixVisuallyHidden } from '@radix-ui/react-visually-hidden';

/* ---------------------------------------------------------------
 * VisuallyHidden (documentation only)
 *
 * Radix's own component under a local name, so its Storybook page has a JSDoc to show. The Docs
 * page and the Storybook MCP read the description and the `@import` line from here; with Radix's
 * file as the meta's `component`, the MCP printed every component in the examples as an import
 * from `@radix-ui/react-visually-hidden`. Not exported from the entry point: import Radix's.
 * --------------------------------------------------------------- */

/**
 * `VisuallyHidden` holds words that screen readers read and that nobody sees: the part of a message that sighted people get from the layout, the colour or the icon. The design system does not wrap it: import Radix's own from `@radix-ui/react-visually-hidden`, never from `@/components/design-system`.
 *
 * ### Best Practices
 * - **Add what the eye already gets:** "Error: " before a field error that is red with an icon, " Oak wall shelf" after a "Remove" button in a list row, " (opens in a new tab)" after a link with an arrow.
 * - **Keep the visible words first:** add to a name, never replace it, so voice users can still say what they see (WCAG 2.5.3, Label in Name).
 * - **Announce changes with it:** a `VisuallyHidden` with `role="status"` that is always on the page reads out "Loading products…" or "3 products" without showing a second copy.
 * - **Never put anything focusable in it:** a link or button nobody can see, but the keyboard can reach, is a trap.
 * - **Never a local `.visually-hidden` class or inline style:** one implementation, everywhere (AGENTS.md).
 *
 * ### Which One Hides What
 * | Tool | Seen | Heard | Use it for |
 * | --- | --- | --- | --- |
 * | `VisuallyHidden` | No | Yes | Words that only assistive technology needs |
 * | `aria-hidden="true"` | Yes | No | Decoration that would be read twice, such as an icon beside its word |
 * | `hidden` or `display: none` | No | No | Content that is not there for anyone yet, such as a closed panel |
 * | `aria-label` | — | Replaces the content | Naming an element that has no visible words, such as an icon-only button |
 *
 * ### Key Features
 * - **Out of sight, not out of the tree** — Radix clips it to a single invisible pixel, so it takes no room and stays in the accessibility tree; it is never `display: none`.
 * - **A `<span>` by default** — it sits inside text and inline controls; `asChild` puts the hiding styles on your own element.
 * - **Server-safe** — no state, no effects.
 * - **Already inside the design system** — the "Error:" prefix of every field, the variant prefix of `Alert` and `Toast`, "(opens in a new tab)" in `Link`, "Page" in `Pagination`, and the loading status of `Skeleton` recipes.
 * - **Pass-through** — every other `<span>` prop (`role`, `id`…) goes to the `<span>`; `ref` points to it.
 *
 * @summary Words screen readers read and nobody sees; Radix's own, not wrapped.
 * @import import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
 */
export const VisuallyHidden = RadixVisuallyHidden;
