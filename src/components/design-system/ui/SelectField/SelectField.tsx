'use client';

import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import styles from './SelectField.module.css';
import { Label, Text } from '../Typography';
import { DS_ICONS, Icon } from '../Icon';
import { Select } from '../Select';
import { useId } from 'react';
import clsx from 'clsx';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import type { SelectFieldProps } from './SelectField.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * SelectField
 *
 * Label + Select + hint + error, wired for assistive technology.
 *
 * DOM order is label → select → hint → error, so the hint is read
 * before the error. As in TextField, the error has no live region:
 * forms move focus to the first invalid field on submit.
 *
 * The ref points to the trigger <button>.
 * --------------------------------------------------------------- */

/**
 * The `SelectField` component is the default single-choice form field: a visible `label`, the `Select`, an optional `hint` and an `error` message required whenever `invalid` is `true`, all linked for assistive technology.
 *
 * ### Best Practices
 * - **Always label:** The label stays visible. Never use the placeholder as the label.
 * - **Required fields:** Explain the asterisk once above the first field. Give a required field a `placeholder` so it starts empty and the person makes a real choice.
 * - **Hints:** Use them for context ("Shows products made for this room"), not to repeat the label.
 * - **Errors:** Whenever `invalid` is `true`, pass an `error` that says how to fix it ("Choose the room the product is for"). Validate on submit and move focus to the first invalid field.
 * - **Groups:** Use `SelectGroup label` to split a long list into named sections.
 * - **Options:** The children are `SelectItem` rows (and `SelectGroup` sections), the parts of `Select`, imported from `@/components/design-system` with the field.
 *
 * ### Key Features
 * - **Label** — a real `<label for>` built from the Typography `Label`, scaled with the field size.
 * - **Descriptions** — `aria-describedby` points to the hint, then the error.
 * - **Errors** — TypeScript enforces a required `error` message whenever `invalid` is `true`. Sets `aria-invalid` and prefixes the message with a screen-reader-only "Error:".
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **Required** — `required` sets `aria-required`, shows a decorative asterisk and, inside a form, makes the hidden native select validate the value.
 * - **Form reset** — uncontrolled, the field goes back to its `defaultValue` (or the placeholder) when its form resets. Controlled, the app clears it by setting `value` to `""`, which shows the placeholder again.
 * - **Pass-through** — every other prop (`name`, `value`, `onValueChange`, the `SelectItem` children…) goes to the `Select`; `ref` points to the trigger `<button>`.
 *
 * ### Patterns
 * - [Form Validation](?path=/docs/design-system-patterns-tasks-form-validation--docs) — field errors plus a summary at the top that links to each one.
 * - [Preferences](?path=/docs/design-system-patterns-tasks-preferences--docs) — settings that apply the moment they change, with a status line for each save.
 * - [Fit Check](?path=/docs/design-system-patterns-page-sections-fit-check--docs) — compares a product with a saved space and says whether it fits, and why.
 *
 * @summary Single-choice form field: label, Select, hint and error, all linked.
 * @import import { SelectField } from '@/components/design-system';
 */
export function SelectField({
  ref,
  ...props
}: SelectFieldProps & { ref?: Ref<HTMLButtonElement> }) {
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
    selectClassName,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props;

  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = `${selectId}-hint`;
  const errorId = `${selectId}-error`;
  const hasError = Boolean(invalid && error && error.trim().length > 0);

  return (
    <div
      className={clsx(styles.root, className)}
      data-disabled={disabled || undefined}
      data-invalid={hasError || undefined}
    >
      <Label as="label" htmlFor={selectId} size={size} className={styles.label}>
        {label}
        {required && (
          <span className={styles['required-marker']} aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <Select
        ref={ref}
        id={selectId}
        size={size}
        required={required}
        disabled={disabled}
        invalid={hasError}
        className={selectClassName}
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
