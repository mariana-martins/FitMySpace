'use client';

import { createContext, useContext, useId } from 'react';
import * as RadixPopover from '@radix-ui/react-popover';
import styles from './Popover.module.css';
import { Heading } from '../Typography';
import clsx from 'clsx';

import type {
  PopoverContentProps,
  PopoverFooterProps,
  PopoverSize,
  PopoverTitleProps,
} from './Popover.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Popover
 *
 * Built on Radix Popover. Radix gives the panel `role="dialog"` but
 * leaves its name to the author, so `PopoverContent` points
 * `aria-labelledby` at the `PopoverTitle` through this context.
 * --------------------------------------------------------------- */

const SIDE_OFFSET_PX = 8;
const COLLISION_PADDING_PX = 16;

const PopoverTitleIdContext = createContext<string | undefined>(undefined);

/**
 * The root of a `Popover`: Radix `Popover.Root`, which holds the open state and wraps
 * `PopoverTrigger` and `PopoverContent`. Leave it uncontrolled, or pass `open` and `onOpenChange`
 * to open it from code. It renders no element of its own.
 *
 * @import import { Popover } from '@/components/design-system';
 */
export const Popover = RadixPopover.Root;

/* ---------------------------------------------------------------
 * PopoverTrigger and PopoverClose
 *
 * Deliberately unstyled: both take `asChild`, so the app's own `Button`
 * stays the thing you see.
 * --------------------------------------------------------------- */

/**
 * The button the panel belongs to: Radix `Popover.Trigger`, unstyled. Wrap the app's own `Button`
 * with `asChild`; Radix sets its `aria-expanded` and returns focus to it on close.
 *
 * @import import { PopoverTrigger } from '@/components/design-system';
 */
export const PopoverTrigger = RadixPopover.Trigger;
/**
 * Closes the panel: Radix `Popover.Close`, unstyled. Wrap a `Button` in `PopoverFooter` with
 * `asChild`, such as Done after picking filters. A click outside and Escape close it too.
 *
 * @import import { PopoverClose } from '@/components/design-system';
 */
export const PopoverClose = RadixPopover.Close;

/* ---------------------------------------------------------------
 * PopoverContent
 *
 * The panel, in a portal so no `overflow` on the page can clip it.
 * It has no arrow: the gap and the shadow already tie it to its
 * trigger, and the panel stays a plain card like the Select list.
 * --------------------------------------------------------------- */

function sizeClass(size: PopoverSize) {
  return styles[`size-${size}` as keyof typeof styles];
}

/**
 * A `Popover` is a small panel of controls that belongs to the button that opened it: the stores to filter by, a few display options. It is built on Radix Popover. The panel is a `role="dialog"` that is **not modal** — the page stays usable, there is no scrim, and a click anywhere else closes it — which is what tells it apart from a `Dialog`.
 *
 * You compose it like `Dialog`: `PopoverTrigger`, then `PopoverContent` with a `PopoverTitle`, the controls, and an optional `PopoverFooter` with a `PopoverClose`.
 *
 * ### Best Practices
 * - **Reach for it for a few controls about one thing,** next to the button that names it. A form with a Save step, or anything that must be answered, wants a `Dialog`; one short thought about a control wants a `Tooltip`.
 * - **Always give it a title,** the same word as the trigger ("Stores"): it names the panel, so a screen reader says "Stores, dialog" when the focus moves in. When the panel needs no visible heading, pass `aria-label` to `PopoverContent` instead.
 * - **Apply each change at once,** as the filter bar does, and say the result on the page (a `role="status"` count). A "Done" in the footer only closes the panel.
 * - **Keep it short:** it is capped by the space on screen and scrolls past it, but a popover that scrolls is a page squeezed into a corner. On a phone, put the same controls in a `Dialog`.
 * - **Never nest one popover in another.**
 *
 * ### Key Features
 * - **Two widths** — `sm` 288px and `md` 384px, each capped by the space on screen.
 * - **Placed by Radix** — `side` (`bottom` by default) and `align` (`start`), flipped and shifted to stay 16px inside the window.
 * - **Focus** — moves to the first control on open and back to the trigger on Escape or Done; the trigger says `aria-expanded`.
 * - **Named** — `PopoverContent` points `aria-labelledby` at its `PopoverTitle`, or uses your `aria-label`.
 * - **Reduced motion and `forced-colors`** — the panel stops scaling in when asked, and draws a solid edge when the system drops shadows.
 * - **Pass-through** — every other prop of Radix `Popover.Content` (`side`, `align`, `sideOffset`, `onOpenAutoFocus`…) goes to Radix; `ref` points to the panel.
 *
 * ### Patterns
 * - [Filter Bar](?path=/docs/design-system-patterns-page-sections-filter-bar--docs) — the store filter in a popover on a wide screen, beside the room chips.
 *
 * @summary Non-modal panel of controls that belongs to the button that opened it.
 * @import import { PopoverContent } from '@/components/design-system';
 */
export function PopoverContent({
  ref,
  ...props
}: PopoverContentProps & { ref?: Ref<HTMLDivElement> }) {
  const {
    size = 'sm',
    side = 'bottom',
    align = 'start',
    sideOffset = SIDE_OFFSET_PX,
    collisionPadding = COLLISION_PADDING_PX,
    className,
    children,
    ...contentProps
  } = props;

  const titleId = useId();
  const isNamedByAuthor = Boolean(contentProps['aria-label'] ?? contentProps['aria-labelledby']);

  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        ref={ref}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        aria-labelledby={isNamedByAuthor ? undefined : titleId}
        className={clsx(styles.content, sizeClass(size), className)}
        {...contentProps}
      >
        <PopoverTitleIdContext.Provider value={titleId}>{children}</PopoverTitleIdContext.Provider>
      </RadixPopover.Content>
    </RadixPopover.Portal>
  );
}

/* ---------------------------------------------------------------
 * PopoverTitle
 * --------------------------------------------------------------- */

/**
 * The heading that names the panel, drawn as an `<h2>` `Heading` at size `sm`. `PopoverContent`
 * points `aria-labelledby` at it, so put one in every popover unless the content has its own
 * `aria-label`. Every other prop goes to the `Heading`; `ref` points to the `<h2>`.
 *
 * @import import { PopoverTitle } from '@/components/design-system';
 */
export function PopoverTitle({
  children,
  className,
  ref,
  ...titleProps
}: PopoverTitleProps & { ref?: Ref<HTMLHeadingElement> }) {
  const titleId = useContext(PopoverTitleIdContext);

  return (
    <Heading
      ref={ref}
      id={titleId}
      level={2}
      size="sm"
      className={clsx(styles.title, className)}
      {...titleProps}
    >
      {children}
    </Heading>
  );
}

/* ---------------------------------------------------------------
 * PopoverFooter
 * --------------------------------------------------------------- */

/**
 * The row of actions at the bottom of the panel, such as Clear and Done, aligned to the end and
 * wrapping when they do not fit. Every other prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { PopoverFooter } from '@/components/design-system';
 */
export function PopoverFooter({
  children,
  className,
  ref,
  ...footerProps
}: PopoverFooterProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={clsx(styles.footer, className)} {...footerProps}>
      {children}
    </div>
  );
}
