import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import styles from './TextareaField.module.css';
import { Label, Text } from '../Typography';
import { DS_ICONS, Icon } from '../Icon';
import { Textarea } from '../Textarea';
import { useId } from 'react';
import clsx from 'clsx';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import type { TextareaFieldProps } from './TextareaField.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * TextareaField
 *
 * Label + Textarea + hint + error, wired for assistive technology.
 *
 * DOM order is label → textarea → hint → error, so the hint is read
 * before the error. The error has no live region on purpose: forms
 * should move focus to the first invalid field (or an error summary)
 * on submit, and a live region would announce the message twice.
 *
 * No 'use client': useId works in Server Components, and Textarea has
 * no hooks, so the whole field renders on the server.
 *
 * The ref points to the <textarea>.
 * --------------------------------------------------------------- */

/**
 * The `TextareaField` component is a `Textarea` with its label, hint and error message wired together for assistive technology: the label is a real `<label for>`, `aria-describedby` points at the hint and then the error, and `aria-invalid` is set when the value is wrong.
 *
 * ### Best Practices
 * - **Always use it for a labelled multi-line field:** `Textarea` on its own has no label. If the label, hint and error are not linked, the field fails WCAG 1.3.1 and 3.3.1.
 * - **One line, one field:** use `TextField` for anything that fits on a line. A multi-line box asks for an answer in sentences: delivery instructions, assembly notes, a room description.
 * - **Say what good looks like:** the `hint` is where the limit, the audience or the format belongs ("Up to 280 characters", "Shown to the assembly team").
 * - **Errors:** whenever `invalid` is `true`, pass an `error` message that names the field and says how to fix it. Validate on submit and move focus to the field.
 * - **Required fields:** pass `required` and say once above the form that an asterisk (*) marks a required field.
 *
 * ### Key Features
 * - **Composed, not configured** — `Label` + `Textarea` + hint + error, using the same box, sizes and states as `TextField`.
 * - **Sizes** — `sm`, `md`, `lg` drive the field and the label together, so they never drift apart.
 * - **Descriptions** — `aria-describedby` points to the hint, then the error, so a screen reader reads them in that order.
 * - **Errors** — TypeScript enforces a required `error` message whenever `invalid` is `true`. The message gets an icon, a screen-reader-only "Error:" prefix, and `aria-invalid` on the field.
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **Pass-through** — every other prop (`name`, `rows`, `maxLength`, `required`, `defaultValue`…) goes to the native `<textarea>`; `ref` points to it.
 *
 * ### Patterns
 * - [Form Validation](?path=/docs/design-system-patterns-tasks-form-validation--docs) — field errors plus a summary at the top that links to each one.
 *
 * @summary Multi-line form field: label, Textarea, hint and error, all linked.
 * @import import { TextareaField } from '@/components/design-system';
 */
export function TextareaField({
  ref,
  ...props
}: TextareaFieldProps & { ref?: Ref<HTMLTextAreaElement> }) {
  const {
    label,
    hint,
    invalid = false,
    error,
    id,
    size = 'md',
    resize = 'vertical',
    rows,
    required,
    disabled,
    className,
    textareaClassName,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props;

  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hintId = `${textareaId}-hint`;
  const errorId = `${textareaId}-error`;
  const hasError = Boolean(invalid && error && error.trim().length > 0);

  return (
    <div
      className={clsx(styles.root, className)}
      data-disabled={disabled || undefined}
      data-invalid={hasError || undefined}
    >
      <Label as="label" htmlFor={textareaId} size={size} className={styles.label}>
        {label}
        {required && (
          <span className={styles['required-marker']} aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <Textarea
        ref={ref}
        id={textareaId}
        size={size}
        resize={resize}
        rows={rows}
        required={required}
        disabled={disabled}
        invalid={hasError}
        className={textareaClassName}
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
