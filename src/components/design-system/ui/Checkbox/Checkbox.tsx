'use client';

import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { Label, Text } from '../Typography';
import styles from './Checkbox.module.css';
import { DS_ICONS, Icon } from '../Icon';
import { useId } from 'react';
import clsx from 'clsx';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import type { CheckboxProps } from './Checkbox.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Checkbox
 *
 * Built on Radix Checkbox: a <button role="checkbox"> drawn as the
 * box, with aria-checked "true", "false" or "mixed". Radix handles
 * the Space key (Enter does nothing, as on a native checkbox) and,
 * inside a <form>, renders a hidden native checkbox after the
 * button so the value submits and resets with the form.
 *
 * The check and mixed marks are both always mounted (forceMount) and
 * shown by the indicator's data-state, so they can fade in and out.
 *
 * DOM order is box → label → hint → error, so the hint is read
 * before the error. As in TextField, the error has no live region:
 * forms move focus to the first invalid field on submit.
 *
 * The ref points to the <button>.
 * --------------------------------------------------------------- */

/**
 * The `Checkbox` component is built on Radix Checkbox, with a visible `label`, an optional `hint` and an `error` message required whenever `invalid` is `true`, all linked for assistive technology.
 *
 * ### Best Practices
 * - **Independent choices:** Use checkboxes when people can pick any number of options, including none. For exactly one choice from a list, use radio buttons; for a setting that applies at once, use a switch.
 * - **Group related boxes:** Wrap them in a `<fieldset>` whose `<legend>` asks the question ("Features"), so screen readers read it before each option.
 * - **Colour:** Keep the default `primary` (brand) colour. Use `secondary` (neutral) where many boxes sit together, such as a long filter list, so the brand colour stays for the main actions. Use one variant per group.
 * - **Short, positive labels:** "Waterproof", not "Not waterproof". Clicking the label toggles the box, so it doubles as a larger target.
 * - **Select all:** Set `checked="indeterminate"` on the parent box when only some children are checked, and recompute it on every change.
 * - **Errors:** Whenever `invalid` is `true`, pass an `error` message that says how to fix it ("Accept the terms to place the order"). Validate on submit and move focus to the box.
 *
 * ### Key Features
 * - **Radix Checkbox** — a `<button role="checkbox">` with `aria-checked` true, false or "mixed". Space toggles it and Enter does nothing, as on a native checkbox. Inside a `<form>`, a hidden native checkbox submits `name` and `value` and follows form reset.
 * - **Variants** — `primary` (brand) and `secondary` (neutral) colour the checked and mixed box, with the same names as `Button`.
 * - **Label** — a real `<label for>` built from the Typography `Label`, scaled with the box size.
 * - **Descriptions** — `aria-describedby` points to the hint, then the error.
 * - **Errors** — TypeScript enforces a required `error` message whenever `invalid` is `true`. Sets `aria-invalid` and prefixes the message with a screen-reader-only "Error:".
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **State** — the Radix API, as in `Select`: `checked` / `defaultChecked` take `true`, `false` or `"indeterminate"`, and `onCheckedChange` receives the new state.
 * - **Pass-through** — every other prop (`name`, `value`, `id`, `aria-*`…) goes to the Radix root; `ref` points to the `<button>`.
 *
 * ### Patterns
 * - [Form Validation](?path=/docs/design-system-patterns-tasks-form-validation--docs) — field errors plus a summary at the top that links to each one.
 *
 * @summary One independent on/off choice in a form, with label, hint and error.
 * @import import { Checkbox } from '@/components/design-system';
 */
export function Checkbox({ ref, ...props }: CheckboxProps & { ref?: Ref<HTMLButtonElement> }) {
  const {
    label,
    hint,
    variant = 'primary',
    size = 'md',
    invalid = false,
    error,
    id,
    required,
    disabled,
    className,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props;

  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const hintId = `${checkboxId}-hint`;
  const errorId = `${checkboxId}-error`;
  const hasError = Boolean(invalid && error && error.trim().length > 0);

  return (
    <div
      className={clsx(
        styles.root,
        styles[`variant-${variant}` as keyof typeof styles],
        styles[`size-${size}` as keyof typeof styles],
        className,
      )}
      data-disabled={disabled || undefined}
      data-invalid={hasError || undefined}
    >
      <span className={styles.control}>
        <RadixCheckbox.Root
          ref={ref}
          id={checkboxId}
          className={styles.box}
          required={required}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={joinIds(
            ariaDescribedBy,
            hint ? hintId : undefined,
            hasError ? errorId : undefined,
          )}
          {...rest}
        >
          <RadixCheckbox.Indicator forceMount className={styles.mark} aria-hidden="true">
            <Icon className={styles['check-icon']}>{DS_ICONS.check.icon}</Icon>
            <Icon className={styles['mixed-icon']}>{DS_ICONS.minus.icon}</Icon>
          </RadixCheckbox.Indicator>
        </RadixCheckbox.Root>
      </span>

      <Label as="label" htmlFor={checkboxId} size={size} className={styles.label}>
        {label}
        {required && (
          <span className={styles['required-marker']} aria-hidden="true">
            *
          </span>
        )}
      </Label>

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
