'use client';

import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import styles from './TextField.module.css';
import { Label, Text } from '../Typography';
import { DS_ICONS, Icon } from '../Icon';
import { Input } from '../Input';
import { useId } from 'react';
import clsx from 'clsx';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import type { TextFieldProps } from './TextField.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * TextField
 *
 * Label + Input + hint + error, wired for assistive technology.
 *
 * DOM order is label → input → hint → error, so the hint is read
 * before the error. The error has no live region on purpose: forms
 * should move focus to the first invalid field (or an error summary)
 * on submit, and a live region would announce the message twice.
 *
 * The ref points to the <input>.
 * --------------------------------------------------------------- */

/**
 * The `TextField` component is the default form field: a visible `label`, the `Input`, an optional `hint` and an `error` message required whenever `invalid` is `true`, all linked for assistive technology.
 *
 * ### Best Practices
 * - **Always label:** The label stays visible. Never use the placeholder as the label.
 * - **Required fields:** When a form marks fields with the asterisk, explain it once above the first field: "Fields marked with an asterisk (*) are required." The asterisk is hidden from screen readers, which announce the native `required` instead.
 * - **Hints:** Use them for format and context ("Measure wall to wall"), not to repeat the label.
 * - **Errors:** Whenever `invalid` is `true`, pass a descriptive `error` message that names the field and says how to fix it — "Enter the room width in centimetres", not "Invalid value". Set it after validation, not while the user is still typing.
 * - **Validation:** Validate on submit, then move focus to the first invalid field. Add `noValidate` to the `<form>` so the browser's own bubbles do not appear.
 * - **Input type:** Use the right `type` and `autoComplete` (`email`, `tel`, `given-name`…) so mobile keyboards and autofill help the user.
 * - **Numbers:** For measurements, keep the default text type and set `inputMode="decimal"`. Avoid `type="number"`: it accepts letters such as "e", changes the value on mouse scroll and returns an empty value when the input is invalid.
 *
 * ### Key Features
 * - **Label** — a real `<label for>` built from the Typography `Label` (powered by Radix `Label`), scaled with the field size.
 * - **Descriptions** — `aria-describedby` points to the hint, then the error, then the unit, read in that order.
 * - **Errors** — TypeScript enforces a required `error` message whenever `invalid` is `true`. Sets `aria-invalid` and prefixes the message with a screen-reader-only "Error:". No live region, because focus moves to the field on submit.
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **Required** — `required` sets the native attribute and shows a decorative asterisk.
 * - **Pass-through** — every other prop (`name`, `type`, `onChange`, `unit`, icons…) goes to the `Input`; `ref` points to the `<input>`.
 *
 * ### Patterns
 * - [Form Validation](?path=/docs/design-system-patterns-tasks-form-validation--docs) — field errors plus a summary at the top that links to each one.
 *
 * @summary Default text form field: label, Input, hint and error, all linked.
 * @import import { TextField } from '@/components/design-system';
 */
export function TextField({ ref, ...props }: TextFieldProps & { ref?: Ref<HTMLInputElement> }) {
  const {
    label,
    hint,
    invalid = false,
    error,
    id,
    size = 'md',
    required,
    disabled,
    className,
    inputClassName,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props;

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(invalid && error && error.trim().length > 0);

  return (
    <div
      className={clsx(styles.root, className)}
      data-disabled={disabled || undefined}
      data-invalid={hasError || undefined}
    >
      <Label as="label" htmlFor={inputId} size={size} className={styles.label}>
        {label}
        {required && (
          <span className={styles['required-marker']} aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <Input
        ref={ref}
        id={inputId}
        size={size}
        required={required}
        disabled={disabled}
        invalid={hasError}
        className={inputClassName}
        aria-describedby={joinIds(
          ariaDescribedBy,
          hint ? hintId : undefined,
          hasError ? errorId : undefined,
        )}
        {...rest}
      />

      {hint && (
        <Text as="p" size="sm" id={hintId} className={styles.hint}>
          {hint}
        </Text>
      )}

      {hasError && (
        <p className={styles.error}>
          <Icon className={styles['error-icon']}>{DS_ICONS[UTILITY_VARIANT_ICONS.error].icon}</Icon>
          <span id={errorId}>
            <VisuallyHidden>{`${UTILITY_VARIANT_LABELS.error}: `}</VisuallyHidden>
            {error}
          </span>
        </p>
      )}
    </div>
  );
}
