import { DS_ICONS, Icon } from '../Icon';
import styles from './Badge.module.css';
import clsx from 'clsx';

import type { BadgeProps } from './Badge.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Badge
 *
 * A short, static label for a status or category: "In stock",
 * "Bathroom", "New". Renders a <span> with no role, so screen
 * readers read it as plain text in the flow of its container.
 *
 * The ref points to the <span>.
 * --------------------------------------------------------------- */

/**
 * The `Badge` component is a short, static label for a status or category, such as "In stock", "Bathroom" or "New". It renders a `<span>` and is never interactive.
 *
 * ### Best Practices
 * - **Short text:** One or two words; long text belongs in a sentence. When the text comes from data, such as a store name, and does not fit, it wraps inside the badge (see Long Text in a Narrow Space).
 * - **Text carries the meaning:** Colour only reinforces it. "Out of stock" in red, never a red dot on its own.
 * - **Soft by default:** Use `soft` for categories, quiet statuses and any badge that repeats across cards. Keep `fill` for the one label per card or group that must stand out (see All Variants).
 * - **Not a button:** For something people click to filter or remove, use a button (a future Chip), not a Badge.
 * - **Counts need context:** A number such as "3" means nothing out of context. Write "3 new" or add visually hidden text.
 *
 * ### Key Features
 * - **6 variants** with the same names as Button, each in a `fill` and a `soft` appearance, all at 4.5:1 text contrast.
 * - **2 sizes** (`sm` 20px, `md` 24px) and **2 shapes** (`pill`, `rounded`).
 * - **Sized by its text** — it never stretches to fill a flex column or a grid cell, and never grows wider than its container.
 * - **Decorative icon** — `icon` is hidden from screen readers; the text names the badge.
 * - **High contrast** — in Windows High Contrast the fill disappears, so an outline keeps the shape visible.
 * - **Pass-through** — every other `<span>` prop (`id`, `aria-*`…) goes to the `<span>`; `ref` points to it.
 *
 * ### Patterns
 * - [Product Details](?path=/docs/design-system-patterns-page-sections-product-details--docs) — the top of a product page: name, labels, price, actions and measurements.
 * - [Store Offers](?path=/docs/design-system-patterns-page-sections-store-offers--docs) — the same product in several stores, cheapest first, each link naming its store.
 *
 * @summary Short static label for a status or category. Never interactive.
 * @import import { Badge } from '@/components/design-system';
 */
export function Badge({ ref, ...props }: BadgeProps & { ref?: Ref<HTMLSpanElement> }) {
  const {
    variant = 'primary',
    appearance = 'soft',
    size = 'md',
    shape = 'pill',
    icon,
    children,
    className,
    ...rest
  } = props;

  return (
    <span
      ref={ref}
      className={clsx(
        styles.badge,
        styles[`${appearance}-${variant}` as keyof typeof styles],
        styles[`size-${size}` as keyof typeof styles],
        styles[`shape-${shape}` as keyof typeof styles],
        className,
      )}
      {...rest}
    >
      {icon && <Icon className={styles.icon}>{DS_ICONS[icon].icon}</Icon>}
      {children}
    </span>
  );
}
