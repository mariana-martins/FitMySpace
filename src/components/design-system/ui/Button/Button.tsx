'use client';

import { Slot, Slottable } from '@radix-ui/react-slot';
import styles from './Button.module.css';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type { ButtonProps } from './Button.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Button
 * --------------------------------------------------------------- */

/**
 * The `Button` component is the primary interactive element used for actions and links. It is fully accessible and driven by our design system's tier-3 component tokens.
 *
 * ### Best Practices
 * - **Primary Actions:** Use the `primary` variant for the main action on a page. Only one primary button should be visible at a time.
 * - **Secondary Actions:** Use `secondary` or `outline` appearances for alternative actions.
 * - **Low-emphasis Actions:** Use the `ghost` appearance for tertiary actions and for controls inside other components, such as a "Show password" button in an `Input`.
 * - **Destructive Actions:** Use the `error` variant for irreversible actions like deletions.
 * - **Icon-only Buttons:** Always provide an `aria-label` when using a button without text to ensure screen reader support.
 *
 * ### Key Features
 * - **6 colour variants** (`primary`, `secondary`, `error`, `success`, `warning`, `information`) × **3 appearances** (`fill`, `outline`, `ghost`).
 * - **4 sizes** (`xs` 32px, `sm` 40px, `md` 48px, `lg` 56px), the same heights as the Input sizes, with token-driven padding, font, gap, and icon sizing.
 * - **Icon support** — leading or trailing icons via the `icon` prop.
 * - **Icon-only mode** — TypeScript enforces `aria-label` when `children` is omitted.
 * - **`asChild` pattern** — renders as any child element (e.g. `<a>`, Next.js `<Link>`) via Radix `Slot`.
 * - **Long labels wrap** — a label wider than its container breaks onto balanced lines instead of overflowing; one that fits stays on a single line.
 * - **Keyboard accessible** — `:focus-visible` ring, native `<button>` semantics, and `scale(0.96)` on press.
 * - **Pass-through** — every other `<button>` prop (`onClick`, `disabled`, `name`, `form`, `aria-*`…) goes to the `<button>`, or to the child with `asChild`; `ref` points to it.
 *
 * ### Patterns
 * - [Product Details](?path=/docs/design-system-patterns-page-sections-product-details--docs) — the top of a product page: name, labels, price, actions and measurements.
 *
 * @summary Clickable action, or a link drawn as a button through asChild.
 * @import import { Button } from '@/components/design-system';
 */
export function Button({ ref, ...props }: ButtonProps & { ref?: Ref<HTMLButtonElement> }) {
  const {
    variant = 'primary',
    appearance = 'fill',
    size = 'md',
    icon,
    iconPosition = 'start',
    asChild = false,
    type = 'button',
    disabled,
    className,
    children,
    onClick,
    onAuxClick,
    ...rest
  } = props;

  const isIconOnly = !children && !!icon;

  const variantClass = styles[`${appearance}-${variant}` as keyof typeof styles];
  const sizeClass = styles[`size-${size}` as keyof typeof styles];

  const composedClassName = clsx(
    styles.button,
    variantClass,
    sizeClass,
    isIconOnly && styles['icon-only'],
    className,
  );

  const iconElement = icon ? <Icon className={styles.icon}>{DS_ICONS[icon].icon}</Icon> : null;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    if (onClick) {
      onClick(event);
    }
  };

  /*
   * Middle click (auxclick) opens a link in a new tab without firing `click`,
   * so a disabled `asChild` link must block it separately.
   */
  const handleAuxClick = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onAuxClick?.(event);
  };

  const sharedProps = {
    ref,
    className: composedClassName,
    onClick: handleClick,
    onAuxClick: handleAuxClick,
    ...rest,
  };

  /*
   * When asChild is true, Radix Slot replaces the wrapper element
   * with the child element (e.g. <a>), merging all props/classes.
   * Slottable marks which part of children is the "slot target".
   */
  if (asChild) {
    return (
      <Slot
        {...sharedProps}
        aria-disabled={disabled ? true : undefined}
        tabIndex={disabled ? -1 : undefined}
      >
        {iconElement && iconPosition === 'start' && iconElement}
        <Slottable>{children}</Slottable>
        {iconElement && iconPosition === 'end' && iconElement}
      </Slot>
    );
  }

  return (
    <button {...sharedProps} type={type} disabled={disabled}>
      {iconElement && iconPosition === 'start' && iconElement}
      {children}
      {iconElement && iconPosition === 'end' && iconElement}
    </button>
  );
}
