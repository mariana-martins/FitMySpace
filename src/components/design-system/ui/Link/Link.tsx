import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { DS_ICONS, Icon } from '../Icon';
import styles from './Link.module.css';
import clsx from 'clsx';

import type { LinkProps } from './Link.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Link
 *
 * A native <a>, or the child element through Radix Slot when
 * `asChild` is set (e.g. Next.js <Link>). No client hooks, so it
 * renders on the server.
 *
 * The standalone underline is a background gradient, not a border:
 * it grows from the left on hover and leaves towards the right,
 * because only `background-size` is animated while the position
 * jumps between the two ends. A gradient on an inline-block is one
 * box, so a link that wraps gets one underline under its last line:
 * `animated={false}` swaps it for a text decoration under each line.
 * --------------------------------------------------------------- */

/**
 * The `Link` component takes people to another page or place. It renders a native `<a>`, or your router link through `asChild`.
 *
 * ### Best Practices
 * - **Links go somewhere:** Use a link to navigate and a `Button` to act (submit, open, delete). Never give a link `href="#"` to make it behave like a button.
 * - **Pick the appearance by context:** `inline` (default) inside a sentence; `standalone` for links on their own, such as the main navigation, a footer or "See all products".
 * - **Say where it goes:** The text should make sense out of context ("Read the returns policy", never "click here"); screen readers often list links on their own.
 * - **Current page:** In navigation, set `aria-current="page"` on the link to the page people are on. The standalone underline stays visible on it.
 * - **New tabs:** Avoid them. When a link must open a new tab, such as a store's own website, use `opensInNewTab`, which says so with an icon and to screen readers.
 *
 * ### Key Features
 * - **2 appearances** — `inline` keeps a resting underline so it never depends on colour alone (WCAG 1.4.1); `standalone` is dark at rest and, on hover, turns sage while an underline in the same colour slides in from the left and leaves to the right, in a calm 400ms.
 * - **3 sizes** for standalone links (`sm`, `md`, `lg`), on the `Label` styles, or the parent's font when `size` is left out.
 * - **`icon`** — a standalone link can lead with one of the design system's icons, by name, sized to its text, such as the chevron of "Back to results".
 * - **`asChild`** — Radix `Slot` merges the styles and props onto Next.js `<Link>` or any router link.
 * - **`stretched`** — makes a whole `Card` the click area of its title link, with the focus ring around the card.
 * - **`animated={false}`** — for a standalone link that can wrap, such as a card title: the underline shows at once under every line, where the sliding one would cross only the last.
 * - **Motion and contrast** — the animation stops with `prefers-reduced-motion`, and Windows High Contrast gets a real underline.
 * - **Pass-through** — every other `<a>` prop (`target`, `rel`, `download`, `aria-*`…) goes to the `<a>`, or to the child with `asChild`; `ref` points to it.
 *
 * ### Patterns
 * - [Main Navigation](?path=/docs/design-system-patterns-page-sections-main-navigation--docs) — a named `<nav>` of standalone links with the current page marked.
 * - [Store Offers](?path=/docs/design-system-patterns-page-sections-store-offers--docs) — the same product in several stores, cheapest first, each link naming its store.
 * - [Site Header](?path=/docs/design-system-patterns-page-sections-site-header--docs) — the brand and the main sections, folding into a menu sheet on a phone.
 * - [Footer](?path=/docs/design-system-patterns-page-sections-footer--docs) — named groups of links and the small print.
 *
 * @summary Takes people to another page: a native a, or your router link through asChild.
 * @import import { Link } from '@/components/design-system';
 */
export function Link({ ref, ...props }: LinkProps & { ref?: Ref<HTMLAnchorElement> }) {
  const {
    appearance = 'inline',
    size,
    animated = true,
    icon,
    opensInNewTab = false,
    stretched = false,
    asChild = false,
    className,
    children,
    rel,
    ...rest
  } = props;

  const Component = asChild ? Slot : 'a';

  return (
    <Component
      ref={ref}
      className={clsx(
        styles.link,
        styles[appearance],
        appearance === 'standalone' && size && styles[`size-${size}` as keyof typeof styles],
        appearance === 'standalone' && !animated && styles['static-underline'],
        stretched && styles.stretched,
        className,
      )}
      data-link-stretched={stretched || undefined}
      target={opensInNewTab ? '_blank' : undefined}
      rel={opensInNewTab ? clsx('noopener noreferrer', rel) : rel}
      {...rest}
    >
      {icon && <Icon className={styles['start-icon']}>{DS_ICONS[icon].icon}</Icon>}
      <Slottable>{children}</Slottable>
      {opensInNewTab && (
        <>
          <Icon className={styles['new-tab-icon']}>{DS_ICONS['arrow-up-right'].icon}</Icon>
          <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
        </>
      )}
    </Component>
  );
}
