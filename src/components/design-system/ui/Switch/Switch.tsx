'use client';

import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import * as RadixSwitch from '@radix-ui/react-switch';
import { Label, Text } from '../Typography';
import styles from './Switch.module.css';
import { DS_ICONS, Icon } from '../Icon';
import { useId } from 'react';
import clsx from 'clsx';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import type { SwitchProps } from './Switch.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Switch
 *
 * Built on Radix Switch: a <button role="switch"> drawn as the
 * track, with aria-checked "true" or "false" and a decorative thumb
 * inside it. Space toggles it, as the WAI-ARIA switch pattern asks;
 * Enter does too, because Radix draws it as a <button>. Inside a
 * <form>, once hydrated, Radix renders a hidden native checkbox after
 * the button so the value submits and resets with the form.
 *
 * The state reads from the side the knob sits on and from the knob's
 * own colour, so it never rests on the track colour alone.
 *
 * DOM order is track → label → hint → error, so the hint is read
 * before the error. As in TextField, the error has no live region:
 * a switch applies its setting at once, and forms move focus to the
 * first invalid field on submit.
 *
 * The ref points to the <button>.
 * --------------------------------------------------------------- */

/**
 * The `Switch` component is built on Radix Switch, with a visible `label`, an optional `hint` and an `error` message required whenever `invalid` is `true`, all linked for assistive technology. It represents **one setting that takes effect the moment it is flipped**.
 *
 * ### Best Practices
 * - **Immediate settings only:** A switch says "this is on now". Where the change only applies once the form is submitted, or where the option is one of several independent choices, use `Checkbox` instead.
 * - **Name the setting, not the state:** "Notifications", not "Enable notifications?". Screen readers announce the state themselves ("on", "off"), so a label that repeats it reads as "Enable notifications, on".
 * - **Group related switches:** Wrap them in a `<fieldset>` whose `<legend>` names the group ("Notifications"), so screen readers read it before each switch.
 * - **Colour:** Keep the default `primary` (brand) colour. Use `secondary` (neutral) where many switches sit together, so the brand colour stays for the main actions. Use one variant per group.
 * - **Explain what it changes:** The `hint` is where "One email a week, at most" belongs, next to the switch that turns it on.
 * - **Errors:** Whenever `invalid` is `true`, pass an `error` message that says how to fix it ("Confirm your email address to receive notifications").
 *
 * ### Key Features
 * - **Radix Switch** — a `<button role="switch">` with `aria-checked` true or false. Space and Enter both toggle it. Once the page is hydrated, Radix adds a hidden native checkbox inside a `<form>`, so `name` and `value` submit and follow form reset; without JavaScript the switch does not submit.
 * - **State in the shape** — the knob sits left for off and right for on, and it changes colour with the track, so the state never rests on colour alone.
 * - **Variants** — `primary` (brand) and `secondary` (neutral) colour the checked track, with the same names as `Button` and `Checkbox`.
 * - **Sizes** — `sm`, `md`, `lg` track and knob sizes next to the `Label` lg / md / sm, with the shared focus ring.
 * - **Descriptions** — `aria-describedby` points to the hint, then the error.
 * - **Errors** — TypeScript enforces a required `error` message whenever `invalid` is `true`. Sets `aria-invalid` and prefixes the message with a screen-reader-only "Error:".
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **State** — the Radix API: `checked` / `defaultChecked` take a boolean and `onCheckedChange` receives the new one. A switch has no mixed state, so unlike `Checkbox` there is no `"indeterminate"`.
 * - **Pass-through** — every other prop (`name`, `value`, `id`, `aria-*`…) goes to the Radix root; `ref` points to the `<button>`.
 *
 * ### Patterns
 * - [Preferences](?path=/docs/design-system-patterns-tasks-preferences--docs) — settings that apply the moment they change, with a status line for each save.
 *
 * @summary One setting that takes effect the moment it is flipped.
 * @import import { Switch } from '@/components/design-system';
 */
export function Switch({ ref, ...props }: SwitchProps & { ref?: Ref<HTMLButtonElement> }) {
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
  const switchId = id ?? generatedId;
  const hintId = `${switchId}-hint`;
  const errorId = `${switchId}-error`;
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
        <RadixSwitch.Root
          ref={ref}
          id={switchId}
          className={styles.track}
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
          <RadixSwitch.Thumb className={styles.thumb} aria-hidden="true" />
        </RadixSwitch.Root>
      </span>

      <Label as="label" htmlFor={switchId} size={size} className={styles.label}>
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
