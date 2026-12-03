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
