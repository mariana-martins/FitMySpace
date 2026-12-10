'use client';

import { DS_ICONS, Icon } from '../Icon';
import styles from './Chip.module.css';
import clsx from 'clsx';

import type { MouseEvent, Ref } from 'react';

import type { ChipProps } from './Chip.types';

/* ---------------------------------------------------------------
 * Chip
 *
 * A toggle button for filters. The text never changes with the
 * state (MDN: a toggle's label stays the same); `aria-pressed`
 * carries the state, and a check mark plus a thicker edge show
 * it, so it never relies on colour alone. The check mark slides
 * in and out, so moving the selection from one chip to another
 * reads as one motion.
 *
 * The ref points to the <button>.
 * --------------------------------------------------------------- */

/**
 * The `Chip` component is a toggle button for filters: a native `<button>` with `aria-pressed`, pill-shaped, that people switch on and off. Its state is controlled by the parent through `selected` and `onSelectedChange`.
 *
 * ### Best Practices
 * - **Filters, not actions:** Use chips to narrow a list ("Bathroom", "Under €50"). For a one-off action, use a Button; for a static label, use a Badge.
 * - **Name the group:** Wrap related chips in an element with `role="group"` and an `aria-labelledby` that points to a visible heading or label, so screen readers say what the chips filter.
 * - **Keep the text:** The label must not change between states ("Bathroom", never "Remove Bathroom"); screen readers announce "pressed" instead.
 * - **Inside forms:** For a choice that is submitted with a form, use a Checkbox or radio buttons instead.
 * - **Show the result:** Update the list right away and say how many items match, e.g. in a live region near the results.
 *
 * ### Key Features
 * - **Native toggle** — `<button type="button" aria-pressed>`: Enter and Space work, and screen readers announce the state.
 * - **Brand at rest, filled when on** — a chip rests on a pale brand tint, so a row of filters carries the brand; the selected one takes the full brand fill with white text.
 * - **Not colour alone** — a selected chip gains a check mark and a 2px darker edge, drawn with an inset shadow so the layout never shifts.
 * - **Motion** — the mark that leaves shrinks, turns and fades; then the check mark is drawn in, short stroke first, while the chip widens around it, so moving the selection from one chip to another reads as one motion. The text changes colour in one step, when the fill is half way, so it never fades into it. With reduced motion everything changes at once.
 * - **2 sizes** — `sm` (32px) and `md` (40px), the Button heights, so chips and buttons line up.
 * - **Decorative icon** — `icon` is hidden from screen readers and swaps for the check mark while selected.
 * - **High contrast** — a selected chip uses the system highlight colours in Windows High Contrast.
 * - **Pass-through** — every other `<button>` prop (`onClick`, `disabled`, `name`, `aria-*`…) goes to the `<button>`; `ref` points to it.
 *
 * ### Patterns
 * - [Filter Bar](?path=/docs/design-system-patterns-page-sections-filter-bar--docs) — room filters, a sort order and a count, inline or in a dialog on a phone.
 * - [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — the whole page: search, filters, one summary line, the products and the pages.
 *
 * @summary Pressed/unpressed toggle button for filters, controlled by the parent.
 * @import import { Chip } from '@/components/design-system';
 */
export function Chip({ ref, ...props }: ChipProps & { ref?: Ref<HTMLButtonElement> }) {
  const {
    selected,
    onSelectedChange,
    size = 'md',
    icon,
    children,
    className,
    onClick,
    ...rest
  } = props;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) onSelectedChange?.(!selected);
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      className={clsx(styles.chip, styles[`size-${size}` as keyof typeof styles], className)}
      onClick={handleClick}
      {...rest}
    >
      {/* Both marks stay in the DOM, so the CSS can fade one into the other and, without an icon,
          grow the slot from nothing: the chip widens smoothly instead of jumping. */}
      <span className={clsx(styles['icon-slot'], !icon && styles.collapsible)}>
        {icon && (
          <Icon className={clsx(styles.icon, styles['leading-icon'])}>{DS_ICONS[icon].icon}</Icon>
        )}
        <Icon className={clsx(styles.icon, styles.check)}>{DS_ICONS.check.icon}</Icon>
      </span>
      {children}
    </button>
  );
}
