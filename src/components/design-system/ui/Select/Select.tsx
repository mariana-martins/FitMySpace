'use client';

import * as RadixSelect from '@radix-ui/react-select';
import styles from './Select.module.css';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type { SelectGroupProps, SelectItemProps, SelectProps } from './Select.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Select
 *
 * Built on Radix Select. The trigger is a <button role="combobox">
 * drawn as the Input box; the list opens in a portal below it
 * (position "popper"), as wide as the trigger. Radix handles the
 * keyboard (arrows, Home/End, type-ahead, Escape), focus and the
 * hidden native <select> that submits the value inside a <form>.
 *
 * The ref points to the trigger <button>.
 * --------------------------------------------------------------- */

// Gap between trigger and list: 4px, the semantic gap.xs, as Radix takes a number.
const LIST_OFFSET_PX = 4;

function sizeClass(size: SelectProps['size']) {
  return styles[`size-${size ?? 'md'}` as keyof typeof styles];
}

/**
 * The `Select` component is the bare single-choice field, built on Radix Select: a trigger drawn as the field box, with a chevron and an optional start icon, and a styled list of `SelectItem` options. It has no label of its own; for form fields use `SelectField`. Every example below gives it one, because a form control always needs a visible label.
 *
 * ### Best Practices
 * - **Visible label:** Use `SelectField` for form fields. Use the bare `Select` only for layouts it does not cover, such as an inline "Sort by", and still tie it to visible text: a `<Label as="label" htmlFor>` or `aria-labelledby` pointing at a visible heading. Never rely on `aria-label` or the placeholder alone: the placeholder disappears once an option is chosen.
 * - **When to use:** One choice from about 5 to 15 options. For 2 to 4 options, radio buttons show every choice at once; for very long lists, a searchable field works better.
 * - **Placeholder:** Use `placeholder` for the prompt ("Choose a store"). It is not an option and cannot be picked again, so a filter that can mean "everything" needs an explicit "All stores" item.
 * - **Short options:** Keep option text short and sorted in a predictable order (alphabetical, or by size).
 * - **No multiple:** For several choices, use Checkboxes or Chips; `multiple` is not supported.
 *
 * ### Key Features
 * - **Radix Select** — arrows, Home/End, type-ahead and Escape work in the list; focus returns to the trigger, and a hidden native `<select>` submits the value inside a `<form>` and follows form reset (back to `defaultValue`, or the placeholder). A controlled select returns to its placeholder when `value` is `""`.
 * - **Styled list** — the list opens below the trigger, as wide as it, with a check mark on the chosen option and a pale brand highlight.
 * - **Same box as Input** — border, focus halo, sizes (40/48/56px) and colours match `Input`, so the two line up in a form.
 * - **Width from its parent** — like a native `<select>`, it has no width of its own: a field column or a grid cell that stretches its children makes it fill the space, and anywhere else it is as wide as its value. Give it a width (a class, or the column it sits in) when its options differ in length, so it does not change size on each choice (see Width in a Layout).
 * - **Placeholder** — shown in the placeholder colour until a value is chosen.
 * - **Decorative icons** — the chevron and `iconStart` are hidden from screen readers.
 * - **Pass-through** — state props (`value`, `onValueChange`, `name`, `required`…) go to the Radix root and the rest (`id`, `aria-*`…) to the trigger; `ref` points to the trigger `<button>`.
 *
 * ### Patterns
 * - [Filter Bar](?path=/docs/design-system-patterns-page-sections-filter-bar--docs) — room filters, a sort order and a count, inline or in a dialog on a phone.
 *
 * @summary Bare single-choice dropdown with no label of its own; in forms use SelectField.
 * @import import { Select } from '@/components/design-system';
 */
export function Select({ ref, ...props }: SelectProps & { ref?: Ref<HTMLButtonElement> }) {
  const {
    size = 'md',
    invalid = false,
    placeholder,
    iconStart,
    children,
    className,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    name,
    required,
    disabled,
    autoComplete,
    form,
    'aria-invalid': ariaInvalid,
    ...triggerProps
  } = props;

  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true';

  return (
    <RadixSelect.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      name={name}
      required={required}
      disabled={disabled}
      autoComplete={autoComplete}
      form={form}
    >
      <RadixSelect.Trigger
        ref={ref}
        className={clsx(styles.trigger, sizeClass(size), className)}
        aria-invalid={isInvalid || undefined}
        data-invalid={isInvalid || undefined}
        {...triggerProps}
      >
        {iconStart && <Icon className={styles.icon}>{DS_ICONS[iconStart].icon}</Icon>}
        <span className={styles.value}>
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        {/* Radix's own icon slot sizes the box through `--icon-size`; `Icon` inherits it. */}
        <RadixSelect.Icon className={clsx(styles.icon, styles.chevron)}>
          <Icon>{DS_ICONS['chevron-down'].icon}</Icon>
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      <RadixSelect.Portal>
        <RadixSelect.Content
          className={clsx(styles.content, sizeClass(size))}
          position="popper"
          sideOffset={LIST_OFFSET_PX}
        >
          <RadixSelect.ScrollUpButton className={styles['scroll-button']}>
            <Icon>{DS_ICONS['chevron-up'].icon}</Icon>
          </RadixSelect.ScrollUpButton>
          <RadixSelect.Viewport className={styles.viewport}>{children}</RadixSelect.Viewport>
          <RadixSelect.ScrollDownButton className={styles['scroll-button']}>
            <Icon>{DS_ICONS['chevron-down'].icon}</Icon>
          </RadixSelect.ScrollDownButton>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

/* ---------------------------------------------------------------
 * SelectItem — one option, with a check mark when chosen
 * --------------------------------------------------------------- */

/**
 * One option in the list, inside `Select` or `SelectGroup`, with a check mark when chosen. `value`
 * is what the select reports and submits; `children` is the visible text, which the trigger shows
 * once it is picked; `disabled` greys it out. Every other prop goes to the option `<div>`; `ref`
 * points to it.
 *
 * @import import { SelectItem } from '@/components/design-system';
 */
export function SelectItem({
  children,
  className,
  ref,
  ...itemProps
}: SelectItemProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <RadixSelect.Item ref={ref} className={clsx(styles.item, className)} {...itemProps}>
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
      <RadixSelect.ItemIndicator className={styles.indicator}>
        <Icon>{DS_ICONS.check.icon}</Icon>
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  );
}

/* ---------------------------------------------------------------
 * SelectGroup — options under a visible heading
 * --------------------------------------------------------------- */

/**
 * Options under a visible heading, inside `Select`: `label` is the heading, `children` the
 * `SelectItem`s. Every other prop goes to the group `<div>`; `ref` points to it.
 *
 * @import import { SelectGroup } from '@/components/design-system';
 */
export function SelectGroup({
  label,
  children,
  className,
  ref,
  ...groupProps
}: SelectGroupProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <RadixSelect.Group ref={ref} className={clsx(styles.group, className)} {...groupProps}>
      <RadixSelect.Label className={styles['group-label']}>{label}</RadixSelect.Label>
      {children}
    </RadixSelect.Group>
  );
}
