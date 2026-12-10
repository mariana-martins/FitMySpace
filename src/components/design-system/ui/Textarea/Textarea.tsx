import styles from './Textarea.module.css';
import clsx from 'clsx';

import type { TextareaProps } from './Textarea.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Textarea
 *
 * Renders a single native <textarea> that draws its own box. There is
 * no wrapper here, unlike `Input`: with no adornments to position, the
 * box can live on the element itself, so the padding stays part of the
 * field (a click anywhere in it focuses the field natively) and there
 * are no client hooks, which lets the field render on the server.
 *
 * The ref points to the <textarea>.
 * --------------------------------------------------------------- */

/**
 * The `Textarea` component is the bare multi-line text field: the same box as `Input`, drawn by a native `<textarea>` that grows with `rows`. It has **no visible label** of its own and is driven by the tier-3 `textarea` component tokens. Every example below gives it one, because a form control always needs a visible label.
 *
 * ### Best Practices
 * - **Form fields:** Use `TextareaField` instead. It adds the visible label, hint and error message and wires them for assistive technology.
 * - **One line, one field:** Use `Input` for anything that fits on a line, such as a name or a measurement. A multi-line box asks for an answer with sentences in it, such as delivery instructions or assembly notes.
 * - **Standalone use:** Use `Textarea` directly only for layouts `TextareaField` does not cover, and still tie it to visible text: a `<Label as="label" htmlFor>` or `aria-labelledby` pointing at a visible heading. Never rely on `aria-label` or the placeholder alone: the placeholder disappears once people type.
 * - **Rows:** Set `rows` to the height the shortest useful answer needs, so the field does not start as an empty well. Cap the answer with `maxLength` and say the limit in the hint.
 * - **Errors:** Always pair `invalid` with a visible message linked through `aria-describedby`. Colour alone never conveys the error.
 *
 * ### Key Features
 * - **Same box as `Input`** — the border, the sage focus edge and halo, and the resting shadow, so a multi-line field sits in a form without looking like a different system.
 * - **3 sizes** (`sm`, `md`, `lg`) with token-driven padding and font, and a minimum height that matches the `Button` beside it.
 * - **Resizing** — `resize` defaults to `vertical`, so people can make the field taller without breaking the column it sits in.
 * - **States** — `invalid`, `disabled` and `readOnly`, all mapped to native attributes.
 * - **Native first, server first** — a real `<textarea>` with no client hooks: it renders on the server, and spellcheck, undo and mobile keyboards keep working.
 * - **Ref** — points to the `<textarea>`.
 * - **Pass-through** — every other `<textarea>` prop (`name`, `rows`, `value`, `onChange`, `maxLength`, `disabled`…) goes to the `<textarea>`; `ref` points to it.
 *
 * @summary Bare multi-line text input with no label of its own; in forms use TextareaField.
 * @import import { Textarea } from '@/components/design-system';
 */
export function Textarea({ ref, ...props }: TextareaProps & { ref?: Ref<HTMLTextAreaElement> }) {
  const {
    size = 'md',
    resize = 'vertical',
    invalid = false,
    rows = 4,
    className,
    disabled,
    readOnly,
    'aria-invalid': ariaInvalid,
    ...rest
  } = props;

  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true';

  return (
    <textarea
      ref={ref}
      rows={rows}
      className={clsx(
        styles.textarea,
        styles[`size-${size}` as keyof typeof styles],
        styles[`resize-${resize}` as keyof typeof styles],
        className,
      )}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={isInvalid || undefined}
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      {...rest}
    />
  );
}
