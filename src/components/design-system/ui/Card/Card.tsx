import { Slot } from '@radix-ui/react-slot';
import styles from './Card.module.css';
import clsx from 'clsx';

import type { CardMediaBreakpoint, CardMediaProps, CardProps } from './Card.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Card
 *
 * A surface for one item, built for composition. With `asChild`,
 * Radix Slot merges the classes onto the child element. No client
 * hooks, so it renders on the server.
 *
 * The card is the positioned ancestor of a `<Link stretched>`, so
 * that link's click area and focus ring cover the whole card.
 * --------------------------------------------------------------- */

/**
 * The `Card` component is a surface that groups content about one thing, such as a product or a room. You compose what goes inside: `CardMedia` for the image, then `Heading`, `Text`, `Badge` and `Link`.
 *
 * ### Best Practices
 * - **One subject per card:** A card holds one item. For a page section, use plain layout instead.
 * - **Pick the element:** Use `asChild` to render an `<article>` for self-contained items (a product in a grid) or an `<li>` inside a list, so screen readers announce the structure.
 * - **Whole-card links:** Put a `<Link stretched>` in the title. The whole card becomes the click area, the link name stays the title, and the focus ring wraps the card. Do not nest other links or buttons on top of a stretched link: they would sit under its click area.
 * - **Images:** Give the image `alt=""` when the title already names the item; describe it only when it adds information.
 * - **Consistent cards:** Use one appearance and padding per grid.
 *
 * ### Key Features
 * - **2 appearances** — `raised` (a soft shadow, default) and `outline` (a 1px border, for flat or dense layouts).
 * - **3 paddings** (`sm` 16px, `md` 24px, `lg` 32px), each with a matching gap between the children.
 * - **`CardMedia`** — a `square`, `landscape` (4:3) or `wide` (16:9) frame that crops `<img>`, Next.js `<Image fill>` or `<video>`, with a placeholder colour while it loads. The ratio can change with the screen width: `aspectRatio={{ initial: 'landscape', sm: 'square' }}`.
 * - **`asChild`** — Radix `Slot` merges the card styles onto your element.
 * - **High contrast** — a raised card gains a border in Windows High Contrast, where shadows disappear.
 * - **Pass-through** — every other `<div>` prop (`id`, `aria-*`…) goes to the root `<div>`, or to the child with `asChild`; `ref` points to it.
 *
 * ### Patterns
 * - [Product Card](?path=/docs/design-system-patterns-page-sections-product-card--docs) — a grid of products, each card a list item with a stretched title link.
 * - [Product Details](?path=/docs/design-system-patterns-page-sections-product-details--docs) — the top of a product page: name, labels, price, actions and measurements.
 * - [Store Offers](?path=/docs/design-system-patterns-page-sections-store-offers--docs) — the same product in several stores, cheapest first, each link naming its store.
 *
 * @summary Surface for content about one thing; compose CardMedia, Heading and Text inside.
 * @import import { Card } from '@/components/design-system';
 */
export function Card({ ref, ...props }: CardProps & { ref?: Ref<HTMLDivElement> }) {
  const { appearance = 'raised', padding = 'md', asChild = false, className, ...rest } = props;
  const Component = asChild ? Slot : 'div';

  return (
    <Component
      ref={ref}
      className={clsx(
        styles.card,
        styles[appearance],
        styles[`padding-${padding}` as keyof typeof styles],
        className,
      )}
      {...rest}
    />
  );
}

/* ---------------------------------------------------------------
 * CardMedia
 * --------------------------------------------------------------- */

const BREAKPOINTS: CardMediaBreakpoint[] = ['sm', 'md', 'lg', 'xl'];

/** One class per ratio: `ratio-square`, then `sm-ratio-landscape` and so on for each breakpoint. */
function ratioClasses(aspectRatio: NonNullable<CardMediaProps['aspectRatio']>): string[] {
  if (typeof aspectRatio === 'string') return [styles[`ratio-${aspectRatio}`]];

  const atBreakpoints = BREAKPOINTS.filter((breakpoint) => aspectRatio[breakpoint]).map(
    (breakpoint) => styles[`${breakpoint}-ratio-${aspectRatio[breakpoint]}`],
  );
  return [styles[`ratio-${aspectRatio.initial}`], ...atBreakpoints];
}

/**
 * The frame for the card's image or video, first inside `Card`: a fixed aspect ratio, rounded
 * corners and a placeholder colour while the image loads, with the child (`<img>`, Next.js `<Image
 * fill>`, `<video>`) cropped to fill it. `aspectRatio` is `square`, `landscape` (default) or
 * `wide`, or an object that changes it with the screen width (`{ initial: 'landscape', sm:
 * 'square' }`). Every other prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { CardMedia } from '@/components/design-system';
 */
export function CardMedia({ ref, ...props }: CardMediaProps & { ref?: Ref<HTMLDivElement> }) {
  const { aspectRatio = 'landscape', className, ...rest } = props;

  return (
    <div ref={ref} className={clsx(styles.media, ratioClasses(aspectRatio), className)} {...rest} />
  );
}
