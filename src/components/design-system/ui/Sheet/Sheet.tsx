'use client';

import { useComposedRefs } from '@radix-ui/react-compose-refs';
import * as RadixDialog from '@radix-ui/react-dialog';
import { Heading, Text } from '../Typography';
import styles from './Sheet.module.css';
import { Button } from '../Button';
import { useRef } from 'react';
import clsx from 'clsx';

import type {
  SheetBodyProps,
  SheetContentProps,
  SheetDescriptionProps,
  SheetFooterProps,
  SheetProps,
  SheetTitleProps,
} from './Sheet.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Sheet
 *
 * Built on Radix Dialog, like `Dialog`: the same behaviour and the
 * same parts, drawn against an edge of the screen. The sheet is the
 * Radix content itself, with no centring box around it, so Radix's
 * own `data-state` drives the slide in and out. `aria-modal` is added
 * here, because Radix leaves it to the author.
 * --------------------------------------------------------------- */

/**
 * The root of a `Sheet`: holds the open state and wraps `SheetTrigger` and `SheetContent`. Leave
 * it uncontrolled, or pass `open` and `onOpenChange` to open it from code. There is no `modal`
 * prop: a sheet is always modal. It renders no element of its own.
 *
 * @import import { Sheet } from '@/components/design-system';
 */
export function Sheet(rootProps: SheetProps) {
  return <RadixDialog.Root modal {...rootProps} />;
}

/* ---------------------------------------------------------------
 * SheetTrigger and SheetClose
 *
 * Deliberately unstyled: both take `asChild`, so the app's own `Button`
 * stays the thing you see.
 * --------------------------------------------------------------- */

/**
 * The control that opens the sheet: Radix `Dialog.Trigger`, unstyled. Wrap the app's own `Button`
 * with `asChild`, so the button stays the thing you see and focus returns to it on close.
 *
 * @import import { SheetTrigger } from '@/components/design-system';
 */
export const SheetTrigger = RadixDialog.Trigger;
/**
 * Closes the sheet: Radix `Dialog.Close`, unstyled. Wrap the way-out `Button` in `SheetFooter`
 * with `asChild`. `SheetContent` already draws the icon-only Close button in the corner.
 *
 * @import import { SheetClose } from '@/components/design-system';
 */
export const SheetClose = RadixDialog.Close;

/* ---------------------------------------------------------------
 * SheetContent
 *
 * Renders the portal, the scrim and the icon-only Close button, so a
 * sheet cannot be assembled without one of the three.
 * --------------------------------------------------------------- */

/**
 * A `Sheet` is a modal dialog that slides in from an edge of the screen instead of floating in the middle: the menu on a phone, the filters on a phone, the details of one item beside a list. It is built on Radix Dialog, so it behaves exactly like `Dialog` — scrim, focus trap, Escape, a click on the scrim, scroll lock, focus back to the trigger — and it is composed from the same parts: `SheetTrigger`, then `SheetContent` with `SheetTitle`, the optional `SheetDescription`, `SheetBody` and `SheetFooter`.
 *
 * ### Best Practices
 * - **Reach for it when the content is a place, not a question:** a menu, a set of filters, a long list. A short question wants a `Dialog`; one that must be answered wants an `AlertDialog`; a few controls that leave the page usable want a `Popover`.
 * - **Pick the side by what it holds:** `start` for the menu (where the menu button sits), `end` for filters and details, `bottom` for a few actions on a phone, within reach of the thumb.
 * - **Always give it a title** — it names the sheet — and keep the actions in the footer, which stays at the bottom while the body scrolls.
 * - **A sheet always leaves a strip of the page in sight,** so it reads as something on top of the page, not a new page. Never open one from another.
 *
 * ### Key Features
 * - **Three sides** — `start` and `end` (logical: they swap in a right-to-left page) take the full height; `bottom` takes the full width and only the height it needs.
 * - **Two widths** for side sheets — `sm` 384px and `md` 560px, always leaving a 32px strip of scrim.
 * - **`initialFocus`** — `first` (the first control, the default) or `title` (for a menu of links).
 * - **A Close button** in the corner, named by `closeLabel`, so a sheet cannot be built without a way out.
 * - **Modal, always** — `aria-modal` is ours to add, as in `Dialog`; there is no `modal` prop.
 * - **Reduced motion and `forced-colors`** — the sheet stops sliding when asked, and draws a solid edge when the system drops shadows.
 * - **Pass-through** — every other prop of Radix `Dialog.Content` (`onOpenAutoFocus`, `onEscapeKeyDown`, `onInteractOutside`…) goes to Radix; `ref` points to the panel `<div>`.
 *
 * ### Patterns
 * - [Site Header](?path=/docs/design-system-patterns-page-sections-site-header--docs) — the phone menu, from the start edge.
 * - [Filter Bar](?path=/docs/design-system-patterns-page-sections-filter-bar--docs) — the phone filters, from the end edge, applied with one button.
 *
 * @summary Modal dialog that slides in from an edge: phone menu, filters, side details.
 * @import import { SheetContent } from '@/components/design-system';
 */
export function SheetContent({ ref, ...props }: SheetContentProps & { ref?: Ref<HTMLDivElement> }) {
  const {
    side = 'end',
    size = 'sm',
    initialFocus = 'first',
    closeLabel = 'Close',
    children,
    className,
    onOpenAutoFocus,
    ...contentProps
  } = props;

  const sheetRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, sheetRef);

  function handleOpenAutoFocus(event: Event) {
    onOpenAutoFocus?.(event);
    if (initialFocus !== 'title' || event.defaultPrevented) return;

    event.preventDefault();
    const title = sheetRef.current?.querySelector<HTMLElement>('[data-sheet-title]');
    (title ?? sheetRef.current)?.focus();
  }

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className={styles.overlay} />
      <RadixDialog.Content
        ref={composedRef}
        aria-modal
        data-side={side}
        onOpenAutoFocus={handleOpenAutoFocus}
        className={clsx(styles.content, styles[`size-${size}` as keyof typeof styles], className)}
        {...contentProps}
      >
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
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}

/* ---------------------------------------------------------------
 * SheetTitle
 *
 * `tabindex="-1"` is what lets `initialFocus="title"` land on it.
 * --------------------------------------------------------------- */

/**
 * The heading that names the sheet (Radix links it with `aria-labelledby`), drawn as an `<h2>`
 * `Heading` at size `md`. Required in every sheet. It takes `tabindex="-1"`, so
 * `initialFocus="title"` can land on it. Every other prop goes to the `Heading`; `ref` points to
 * the `<h2>`.
 *
 * @import import { SheetTitle } from '@/components/design-system';
 */
export function SheetTitle({
  children,
  className,
  ref,
  ...titleProps
}: SheetTitleProps & { ref?: Ref<HTMLHeadingElement> }) {
  return (
    <RadixDialog.Title asChild>
      <Heading
        ref={ref}
        level={2}
        size="md"
        tabIndex={-1}
        data-sheet-title=""
        className={clsx(styles.title, className)}
        {...titleProps}
      >
        {children}
      </Heading>
    </RadixDialog.Title>
  );
}

/* ---------------------------------------------------------------
 * SheetDescription
 * --------------------------------------------------------------- */

/* The ref is the paragraph `Text` renders, so it is typed as loosely as `Text`
   itself rather than as the `<p>` Radix would have rendered. */
/**
 * One optional line under the title that adds to it (Radix links it with `aria-describedby`),
 * drawn as a `<p>` `Text` at size `md`. Leave it out when the title says it all. Every other prop
 * goes to the `Text`; `ref` points to the `<p>`.
 *
 * @import import { SheetDescription } from '@/components/design-system';
 */
export function SheetDescription({
  children,
  className,
  ref,
  ...descriptionProps
}: SheetDescriptionProps & { ref?: Ref<HTMLElement> }) {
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
 * SheetBody and SheetFooter
 * --------------------------------------------------------------- */

/**
 * The part of the sheet that scrolls, between the title and the footer: the menu, the filters, the
 * details. Every other prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { SheetBody } from '@/components/design-system';
 */
export function SheetBody({
  children,
  className,
  ref,
  ...bodyProps
}: SheetBodyProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.body, className)} {...bodyProps}>
      {children}
    </div>
  );
}

/**
 * The row of actions at the bottom, such as Apply and Clear for filters. It stays in sight while
 * the body scrolls, and its buttons stack full width on a narrow screen. Every other prop goes to
 * the `<div>`; `ref` points to it.
 *
 * @import import { SheetFooter } from '@/components/design-system';
 */
export function SheetFooter({
  children,
  className,
  ref,
  ...footerProps
}: SheetFooterProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.footer, className)} {...footerProps}>
      {children}
    </div>
  );
}
