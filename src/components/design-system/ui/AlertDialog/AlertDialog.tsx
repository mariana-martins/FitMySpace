'use client';

import { useControllableState } from '@radix-ui/react-use-controllable-state';
import * as RadixAlertDialog from '@radix-ui/react-alert-dialog';
import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { createContext, useContext, useRef } from 'react';
import styles from './AlertDialog.module.css';
import { Heading, Text } from '../Typography';
import clsx from 'clsx';

import type {
  AlertDialogActionProps,
  AlertDialogBodyProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogInitialFocus,
  AlertDialogProps,
  AlertDialogSize,
  AlertDialogTitleProps,
} from './AlertDialog.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * AlertDialog
 *
 * Built on Radix AlertDialog, which is Radix Dialog with the rules of
 * `role="alertdialog"` applied: always modal, Escape cancels, and
 * clicking the scrim or outside does nothing, because the reader owes
 * the dialog an answer. Radix also owns the focus trap, the scroll
 * lock, the return of focus to the trigger and the `aria-hidden` on
 * the rest of the page. `role="alertdialog"`, `aria-labelledby` and
 * `aria-describedby` come from Radix; this file adds `aria-modal`,
 * which Radix leaves to the author, exactly as `Dialog` does.
 * --------------------------------------------------------------- */

/* Radix keeps `open` to itself, and `AlertDialogContent` needs it to put
   `data-state` on the centring box, so this context carries it down. */
const AlertDialogStateContext = createContext(false);

/**
 * The root of an `AlertDialog`: holds the open state and wraps `AlertDialogTrigger` and
 * `AlertDialogContent`. Leave it uncontrolled, or pass `open` and `onOpenChange` to open it from
 * code. There is no `modal` prop: an alert dialog is always modal. It renders no element of its
 * own.
 *
 * @import import { AlertDialog } from '@/components/design-system';
 */
export function AlertDialog({
  open: openProp,
  defaultOpen,
  onOpenChange,
  ...rootProps
}: AlertDialogProps) {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
    caller: 'AlertDialog',
  });

  return (
    <AlertDialogStateContext.Provider value={open}>
      <RadixAlertDialog.Root open={open} onOpenChange={setOpen} {...rootProps} />
    </AlertDialogStateContext.Provider>
  );
}

/* ---------------------------------------------------------------
 * AlertDialogTrigger
 *
 * Deliberately unstyled: it takes `asChild`, so the app's own `Button`
 * stays the thing you see.
 * --------------------------------------------------------------- */

/**
 * The control that opens the alert dialog: Radix `AlertDialog.Trigger`, unstyled. Wrap the app's
 * own `Button` with `asChild`, so the button stays the thing you see and focus returns to it on
 * close.
 *
 * @import import { AlertDialogTrigger } from '@/components/design-system';
 */
export const AlertDialogTrigger = RadixAlertDialog.Trigger;

/* ---------------------------------------------------------------
 * AlertDialogAction and AlertDialogCancel
 *
 * Unstyled too, for the same reason. Each one leaves a data attribute
 * behind, on the app's `Button` when it is used with `asChild`, so the
 * content can aim the initial focus at either answer without the app
 * passing a ref.
 * --------------------------------------------------------------- */

/**
 * The safe answer, which closes the dialog and changes nothing; Escape takes the same path. Radix
 * `AlertDialog.Cancel`, unstyled: wrap a `Button` with `asChild`, in `AlertDialogFooter`. It is
 * where the focus starts by default (`initialFocus="cancel"`). Every other prop goes to the
 * `<button>`; `ref` points to it.
 *
 * @import import { AlertDialogCancel } from '@/components/design-system';
 */
export function AlertDialogCancel({
  ref,
  ...cancelProps
}: AlertDialogCancelProps & { ref?: Ref<HTMLButtonElement> }) {
  return <RadixAlertDialog.Cancel ref={ref} data-alert-dialog-cancel="" {...cancelProps} />;
}

/**
 * The answer that does the thing the dialog asks about (delete, discard, sign out), then closes
 * it. Radix `AlertDialog.Action`, unstyled: wrap a `Button` with `asChild`, in
 * `AlertDialogFooter`. Every other prop goes to the `<button>`; `ref` points to it.
 *
 * @import import { AlertDialogAction } from '@/components/design-system';
 */
export function AlertDialogAction({
  ref,
  ...actionProps
}: AlertDialogActionProps & { ref?: Ref<HTMLButtonElement> }) {
  return <RadixAlertDialog.Action ref={ref} data-alert-dialog-action="" {...actionProps} />;
}

/* ---------------------------------------------------------------
 * AlertDialogContent
 *
 * Renders the portal and the scrim. There is no Close button here, on
 * purpose: an alert dialog has two answers and a corner cross would be
 * a third one that says nothing. The way out is `AlertDialogCancel`,
 * and Escape takes the same path.
 * --------------------------------------------------------------- */

const FOCUS_TARGETS: Record<AlertDialogInitialFocus, string> = {
  cancel: '[data-alert-dialog-cancel]',
  action: '[data-alert-dialog-action]',
  title: '[data-alert-dialog-title]',
};

function sizeClass(size: AlertDialogSize) {
  return styles[`size-${size}` as keyof typeof styles];
}

/**
 * An `AlertDialog` interrupts the page to ask something that must be answered before going back: delete this room, sign in again, discard these changes. It is built on Radix AlertDialog, which is Radix `Dialog` with the rules of `role="alertdialog"`: always modal, Escape answers the safe way out, and clicking the scrim or outside does nothing, because the reader owes the dialog an answer.
 *
 * You compose it exactly like `Dialog` — `AlertDialogTrigger`, then `AlertDialogContent` with `AlertDialogTitle`, `AlertDialogDescription`, the optional `AlertDialogBody` and `AlertDialogFooter` — except that the footer holds two named answers, `AlertDialogCancel` and `AlertDialogAction`, instead of a Close button.
 *
 * ### Best Practices
 * - **Reach for it only where a wrong click costs something:** an action that cannot be undone, or that takes other things with it. Anything else wants a `Dialog`, and something the reader can undo in one step wants no dialog at all — delete it and offer Undo in a `Toast`.
 * - **The title is the whole question, the description is what is lost:** "Delete “Bedroom”?" and "This removes 12 saved items." The description is not optional here, as it is in `Dialog`: the alert dialog pattern asks for `aria-describedby` pointing at the consequence, so the reader hears it with the question.
 * - **Name both answers:** "Keep room" and "Delete room", never "OK" and "Cancel". A reader who heard only the question should still know which button does what.
 * - **Put the safe answer first and leave the focus on it:** that is what `initialFocus` defaults to, and it is what the pattern asks for before an irreversible action — the way out is already under the key. Use `initialFocus="action"` when the action is the expected one, and `"title"` when the dialog only tells the reader something.
 * - **Keep it short:** `sm` for a question, `md` when there is a list of what is affected. If the reader has to fill something in, it is a `Dialog`, not an alert dialog.
 * - **Do not stack interruptions:** never open one from another, and never from a `Toast`.
 *
 * ### Key Features
 * - **Two named answers** — `AlertDialogCancel` changes nothing, `AlertDialogAction` does the thing; both take `asChild`, so the app’s `Button` stays the thing you see.
 * - **No Close button** — a cross in the corner would be a third answer that says nothing, so the dialog cannot be assembled without one of the two real ones.
 * - **`initialFocus`** — `cancel` (the default), `action` or `title`, aimed at whichever answer the app wrote, in either order.
 * - **Two widths** — `sm` 400px and `md` 560px, each capped by the viewport minus its margin.
 * - **Modal, always** — `aria-modal` is ours to add, as in `Dialog`; there is no `modal` prop, because there is no non-modal alert dialog.
 * - **Reduced motion and `forced-colors`** — the scrim and the dialog stop moving when asked, and the dialog draws its own edge when the system drops shadows.
 * - **Pass-through** — every other prop of Radix `AlertDialog.Content` (`onOpenAutoFocus`, `onEscapeKeyDown`…) goes to Radix; `ref` points to the panel `<div>`.
 *
 * ### Patterns
 * - [Delete Confirmation](?path=/docs/design-system-patterns-tasks-delete-confirmation--docs) — one alert dialog for a list of Delete buttons, and where the focus goes after a delete.
 * - [Dialog Form](?path=/docs/design-system-patterns-tasks-dialog-form--docs) — the same box when the answer is a form, which wants `Dialog` instead.
 * - [Choosing Feedback](?path=/docs/design-system-patterns-guides-choosing-feedback--docs) — field error, alert, toast, empty state or dialog: which fits which situation.
 *
 * @summary Modal question that must be answered before going back, such as a delete.
 * @import import { AlertDialogContent } from '@/components/design-system';
 */
export function AlertDialogContent({
  ref,
  ...props
}: AlertDialogContentProps & { ref?: Ref<HTMLDivElement> }) {
  const {
    size = 'sm',
    initialFocus = 'cancel',
    children,
    className,
    onOpenAutoFocus,
    ...contentProps
  } = props;

  const open = useContext(AlertDialogStateContext);
  const frameRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, frameRef);

  function handleOpenAutoFocus(event: Event) {
    onOpenAutoFocus?.(event);
    if (event.defaultPrevented) return;

    /* Radix would focus the first control in the footer, which is the destructive
       one whenever the app writes the answers the other way round. */
    event.preventDefault();
    const target = frameRef.current?.querySelector<HTMLElement>(FOCUS_TARGETS[initialFocus]);
    (target ?? frameRef.current)?.focus();
  }

  return (
    <RadixAlertDialog.Portal>
      <RadixAlertDialog.Overlay className={styles.overlay} />
      <div className={styles.viewport} data-state={open ? 'open' : 'closed'}>
        <RadixAlertDialog.Content
          asChild
          aria-modal
          onOpenAutoFocus={handleOpenAutoFocus}
          {...contentProps}
        >
          <div ref={composedRef} className={clsx(styles.content, sizeClass(size), className)}>
            {children}
          </div>
        </RadixAlertDialog.Content>
      </div>
    </RadixAlertDialog.Portal>
  );
}

/* ---------------------------------------------------------------
 * AlertDialogTitle
 *
 * The heading that states the question. `tabindex="-1"` is what lets
 * `initialFocus="title"` land on it; a screen reader reads the dialog's
 * name either way, so the heading needs no other help.
 * --------------------------------------------------------------- */

/**
 * The heading that states the question (Radix links it with `aria-labelledby`), drawn as an `<h2>`
 * `Heading` at size `md`. Required in every alert dialog. It takes `tabindex="-1"`, so
 * `initialFocus="title"` can land on it. Every other prop goes to the `Heading`; `ref` points to
 * the `<h2>`.
 *
 * @import import { AlertDialogTitle } from '@/components/design-system';
 */
export function AlertDialogTitle({
  children,
  className,
  ref,
  ...titleProps
}: AlertDialogTitleProps & { ref?: Ref<HTMLHeadingElement> }) {
  return (
    <RadixAlertDialog.Title asChild>
      <Heading
        ref={ref}
        level={2}
        size="md"
        tabIndex={-1}
        data-alert-dialog-title=""
        className={clsx(styles.title, className)}
        {...titleProps}
      >
        {children}
      </Heading>
    </RadixAlertDialog.Title>
  );
}

/* ---------------------------------------------------------------
 * AlertDialogDescription
 * --------------------------------------------------------------- */

/* The ref is the paragraph `Text` renders, so it is typed as loosely as `Text`
   itself rather than as the `<p>` Radix would have rendered. */
/**
 * What happens if the reader says yes, under the title (Radix links it with `aria-describedby`),
 * drawn as a `<p>` `Text` at size `md`. Every other prop goes to the `Text`; `ref` points to the
 * `<p>`.
 *
 * @import import { AlertDialogDescription } from '@/components/design-system';
 */
export function AlertDialogDescription({
  children,
  className,
  ref,
  ...descriptionProps
}: AlertDialogDescriptionProps & { ref?: Ref<HTMLElement> }) {
  return (
    <RadixAlertDialog.Description asChild>
      <Text
        ref={ref}
        as="p"
        size="md"
        className={clsx(styles.description, className)}
        {...descriptionProps}
      >
        {children}
      </Text>
    </RadixAlertDialog.Description>
  );
}

/* ---------------------------------------------------------------
 * AlertDialogBody
 * --------------------------------------------------------------- */

/**
 * Optional content between the title and the footer, such as the list of what will be deleted; it
 * scrolls when it is long. Every other prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { AlertDialogBody } from '@/components/design-system';
 */
export function AlertDialogBody({
  children,
  className,
  ref,
  ...bodyProps
}: AlertDialogBodyProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.body, className)} {...bodyProps}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------
 * AlertDialogFooter
 * --------------------------------------------------------------- */

/**
 * The row of the two answers, `AlertDialogCancel` and `AlertDialogAction`. It stays in sight while
 * the body scrolls, and its buttons stack full width on a narrow screen. Every other prop goes to
 * the `<div>`; `ref` points to it.
 *
 * @import import { AlertDialogFooter } from '@/components/design-system';
 */
export function AlertDialogFooter({
  children,
  className,
  ref,
  ...footerProps
}: AlertDialogFooterProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.footer, className)} {...footerProps}>
      {children}
    </div>
  );
}
