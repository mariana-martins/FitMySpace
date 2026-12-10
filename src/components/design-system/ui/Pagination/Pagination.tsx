import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Slot, Slottable } from '@radix-ui/react-slot';
import styles from './Pagination.module.css';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type {
  PaginationDirectionProps,
  PaginationEllipsisProps,
  PaginationItemProps,
  PaginationLinkProps,
  PaginationProps,
} from './Pagination.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Pagination
 *
 * A <nav> landmark with an ordered list of page links. The current
 * page is a link with aria-current="page", like the Breadcrumb.
 * Radix has no pagination primitive; Slot gives the links asChild.
 * No client hooks, so it renders on the server.
 * --------------------------------------------------------------- */

/**
 * The `Pagination` component splits a long list, such as search results, into pages and links to each one. It renders a `<nav aria-label="Pagination">` with an ordered list of links: each page has its own URL, so people can open a page in a new tab, share it or go back to it.
 *
 * ### Best Practices
 * - **Links, not buttons:** Give every page a real `href` (`?page=3`) that keeps the current filters. With Next.js, pass `<Link>` through `asChild`.
 * - **Build the list with `getPaginationRange`:** It always shows the first and last pages, the pages next to the current one, and an ellipsis for the rest, with the same number of entries on every page so the controls never jump.
 * - **Mark the current page:** Set `aria-current="page"` on its `PaginationLink`.
 * - **Hide it when there is one page:** Render `Pagination` only when there is more than one page.
 * - **Move focus to the results:** After a page change, move focus to the top of the results (e.g. their heading), so keyboard and screen reader users start at the new content.
 *
 * ### Key Features
 * - **Clear names** — page links read "Page 3"; Previous and Next read "Previous page" and "Next page"; an ellipsis reads "More pages".
 * - **Ends of the list** — on the first or last page, Previous or Next stays in place in grey and is not a link, so the row keeps its width and the page numbers stay put.
 * - **Centred** — the row sits in the centre of its container, and each line stays centred when it wraps on narrow screens.
 * - **Narrow screens** — below 640px Previous and Next show only their chevron; they still read "Previous page" and "Next page".
 * - **2 sizes** — `sm` (32px) and `md` (40px, default), the Chip heights, with tabular numbers so the entries keep their width.
 * - **Server-rendered** — no client hooks; `asChild` uses Radix `Slot`.
 * - **High contrast** — the current page keeps an outline in Windows High Contrast, where its fill disappears.
 * - **Pass-through** — every other `<nav>` prop (`aria-label`, `id`…) goes to the `<nav>`; `ref` points to it.
 *
 * ### Patterns
 * - [Paginated Results](?path=/docs/design-system-patterns-page-sections-paginated-results--docs) — the summary line, the products and the page links, with the focus moved to the new range.
 * - [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — the whole page: search, filters, one summary line, the products and the pages.
 *
 * @summary Page links for a long list, each page with its own URL.
 * @import import { Pagination } from '@/components/design-system';
 */
export function Pagination({ ref, ...props }: PaginationProps & { ref?: Ref<HTMLElement> }) {
  const { size = 'md', className, children, 'aria-label': ariaLabel, ...rest } = props;
  const accessibleLabel = ariaLabel ?? (rest['aria-labelledby'] ? undefined : 'Pagination');

  return (
    <nav
      ref={ref}
      aria-label={accessibleLabel}
      className={clsx(styles[`size-${size}` as keyof typeof styles], className)}
      {...rest}
    >
      <ol className={styles.list}>{children}</ol>
    </nav>
  );
}

/**
 * One slot in the row, a `<li>` inside `Pagination`: wrap each `PaginationPrevious`,
 * `PaginationLink`, `PaginationEllipsis` and `PaginationNext` in one. Every other prop goes to the
 * `<li>`; `ref` points to it.
 *
 * @import import { PaginationItem } from '@/components/design-system';
 */
export function PaginationItem({
  className,
  ref,
  ...rest
}: PaginationItemProps & { ref?: Ref<HTMLLIElement> }) {
  return <li ref={ref} className={clsx(styles.item, className)} {...rest} />;
}

/* ---------------------------------------------------------------
 * PaginationLink
 *
 * Shows the number and reads as "Page 3", so a screen reader list
 * of links makes sense out of context.
 * --------------------------------------------------------------- */

/**
 * The link to one page, showing its number and read as "Page 3". `page` is the number; give it an
 * `href` (or a framework link as its child with `asChild`), and `aria-current="page"` on the
 * current one, which draws it as selected. Every other prop goes to the `<a>`; `ref` points to it.
 *
 * @import import { PaginationLink } from '@/components/design-system';
 */
export function PaginationLink({
  page,
  asChild = false,
  className,
  children,
  ref,
  ...rest
}: PaginationLinkProps & { ref?: Ref<HTMLAnchorElement> }) {
  const Component = asChild ? Slot : 'a';

  return (
    <Component ref={ref} className={clsx(styles.control, styles.page, className)} {...rest}>
      <Slottable>{children}</Slottable>
      <VisuallyHidden>Page </VisuallyHidden>
      {page}
    </Component>
  );
}

/* ---------------------------------------------------------------
 * PaginationPrevious and PaginationNext
 * --------------------------------------------------------------- */

function PaginationDirection({
  ref,
  ...props
}: PaginationDirectionProps & { direction: 'previous' | 'next' } & {
  ref?: Ref<HTMLAnchorElement>;
}) {
  const {
    direction,
    label,
    disabled = false,
    asChild = false,
    className,
    children,
    ...rest
  } = props;
  const text = label ?? (direction === 'previous' ? 'Previous' : 'Next');
  const chevron = direction === 'previous' ? 'chevron-left' : 'chevron-right';
  const icon = <Icon className={styles.icon}>{DS_ICONS[chevron].icon}</Icon>;
  const content = (
    <>
      {direction === 'previous' && icon}
      {/* The visible word goes on narrow screens; the hidden name keeps it in every width. */}
      <span className={styles['direction-text']} aria-hidden="true">
        {text}
      </span>
      <VisuallyHidden>{text} page</VisuallyHidden>
      {direction === 'next' && icon}
    </>
  );
  const classNames = clsx(styles.control, styles.direction, className);

  /* At either end the direction stays on screen, greyed, so the centred row keeps its width
     and the page numbers do not shift. It is a disabled link, the W3C way: no `href`, so it
     takes no focus, with `role="link"` and `aria-disabled`, so screen readers say it is
     there but unavailable, and the contrast minimum does not apply to it. */
  if (disabled) {
    return (
      <span className={classNames} data-disabled="" role="link" aria-disabled="true">
        {content}
      </span>
    );
  }

  const Component = asChild ? Slot : 'a';

  return (
    <Component
      ref={ref}
      className={classNames}
      rel={direction === 'previous' ? 'prev' : 'next'}
      {...rest}
    >
      <Slottable>{children}</Slottable>
      {content}
    </Component>
  );
}

/**
 * The link to the previous page, with a chevron and the word "Previous" (`label` renames it; the
 * word hides on a narrow screen, the name stays). On the first page pass `disabled`: it stays on
 * screen, greyed, unfocusable, with `aria-disabled`. Give it an `href` or a framework link with
 * `asChild`. Every other prop goes to the `<a>`; `ref` points to it.
 *
 * @import import { PaginationPrevious } from '@/components/design-system';
 */
export function PaginationPrevious({
  ref,
  ...props
}: PaginationDirectionProps & { ref?: Ref<HTMLAnchorElement> }) {
  return <PaginationDirection ref={ref} direction="previous" {...props} />;
}

/**
 * The link to the next page, with the word "Next" and a chevron (`label` renames it; the word
 * hides on a narrow screen, the name stays). On the last page pass `disabled`: it stays on screen,
 * greyed, unfocusable, with `aria-disabled`. Give it an `href` or a framework link with `asChild`.
 * Every other prop goes to the `<a>`; `ref` points to it.
 *
 * @import import { PaginationNext } from '@/components/design-system';
 */
export function PaginationNext({
  ref,
  ...props
}: PaginationDirectionProps & { ref?: Ref<HTMLAnchorElement> }) {
  return <PaginationDirection ref={ref} direction="next" {...props} />;
}

/* ---------------------------------------------------------------
 * PaginationEllipsis
 *
 * The glyph is hidden; screen readers hear "More pages" instead of
 * "horizontal ellipsis".
 * --------------------------------------------------------------- */

/**
 * Marks the pages left out of a long range; screen readers hear "More pages". Put one wherever
 * `getPaginationRange` returns `'start-ellipsis'` or `'end-ellipsis'`. Every other prop goes to the
 * `<span>`; `ref` points to it.
 *
 * @import import { PaginationEllipsis } from '@/components/design-system';
 */
export function PaginationEllipsis({
  className,
  ref,
  ...rest
}: PaginationEllipsisProps & { ref?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} className={clsx(styles.control, styles.ellipsis, className)} {...rest}>
      <span aria-hidden="true">…</span>
      <VisuallyHidden>More pages</VisuallyHidden>
    </span>
  );
}
