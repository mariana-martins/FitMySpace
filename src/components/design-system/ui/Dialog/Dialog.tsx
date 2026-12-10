'use client';

import { useControllableState } from '@radix-ui/react-use-controllable-state';
import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { createContext, useContext, useRef } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { Heading, Text } from '../Typography';
import styles from './Dialog.module.css';
import { Button } from '../Button';
import clsx from 'clsx';

import type {
  DialogBodyProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogProps,
  DialogSize,
  DialogTitleProps,
} from './Dialog.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Dialog
 *
 * Built on Radix Dialog. Radix owns the behaviour: the scrim, the
 * focus trap, Escape, the scroll lock, the return of focus to the
 * trigger, and the `aria-hidden` it puts on the rest of the page
 * while the dialog is open. `role="dialog"` and `aria-labelledby`
 * come from Radix too, from the `DialogTitle`; this file adds
 * `aria-modal`, which Radix leaves to the author.
 *
 * The parts are composed by the app, so one component carries a form,
 * a confirmation and a wall of text alike.
 * --------------------------------------------------------------- */

/* Radix keeps `modal` and `open` to itself. `DialogContent` needs `modal` to
   claim `aria-modal`, and `open` to put `data-state` on the centring box, so
   this context carries both down. */
const DialogStateContext = createContext({ modal: true, open: false });

/**
 * The root of a `Dialog`: holds the open state and wraps `DialogTrigger` and `DialogContent`.
 * Leave it uncontrolled, or pass `open` and `onOpenChange` to open it from code. `modal` defaults
 * to `true`; `false` leaves the rest of the page usable. It renders no element of its own.
 *
 * @import import { Dialog } from '@/components/design-system';
 */
export function Dialog({
  modal = true,
  open: openProp,
  defaultOpen,
  onOpenChange,
  ...rootProps
}: DialogProps) {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
    caller: 'Dialog',
  });

  return (
    <DialogStateContext.Provider value={{ modal, open }}>
      <RadixDialog.Root modal={modal} open={open} onOpenChange={setOpen} {...rootProps} />
    </DialogStateContext.Provider>
  );
}

/* ---------------------------------------------------------------
 * DialogTrigger and DialogClose
 *
 * Deliberately unstyled: both take `asChild`, so the app's own `Button`
 * stays the thing you see.
 * --------------------------------------------------------------- */

/**
 * The control that opens the dialog: Radix `Dialog.Trigger`, unstyled. Wrap the app's own `Button`
 * with `asChild`, so the button stays the thing you see and focus returns to it on close.
 *
 * @import import { DialogTrigger } from '@/components/design-system';
 */
export const DialogTrigger = RadixDialog.Trigger;
/**
 * Closes the dialog: Radix `Dialog.Close`, unstyled. Wrap the way-out `Button` in `DialogFooter`
 * with `asChild`. `DialogContent` already draws the icon-only Close button in the corner.
 *
 * @import import { DialogClose } from '@/components/design-system';
 */
export const DialogClose = RadixDialog.Close;

/* ---------------------------------------------------------------
 * DialogContent
 *
 * Renders the portal, the scrim and the icon-only Close button, so a
 * dialog cannot be assembled without one of the three. The ref points
 * at the dialog box itself.
 * --------------------------------------------------------------- */

function sizeClass(size: DialogSize) {
  return styles[`size-${size}` as keyof typeof styles];
}

/**
 * A `Dialog` interrupts the page with something that has to be dealt with before going back: a form, a confirmation, a long explanation. It is built on Radix Dialog, which owns the scrim, the focus trap, Escape, the scroll lock, the return of focus to the trigger and the `aria-hidden` it puts on the rest of the page. `role="dialog"` and `aria-labelledby` come from Radix too; this component adds `aria-modal`.
 *
 * You compose it rather than configure it: `DialogTrigger`, then `DialogContent` with `DialogTitle`, an optional `DialogDescription`, `DialogBody` and `DialogFooter`. The header and the footer stay put while only the body scrolls, so the title and the actions are always in sight.
 *
 * ### Best Practices
 * - **Always give it a title:** Radix names the dialog with `aria-labelledby` from `DialogTitle`. A dialog with no title opens with nothing to tell the reader what it is.
 * - **Say what the dialog does, not that it opened:** the title is a label ("Move the shelf"), the description is the one line that adds something. Leave the description out when the title already says it all — Radix then drops `aria-describedby`.
 * - **Choose where the focus starts:** the first control (`initialFocus="first"`, right for a form, so typing starts at once) or the title (`"title"`, right for a dialog with nothing to fill in, so the reader hears the title first).
 * - **Keep the actions in the footer:** the confirming action and a way out, always both. On a narrow screen they stack, full width, so neither becomes a missed tap.
 * - **Do not bury the page in dialogs:** never open one from another, and never put a Toast inside one. If the dialog is only telling the user something, an `Alert` in the page is usually the better answer.
 * - **An error is not a dialog:** a form that failed stays open and shows its own `Alert`; do not close it and announce the failure somewhere else.
 *
 * ### Key Features
 * - **Composed parts** — trigger, content, title, description, body, footer and close, so any content fits.
 * - **Three widths** — `sm` 400px, `md` 560px, `lg` 720px, each capped by the viewport minus its margin.
 * - **Fixed header and footer** — only the body scrolls, on any height.
 * - **Close button included** — icon-only, in the corner, named by `closeLabel`, so no dialog can be rendered without a way out.
 * - **`modal` on `Dialog`** — defaults to `true`; `false` leaves the page usable, and `aria-modal` follows it.
 * - **Reduced motion and `forced-colors`** — the scrim and the dialog stop moving when asked, and the dialog draws its own edge when the system drops shadows.
 * - **Pass-through** — every other prop of Radix `Dialog.Content` (`onOpenAutoFocus`, `onEscapeKeyDown`, `onInteractOutside`…) goes to Radix; `ref` points to the panel `<div>`.
 *
 * ### Patterns
 * - [Dialog Form](?path=/docs/design-system-patterns-tasks-dialog-form--docs) — a short form in a dialog, then a toast once the dialog has closed.
 * - [Delete Confirmation](?path=/docs/design-system-patterns-tasks-delete-confirmation--docs) — a delete that cannot be undone asks with `AlertDialog` instead, and shows where the focus goes after a delete.
 * - [Choosing Feedback](?path=/docs/design-system-patterns-guides-choosing-feedback--docs) — field error, alert, toast, empty state or dialog: which fits which situation.
 *
 * @summary Modal window for a form, a confirmation or a long explanation.
 * @import import { DialogContent } from '@/components/design-system';
 */
export function DialogContent({
  ref,
  ...props
}: DialogContentProps & { ref?: Ref<HTMLDivElement> }) {
  const {
    size = 'md',
    initialFocus = 'first',
    closeLabel = 'Close',
    children,
    className,
    onOpenAutoFocus,
    ...contentProps
  } = props;

  const { modal: isModal, open } = useContext(DialogStateContext);
  const frameRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, frameRef);

  function handleOpenAutoFocus(event: Event) {
    onOpenAutoFocus?.(event);
    if (initialFocus !== 'title' || event.defaultPrevented) return;

    event.preventDefault();
    const title = frameRef.current?.querySelector<HTMLElement>('[data-dialog-title]');
    (title ?? frameRef.current)?.focus();
  }

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className={styles.overlay} />
      <div className={styles.viewport} data-state={open ? 'open' : 'closed'}>
        <RadixDialog.Content
          asChild
          aria-modal={isModal ? true : undefined}
          onOpenAutoFocus={handleOpenAutoFocus}
          {...contentProps}
        >
          <div ref={composedRef} className={clsx(styles.content, sizeClass(size), className)}>
            {children}

            <RadixDialog.Close asChild>
              <Button
                variant="secondary"
                appearance="ghost"
                size="sm"
                icon="x"
                aria-label={closeLabel}
                className={styles.close}
              />
            </RadixDialog.Close>
          </div>
        </RadixDialog.Content>
      </div>
    </RadixDialog.Portal>
  );
}

/* ---------------------------------------------------------------
 * DialogTitle
 *
 * The heading that names the dialog. `tabindex="-1"` is what lets
 * `initialFocus="title"` land on it; a screen reader still reads the
 * dialog's name, so the heading needs no other help.
 * --------------------------------------------------------------- */

/**
 * The heading that names the dialog (Radix links it with `aria-labelledby`), drawn as an `<h2>`
 * `Heading` at size `md`. Required in every dialog. It takes `tabindex="-1"`, so
 * `initialFocus="title"` can land on it. Every other prop goes to the `Heading`; `ref` points to
 * the `<h2>`.
 *
 * @import import { DialogTitle } from '@/components/design-system';
 */
export function DialogTitle({
  children,
  className,
  ref,
  ...titleProps
}: DialogTitleProps & { ref?: Ref<HTMLHeadingElement> }) {
  return (
    <RadixDialog.Title asChild>
      <Heading
        ref={ref}
        level={2}
        size="md"
        tabIndex={-1}
        data-dialog-title=""
        className={clsx(styles.title, className)}
        {...titleProps}
      >
        {children}
      </Heading>
    </RadixDialog.Title>
  );
}

/* ---------------------------------------------------------------
 * DialogDescription
 * --------------------------------------------------------------- */

/* The ref is the paragraph `Text` renders, so it is typed as loosely as `Text`
   itself rather than as the `<p>` Radix would have rendered. */
/**
 * One optional line under the title that adds to it (Radix links it with `aria-describedby`),
 * drawn as a `<p>` `Text` at size `md`. Leave it out when the title says it all. Every other prop
 * goes to the `Text`; `ref` points to the `<p>`.
 *
 * @import import { DialogDescription } from '@/components/design-system';
 */
export function DialogDescription({
  children,
  className,
  ref,
  ...descriptionProps
}: DialogDescriptionProps & { ref?: Ref<HTMLElement> }) {
  return (
    <RadixDialog.Description asChild>
      <Text
        ref={ref}
        as="p"
        size="md"
        className={clsx(styles.description, className)}
        {...descriptionProps}
      >
        {children}
      </Text>
    </RadixDialog.Description>
  );
}

/* ---------------------------------------------------------------
 * DialogBody
 * --------------------------------------------------------------- */

/**
 * The part of the dialog that scrolls, between the title and the footer: the form, the text, the
 * list. Every other prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { DialogBody } from '@/components/design-system';
 */
export function DialogBody({
  children,
  className,
  ref,
  ...bodyProps
}: DialogBodyProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.body, className)} {...bodyProps}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------
 * DialogFooter
 * --------------------------------------------------------------- */

/**
 * The row of actions at the bottom: the confirming action and a way out, always both. It stays in
 * sight while the body scrolls, and its buttons stack full width on a narrow screen. Every other
 * prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { DialogFooter } from '@/components/design-system';
 */
export function DialogFooter({
  children,
  className,
  ref,
  ...footerProps
}: DialogFooterProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.footer, className)} {...footerProps}>
      {children}
    </div>
  );
}
