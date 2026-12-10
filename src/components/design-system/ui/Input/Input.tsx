'use client';

import type { MouseEvent, Ref } from 'react';
import { DS_ICONS, Icon } from '../Icon';
import styles from './Input.module.css';
import { useId, useRef } from 'react';
import clsx from 'clsx';

import type { InputProps } from './Input.types';
import { joinIds } from '../../utils';

/* ---------------------------------------------------------------
 * Input
 *
 * Renders a native <input> inside a wrapper that draws the visible
 * box. The wrapper carries the border, halo and adornments (icons,
 * unit, end action), so the native input stays unstyled and fully native:
 * autofill, IME, spellcheck and mobile keyboards keep working.
 *
 * The ref points to the <input>, not the wrapper.
 * --------------------------------------------------------------- */

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

/**
 * The `Input` component is the bare text field: the box, its states and its adornments. It has **no visible label** of its own and is driven by the tier-3 `input` component tokens. Every example below gives it one, because a form control always needs a visible label.
 *
 * ### Best Practices
 * - **Form fields:** Use `TextField` instead. It adds the visible label, hint and error message and wires them for assistive technology.
 * - **Standalone use:** Use `Input` directly only for layouts `TextField` does not cover, and still tie it to visible text: a `<Label as="label" htmlFor>` or `aria-labelledby` pointing at a visible heading. Never rely on `aria-label` or the placeholder alone: the placeholder disappears once people type.
 * - **Errors:** Always pair `invalid` with a visible message linked through `aria-describedby`. Colour alone never conveys the error.
 * - **Input type:** Pick the right `type`, `inputMode` and `autoComplete` so mobile keyboards and autofill help the user.
 * - **Numbers:** For measurements and other numbers, keep the default text type and set `inputMode="decimal"` (or `"numeric"`). Avoid `type="number"`: it accepts letters such as "e", changes the value on mouse scroll and returns an empty value when the input is invalid.
 *
 * ### Key Features
 * - **3 sizes** (`sm` 40px, `md` 48px, `lg` 56px) with token-driven height, padding, font and icon sizing.
 * - **Focus** — the border turns sage, thickens and gains a soft halo, so the change is visible without relying on colour alone.
 * - **States** — `invalid`, `disabled` and `readOnly`, all mapped to native attributes.
 * - **Adornments** — decorative `iconStart` / `iconEnd`, a `unit` suffix (e.g. `cm`) that is also announced to screen readers, and an interactive `endAction` slot.
 * - **Native first** — the real `<input>` keeps autofill, mobile keyboards and spellcheck; `ref` points to it.
 * - **Pass-through** — every other `<input>` prop (`name`, `type`, `value`, `onChange`, `autoComplete`, `disabled`…) goes to the `<input>`; `ref` points to it.
 *
 * @summary Bare text input with no label of its own; in forms use TextField.
 * @import import { Input } from '@/components/design-system';
 */
export function Input({ ref, ...props }: InputProps & { ref?: Ref<HTMLInputElement> }) {
  const {
    size = 'md',
    invalid = false,
    iconStart,
    iconEnd,
    unit,
    endAction,
    className,
    disabled,
    readOnly,
    type = 'text',
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  } = props;

  const unitId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setInputRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    assignRef(ref, node);
  };

  const actionRef = useRef<HTMLSpanElement | null>(null);

  const handleFieldMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    const isOnInput = event.target === inputRef.current;
    const isOnAction = actionRef.current?.contains(event.target as Node) ?? false;
    if (disabled || isOnInput || isOnAction) return;
    event.preventDefault();
    inputRef.current?.focus();
  };

  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true';

  return (
    /*
     * role="presentation": the wrapper's mouse handler is a pointer convenience only.
     * Keyboard and assistive-technology users interact with the native <input> directly.
     */
    <div
      role="presentation"
      className={clsx(styles.field, styles[`size-${size}` as keyof typeof styles], className)}
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      onMouseDown={handleFieldMouseDown}
    >
      {iconStart && <Icon className={styles.icon}>{DS_ICONS[iconStart].icon}</Icon>}

      <input
        ref={setInputRef}
        type={type}
        className={styles.input}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={isInvalid || undefined}
        aria-describedby={joinIds(ariaDescribedBy, unit ? unitId : undefined)}
        {...rest}
      />

      {iconEnd && <Icon className={styles.icon}>{DS_ICONS[iconEnd].icon}</Icon>}

      {unit && (
        <span id={unitId} className={styles.unit}>
          {unit}
        </span>
      )}

      {endAction && (
        <span ref={actionRef} className={styles.action}>
          {endAction}
        </span>
      )}
    </div>
  );
}
