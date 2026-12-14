import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS } from '../../utils';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Heading, Text } from '../Typography';
import { DS_ICONS, Icon } from '../Icon';
import styles from './Alert.module.css';
import clsx from 'clsx';

import type { AlertLive, AlertProps } from './Alert.types';

import type { ReactNode, Ref } from 'react';

/* ---------------------------------------------------------------
 * Alert
 *
 * A live region: `role="status"` by default, `role="alert"` with
 * `live="assertive"`, none with `live="off"`. Both roles carry an
 * implicit `aria-live` and `aria-atomic`, so neither is set here.
 *
 * The live region has to be in the page before its text changes, so
 * the app keeps the `Alert` mounted and swaps its content: a region
 * inserted already filled with its message is often not announced.
 * With no message, the region stays but draws nothing, so the app
 * never has to hide it (`hidden` would take it out of the
 * accessibility tree, and the next message would be missed).
 *
 * The type of message is spoken, not only coloured: the icon is
 * decorative and a screen-reader-only prefix says "Error:" and so
 * on. The title is deliberately not wired with `aria-labelledby`:
 * some screen readers read a status's name before its content, and
 * the title is already inside that content.
 *
 * No client hooks, so it renders on the server.
 * --------------------------------------------------------------- */

const LIVE_ROLES: Record<AlertLive, 'status' | 'alert' | undefined> = {
  polite: 'status',
  assertive: 'alert',
  off: undefined,
};

function hasMessage(children: ReactNode): boolean {
  if (typeof children === 'string') return children.trim() !== '';
  return children != null && typeof children !== 'boolean';
}

/**
 * The `Alert` component is a status message in one of the four utility colours, with an icon, an optional title and the message itself. By default it is a **live region**: `role="status"` (`live="polite"`), `role="alert"` with `live="assertive"`, and no role with `live="off"` for a fixed note.
 *
 * ### Best Practices
 * - **Keep it mounted, swap the text:** A live region is only announced when its content changes, so render the `Alert` once and change what is inside it. With no message (empty `children`) it draws nothing, even when `title` is set, but stays on the page, so never hide it with `hidden`: that takes it out of the accessibility tree and the next message is missed.
 * - **Use `live="assertive"` sparingly:** `role="alert"` interrupts whatever the screen reader is saying. Reserve it for a payment that just failed or a session about to end; everything else is a status.
 * - **Fixed notes are not live:** A note that is on the page from the start, such as "Delivery dates are estimates", takes `live="off"`, so the page does not fill up with live regions.
 * - **Never put controls inside:** An alert holds text only. Put the way forward under it, as Results States does with "Try again"; a question that must be answered before going on is an `AlertDialog`.
 * - **Confirm a save where the form stays:** When a form stays on screen after its submit and nothing else on the page shows the result, an `Alert` (`success`) under the submit button says what was saved, as in Form Validation. When the form closes (a `Dialog`) or the page already shows the result (a row now says "Saved"), confirm with a `Toast` instead.
 * - **Say the type in words:** The icon is decorative and colour alone is not enough, so a screen-reader-only prefix reads "Error:", "Success:" and so on. Write the message so it stands on its own too.
 * - **Fit the page outline:** Set `headingLevel` so the title sits under the heading above it.
 *
 * ### Key Features
 * - **Four utility colours** — `information`, `success`, `warning` and `error`, each with a `soft` block for a message inside a page and a `fill` block for when the message is the main thing on the screen.
 * - **One icon per variant** — drawn from the `DS_ICONS` registry; pass `icon` with another registry name to replace it.
 * - **Links in the message** — take the alert's text colour and keep their underline, so an error summary reads as one red block.
 * - **Text or structure** — plain text is set in a paragraph; pass your own `<p>` or `<ul>` for longer messages, such as a list of errors.
 * - **Server-rendered** — no client hooks.
 * - **Pass-through** — every other `<div>` prop (`id`, `aria-*`…) goes to the root `<div>`; `ref` points to it.
 *
 * ### Patterns
 * - [Form Validation](?path=/docs/design-system-patterns-tasks-form-validation--docs) — field errors plus a summary at the top that links to each one.
 * - [Fit Check](?path=/docs/design-system-patterns-page-sections-fit-check--docs) — compares a product with a saved space and says whether it fits, and why.
 * - [Choosing Feedback](?path=/docs/design-system-patterns-guides-choosing-feedback--docs) — field error, alert, toast, empty state or dialog: which fits which situation.
 *
 * @summary Status message in a utility colour; a polite live region by default.
 * @import import { Alert } from '@/components/design-system';
 */
export function Alert({ ref, ...props }: AlertProps & { ref?: Ref<HTMLDivElement> }) {
  const {
    variant = 'information',
    appearance = 'soft',
    title,
    headingLevel = 3,
    icon,
    live = 'polite',
    children,
    className,
    ...rest
  } = props;

  const role = LIVE_ROLES[live];

  if (!hasMessage(children)) {
    return <div ref={ref} role={role} className={className} {...rest} />;
  }

  return (
    <div
      ref={ref}
      role={role}
      className={clsx(
        styles.root,
        styles[`variant-${variant}` as keyof typeof styles],
        styles[`appearance-${appearance}` as keyof typeof styles],
        className,
      )}
      {...rest}
    >
      <Icon className={styles.icon}>{DS_ICONS[icon ?? UTILITY_VARIANT_ICONS[variant]].icon}</Icon>

      <div className={styles.content}>
        <VisuallyHidden>{`${UTILITY_VARIANT_LABELS[variant]}: `}</VisuallyHidden>

        {title && (
          <Heading level={headingLevel} size="sm" className={styles.title}>
            {title}
          </Heading>
        )}

        {typeof children === 'string' || typeof children === 'number' ? (
          <Text as="p" size="md" className={styles.body}>
            {children}
          </Text>
        ) : (
          <div className={styles.body}>{children}</div>
        )}
      </div>
    </div>
  );
}
