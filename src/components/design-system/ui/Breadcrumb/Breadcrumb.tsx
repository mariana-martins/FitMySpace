import { Slot, Slottable } from '@radix-ui/react-slot';
import styles from './Breadcrumb.module.css';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type { BreadcrumbItemProps, BreadcrumbLinkProps, BreadcrumbProps } from './Breadcrumb.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Breadcrumb
 *
 * A <nav> landmark containing an ordered list (<ol>) of steps in
 * the site hierarchy. Dividers sit inside each <li> as aria-hidden
 * decorative elements so screen readers announce the exact item
 * count without reading separators aloud.
 *
 * Each item renders both separators and the list's data-separator
 * attribute picks one in CSS. Without a React context there are no
 * client hooks, so the whole trail renders on the server.
 *
 * `BreadcrumbLink` uses Radix `Slot` when `asChild` is true so
 * framework links such as Next.js `<Link>` inherit its styles and
 * `aria-current="page"` state.
 * --------------------------------------------------------------- */

/**
 * The `Breadcrumb` component shows where the user sits in the site hierarchy and links back to every ancestor page. It wraps an ordered list (`<ol>`) inside a `<nav>` landmark.
 *
 * ### Best Practices
 * - **Use for hierarchies only:** Breadcrumbs show parent pages (`Home › Rooms › Bathroom › Product`). Do not use them for view switching (`Tabs`) or site-wide top menus (`Link`).
 * - **Keep the current page as a link:** Put `aria-current="page"` on the final `BreadcrumbLink` so the trail structure stays consistent and screen readers announce "current page".
 * - **Keep labels concise:** Match each step to its destination page title so people recognise where each link leads.
 * - **One landmark name:** `Breadcrumb` sets `aria-label="Breadcrumb"` automatically so screen readers distinguish it from the main `<nav>`.
 *
 * ### Key Features
 * - **Semantic HTML** — renders `<nav aria-label="Breadcrumb">` and an `<ol>` with decorative `aria-hidden` dividers inside each `<li>`.
 * - **2 sizes** (`sm` 12px, `md` 14px) with heavier weight and darker text on `[aria-current="page"]`.
 * - **2 separators** — `chevron` (the `chevron-right` icon, default) or `slash` (`/`).
 * - **Home and custom icons** — pass `home` on the root `BreadcrumbLink` to render the `home` icon, or `icon` with any registry name for another leading icon.
 * - **`asChild` support** — Radix `Slot` on `BreadcrumbLink` forwards styles and `aria-current` onto Next.js `<Link>` or any router link.
 * - **Reflow and contrast** — items wrap cleanly on narrow screens, meet 24px target height (WCAG 2.5.8), and restore an underline on the current page in Windows High Contrast.
 * - **Pass-through** — every other `<nav>` prop (`id`, `aria-*`…) goes to the `<nav>`; `ref` points to it.
 *
 * ### Patterns
 * - [Product Page Header](?path=/docs/design-system-patterns-page-sections-product-page-header--docs) — the trail above the page heading, wrapping in a narrow column.
 * - [Product Details](?path=/docs/design-system-patterns-page-sections-product-details--docs) — the top of a product page: name, labels, price, actions and measurements.
 *
 * @summary Links back to every ancestor page, inside a nav landmark.
 * @import import { Breadcrumb } from '@/components/design-system';
 */
export function Breadcrumb({ ref, ...props }: BreadcrumbProps & { ref?: Ref<HTMLElement> }) {
  const {
    size = 'md',
    separator = 'chevron',
    className,
    children,
    'aria-label': ariaLabel,
    ...rest
  } = props;

  const accessibleLabel = ariaLabel ?? (rest['aria-labelledby'] ? undefined : 'Breadcrumb');

  return (
    <nav
      ref={ref}
      aria-label={accessibleLabel}
      className={clsx(styles[`size-${size}` as keyof typeof styles], className)}
      {...rest}
    >
      <ol className={styles.list} data-separator={separator}>
        {children}
      </ol>
    </nav>
  );
}

/* ---------------------------------------------------------------
 * BreadcrumbItem
 * --------------------------------------------------------------- */

/**
 * One step of the trail, a `<li>` inside `Breadcrumb`, holding a `BreadcrumbLink`. It draws the
 * separator after itself, hidden from screen readers, and the last item drops it. Every other prop
 * goes to the `<li>`; `ref` points to it.
 *
 * @import import { BreadcrumbItem } from '@/components/design-system';
 */
export function BreadcrumbItem({
  className,
  children,
  ref,
  ...rest
}: BreadcrumbItemProps & { ref?: Ref<HTMLLIElement> }) {
  return (
    <li ref={ref} className={clsx(styles.item, className)} {...rest}>
      {children}
      <span className={styles.separator} aria-hidden="true">
        <Icon className={styles['separator-chevron']}>{DS_ICONS['chevron-right'].icon}</Icon>
        <span className={styles['separator-slash']}>/</span>
      </span>
    </li>
  );
}

/* ---------------------------------------------------------------
 * BreadcrumbLink
 * --------------------------------------------------------------- */

/**
 * The link of one step. Give the current page's link `aria-current="page"` and keep it a link.
 * `home` adds the house icon, `icon` any other icon by name; give it an `href`, or a framework
 * link as its child with `asChild`. Every other prop goes to the `<a>`; `ref` points to it.
 *
 * @import import { BreadcrumbLink } from '@/components/design-system';
 */
export function BreadcrumbLink({
  home = false,
  icon,
  asChild = false,
  className,
  children,
  ref,
  ...rest
}: BreadcrumbLinkProps & { ref?: Ref<HTMLAnchorElement> }) {
  const Component = asChild ? Slot : 'a';
  const leadingIcon = icon ?? (home ? 'home' : null);
  const iconElement = leadingIcon ? (
    <Icon className={styles.icon}>{DS_ICONS[leadingIcon].icon}</Icon>
  ) : null;

  return (
    <Component ref={ref} className={clsx(styles.link, className)} {...rest}>
      {iconElement}
      <Slottable>{children}</Slottable>
    </Component>
  );
}
