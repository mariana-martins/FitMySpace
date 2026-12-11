'use client';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import * as RadixRadioGroup from '@radix-ui/react-radio-group';
import { createContext, useContext, useId } from 'react';
import styles from './RadioGroup.module.css';
import { Label, Text } from '../Typography';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type { RadioGroupItemProps, RadioGroupProps, RadioGroupSize } from './RadioGroup.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * RadioGroup
 *
 * Built on Radix RadioGroup: a <div role="radiogroup"> holding one
 * <button role="radio"> per option. Radix handles the keyboard as
 * MDN describes (Tab enters on the checked option, arrows move and
 * check, Space checks) and, inside a <form>, a hidden native radio
 * per option so the value submits and resets with the form.
 *
 * DOM order is group label → options → hint → error, as in
 * SelectField. As in TextField, the error has no live region: forms
 * move focus to the first invalid field on submit.
 *
 * The group's ref points to the radiogroup <div>; each item's ref
 * points to its <button>.
 * --------------------------------------------------------------- */

/** The items size their label from the group, so the size is set once. */
const RadioGroupSizeContext = createContext<RadioGroupSize>('md');

/**
 * The `RadioGroup` component asks one question with a few mutually exclusive answers. It is built on Radix RadioGroup: a visible group `label`, one `RadioGroupItem` per option, an optional `hint` and an `error` message required whenever `invalid` is `true`, all linked for assistive technology.
 *
 * ### Best Practices
 * - **When to use:** Exactly one choice from 2 to about 5 options, all visible at once. For more options use a `Select`; for independent choices use Checkboxes; for an on/off setting use a single Checkbox.
 * - **Ask a question:** The group `label` names what is chosen ("Delivery"), and each option label answers it ("Express").
 * - **Order and default:** Order options logically (cheapest first, smallest first). Preselect a sensible default with `defaultValue` unless the choice must be deliberate; then add `required` and validate on submit.
 * - **Layout:** Keep options stacked (`vertical`). Use `horizontal` only for 2 or 3 short options, such as "Yes" and "No".
 * - **Errors:** Whenever `invalid` is `true`, pass an `error` that says how to fix it ("Choose how to receive the order"). Move focus to the group on submit.
 *
 * ### Key Features
 * - **Radix RadioGroup** — `role="radiogroup"` with one `<button role="radio">` per option. Tab enters on the checked option, the arrow keys move and check (skipping disabled options), and Space checks. Inside a `<form>`, hidden native radios submit `name` and the value and follow form reset.
 * - **State** — the Radix API, as in `Select`: `value` / `defaultValue` and `onValueChange`.
 * - **Labels** — the group is named by its visible label (`aria-labelledby`); each option has a real `<label for>`, and an optional `hint` per option is linked with `aria-describedby`.
 * - **Required and errors** — `aria-required` and `aria-invalid` sit on the group, as MDN asks. TypeScript enforces the `error` message, prefixed with a screen-reader-only "Error:".
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **Variants and sizes** — `primary` (brand) and `secondary` (neutral) checked colours, and 3 sizes, both shared with `Checkbox`.
 * - **Pass-through** — every other prop of Radix `RadioGroup.Root` (`name`, `required`, `disabled`, `defaultValue`…) goes to Radix; `ref` points to the group `<div>`.
 *
 * ### Patterns
 * - [Form Validation](?path=/docs/design-system-patterns-tasks-form-validation--docs) — field errors plus a summary at the top that links to each one.
 * - [Preferences](?path=/docs/design-system-patterns-tasks-preferences--docs) — settings that apply the moment they change, with a status line for each save.
 *
 * @summary One question with a few mutually exclusive answers, with label, hint, error.
 * @import import { RadioGroup } from '@/components/design-system';
 */
export function RadioGroup({ ref, ...props }: RadioGroupProps & { ref?: Ref<HTMLDivElement> }) {
  const {
    label,
    hint,
    variant = 'primary',
    size = 'md',
    orientation = 'vertical',
    invalid = false,
    error,
    id,
    required,
    disabled,
    className,
    children,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props;

  const generatedId = useId();
  const groupId = id ?? generatedId;
  const labelId = `${groupId}-label`;
  const hintId = `${groupId}-hint`;
  const errorId = `${groupId}-error`;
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
      <Label id={labelId} size={size} className={styles['group-label']}>
        {label}
        {required && (
          <span className={styles['required-marker']} aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <RadioGroupSizeContext.Provider value={size}>
        <RadixRadioGroup.Root
          ref={ref}
          id={groupId}
          className={styles.options}
          data-orientation={orientation}
          required={required}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-invalid={hasError || undefined}
          aria-describedby={joinIds(
            ariaDescribedBy,
            hint ? hintId : undefined,
            hasError ? errorId : undefined,
          )}
          {...rest}
        >
          {children}
        </RadixRadioGroup.Root>
      </RadioGroupSizeContext.Provider>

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

/* ---------------------------------------------------------------
 * RadioGroupItem
 *
 * The dot is always mounted (forceMount) and shown by the
 * indicator's data-state, so it can scale in and out.
 * --------------------------------------------------------------- */

/**
 * One answer of a `RadioGroup`: a radio with its visible `label` and an optional `hint` under it,
 * linked with `aria-describedby`. `value` is what the group reports when it is picked; `disabled`
 * greys out this one answer. It takes its size from the group. Every other prop goes to the radio
 * `<button>`; `ref` points to it.
 *
 * @import import { RadioGroupItem } from '@/components/design-system';
 */
export function RadioGroupItem({
  ref,
  ...props
}: RadioGroupItemProps & { ref?: Ref<HTMLButtonElement> }) {
  const { label, hint, id, className, 'aria-describedby': ariaDescribedBy, ...rest } = props;
  const size = useContext(RadioGroupSizeContext);

  const generatedId = useId();
  const radioId = id ?? generatedId;
  const hintId = `${radioId}-hint`;

  return (
    <div className={clsx(styles.item, className)}>
      <span className={styles.control}>
        <RadixRadioGroup.Item
          ref={ref}
          id={radioId}
          className={styles.radio}
          aria-describedby={joinIds(ariaDescribedBy, hint ? hintId : undefined)}
          {...rest}
        >
          <RadixRadioGroup.Indicator forceMount className={styles.dot} aria-hidden="true" />
        </RadixRadioGroup.Item>
      </span>

      <Label as="label" htmlFor={radioId} size={size} className={styles.label}>
        {label}
      </Label>

      {hint && (
        <Text as="p" size="sm" id={hintId} className={styles['item-hint']}>
          {hint}
        </Text>
      )}
    </div>
  );
}
