'use client';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS } from '../../utils';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import * as RadixToast from '@radix-ui/react-toast';
import { DS_ICONS, Icon } from '../Icon';
import styles from './Toast.module.css';
import { Button } from '../Button';
import clsx from 'clsx';

import type {
  ToastActionProps,
  ToastCloseProps,
  ToastDescriptionProps,
  ToastProps,
  ToastProviderProps,
  ToastTitleProps,
  ToastVariant,
  ToastViewportProps,
} from './Toast.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Toast
 *
 * Built on Radix Toast, which is the W3C toast pattern: a labelled
 * region that holds the cards, one hidden live region per card for the
 * announcement, and a hotkey that moves focus into the region instead
 * of the toast stealing focus from whatever the reader was doing.
 *
 * The visible card is not the live region, which is what lets it hold a
 * button: MDN says `role="alert"` holds text only. Radix announces the
 * card through a separate region it fills on the next frame, because a
 * region created already holding its message is often read by nobody.
 *
 * The type of message is spoken, not only coloured, exactly as in
 * `Alert`: the icon is decorative and a screen-reader-only prefix says
 * "Error:" and so on.
 * --------------------------------------------------------------- */

/**
 * Only a wrong turn is worth interrupting the reader for; a confirmation
 * can wait for the pause between two sentences. MDN: `alert` "must be used
 * sparingly and only in situations where the user's immediate attention is
 * required".
 */
const VARIANT_LIVENESS: Record<ToastVariant, 'foreground' | 'background'> = {
  information: 'background',
  success: 'background',
  warning: 'foreground',
  error: 'foreground',
};

const DISMISS_NEVER = Number.POSITIVE_INFINITY;

/**
 * Wraps the app once, above every `Toast` and the `ToastViewport`: Radix `Toast.Provider`, which
 * holds the cards and the swipe direction. Its `duration` defaults to never, so no card closes by
 * itself unless a toast sets its own. It renders no element of its own.
 *
 * @import import { ToastProvider } from '@/components/design-system';
 */
export function ToastProvider({ duration = DISMISS_NEVER, ...providerProps }: ToastProviderProps) {
  return <RadixToast.Provider duration={duration} {...providerProps} />;
}

/**
 * The labelled region the cards stack in, once per app, inside `ToastProvider`: bottom-right, or
 * bottom-centre on a phone. Radix renders every open `Toast` into it and shows nothing without
 * one; F8 moves focus into it (`hotkey`, `label`). Every other prop goes to the `<ol>`; `ref`
 * points to it.
 *
 * @import import { ToastViewport } from '@/components/design-system';
 */
export function ToastViewport({
  className,
  ref,
  ...viewportProps
}: ToastViewportProps & { ref?: Ref<HTMLOListElement> }) {
  return (
    <RadixToast.Viewport
      ref={ref}
      className={clsx(styles.viewport, className)}
      {...viewportProps}
    />
  );
}

/**
 * A `Toast` tells the reader something happened while they were somewhere else: a save that finished, a sync that failed, a background job that came in. It is built on Radix Toast, which is the W3C toast pattern: one labelled region the cards stack in, a hidden live region per card for the announcement, and a hotkey (F8) that moves focus *into* the region instead of the card stealing focus from wherever the reader was.
 *
 * You compose it: `ToastProvider` once around the app, `ToastViewport` once where the stack should live, then a `Toast` with `ToastTitle`, an optional `ToastDescription`, an optional `ToastAction` and a `ToastClose`. The app decides when a card is open — Radix has no imperative API, and that is the point: the queue, its order and how many cards stay on screen are app state (`src/hooks/`), not the design system's.
 *
 * ### Best Practices
 * - **A toast is for something that already happened:** the save, the upload, the sync. A message the reader has to act on where they are standing — a form that failed, a limit they hit — is an `Alert` in the page, next to the thing it describes.
 * - **After a form, it depends on where the form goes:** a toast confirms the save when the form closes (a `Dialog`, as in Dialog Form) or the page already shows the result (a row now says "Saved"). When the form stays on screen and nothing else changes, an `Alert` (`success`) under its submit button says it, as in Form Validation.
 * - **Never put an `Alert` inside a toast, and never a toast inside a `Dialog`:** the card floats over everything and pulls the reader out of the thing they are doing. A dialog shows its own errors in its own body.
 * - **Leave the timer off unless you must:** the default is no auto-dismiss, because a card that vanishes mid-sentence is a card nobody read. Count down only for a low-importance confirmation, and give it 6–8 seconds — the timer pauses while the pointer is over the card or focus is inside it.
 * - **Say what the action does in `altText`:** the reader hears the announcement long before they can reach the button, and the button is reached by pressing it, which also closes the card.
 * - **Keep the queue short:** three cards is the most a screen can hold at a small text size. The app drops or merges older ones; the viewport only stops the stack from running off the top of the screen.
 * - **One `ToastViewport`, one `ToastProvider`:** Radix renders the cards into the viewport, and shows nothing at all without one.
 *
 * ### Key Features
 * - **Four variants, the Alert's colours** — the same tier-2 tokens as `Alert`'s soft appearance, so "saved" looks the same in the page and floating over it.
 * - **Loudness that follows the variant** — `type` defaults to `foreground` (assertive) for an error or a warning and `background` (polite) for a confirmation; MDN says `alert` "must be used sparingly".
 * - **The card is not the live region** — Radix announces through a hidden region of its own, which is what lets the card hold a button: MDN says `role="alert"` holds text, not controls.
 * - **Above the dialog** — `semantic.layer.toast`, over `layer.floating`, so a tooltip explaining a button in the card still shows.
 * - **Slides in and out** — the card arrives from the screen edge and leaves the same way, by itself or by a swipe; bottom-right, or bottom-centre on a phone, clear of the home indicator through `env(safe-area-inset-*)`.
 * - **Reduced motion and `forced-colors`** — the card stops moving when asked, and draws its own edge when the system drops shadows.
 * - **Pass-through** — every other prop of Radix `Toast.Root` (`open`, `onOpenChange`, `duration`, `type`…) goes to Radix; `ref` points to the card.
 *
 * ### Patterns
 * - [Dialog Form](?path=/docs/design-system-patterns-tasks-dialog-form--docs) — a short form in a dialog, then a toast once the dialog has closed.
 * - [Remove with Undo](?path=/docs/design-system-patterns-tasks-remove-with-undo--docs) — remove at once, then offer Undo in a toast, with the focus kept in place.
 * - [Choosing Feedback](?path=/docs/design-system-patterns-guides-choosing-feedback--docs) — field error, alert, toast, empty state or dialog: which fits which situation.
 *
 * @summary Brief notice of something that happened elsewhere, such as a finished save.
 * @import import { Toast } from '@/components/design-system';
 */
export function Toast({
  variant = 'information',
  type,
  icon,
  className,
  children,
  ref,
  ...toastProps
}: ToastProps & { ref?: Ref<HTMLLIElement> }) {
  return (
    <RadixToast.Root
      ref={ref}
      type={type ?? VARIANT_LIVENESS[variant]}
      className={clsx(styles.toast, styles[`variant-${variant}` as keyof typeof styles], className)}
      {...toastProps}
    >
      <Icon className={styles.icon}>{DS_ICONS[icon ?? UTILITY_VARIANT_ICONS[variant]].icon}</Icon>

      <div className={styles.body}>
        <VisuallyHidden>{`${UTILITY_VARIANT_LABELS[variant]}: `}</VisuallyHidden>
        {children}
      </div>
    </RadixToast.Root>
  );
}

/**
 * The first line of the card, what happened ("Room saved"), inside `Toast`. Every other prop goes
 * to the `<div>`; `ref` points to it.
 *
 * @import import { ToastTitle } from '@/components/design-system';
 */
export function ToastTitle({
  className,
  ref,
  ...titleProps
}: ToastTitleProps & { ref?: Ref<HTMLDivElement> }) {
  return <RadixToast.Title ref={ref} className={clsx(styles.title, className)} {...titleProps} />;
}

/**
 * An optional line under the title with the detail, inside `Toast`. Every other prop goes to the
 * `<div>`; `ref` points to it.
 *
 * @import import { ToastDescription } from '@/components/design-system';
 */
export function ToastDescription({
  className,
  ref,
  ...descriptionProps
}: ToastDescriptionProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <RadixToast.Description
      ref={ref}
      className={clsx(styles.description, className)}
      {...descriptionProps}
    />
  );
}

/**
 * One optional action in the card, such as Undo. `altText` is required: it says what the action
 * does and how to reach it, because the announcement is heard long before the button can be
 * pressed. Pressing it closes the card. Every other prop goes to the `<button>`; `ref` points to
 * it.
 *
 * @import import { ToastAction } from '@/components/design-system';
 */
export function ToastAction({
  className,
  ref,
  ...actionProps
}: ToastActionProps & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <RadixToast.Action ref={ref} className={clsx(styles.action, className)} {...actionProps} />
  );
}

/**
 * The icon-only Close button of the card, named "Close". Put one in every toast, since the default
 * card never closes by itself. Every other prop goes to the `Button`; `ref` points to the
 * `<button>`.
 *
 * @import import { ToastClose } from '@/components/design-system';
 */
export function ToastClose({
  className,
  ref,
  ...closeProps
}: ToastCloseProps & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <RadixToast.Close asChild>
      <Button
        ref={ref}
        variant="secondary"
        appearance="ghost"
        size="sm"
        icon="x"
        aria-label="Close"
        className={clsx(styles.close, className)}
        {...closeProps}
      />
    </RadixToast.Close>
  );
}
