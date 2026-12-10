'use client';

import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { useControllableState } from '@radix-ui/react-use-controllable-state';
import * as RadixTooltip from '@radix-ui/react-tooltip';
import styles from './Tooltip.module.css';
import clsx from 'clsx';

import type {
  TooltipContentProps,
  TooltipProps,
  TooltipProviderProps,
  TooltipTriggerProps,
} from './Tooltip.types';

import type { RefObject, Ref } from 'react';

/* ---------------------------------------------------------------
 * Tooltip
 *
 * Built on Radix Tooltip. Only `TooltipContent` is drawn here: the
 * provider, the root and the trigger are Radix's own, passed through
 * so the app can configure the delay and render its own control.
 * --------------------------------------------------------------- */

const SIDE_OFFSET_PX = 12;
const ARROW_WIDTH_PX = 12;
const ARROW_HEIGHT_PX = 8;

/* ---------------------------------------------------------------
 * Moving from one trigger to the next
 *
 * When the pointer leaves a trigger, Radix keeps the bubble open while
 * the pointer crosses the area between the trigger and the bubble, so
 * the reader can move onto it (WCAG 1.4.13). While that area is live,
 * the provider ignores every other trigger: in a toolbar, the next
 * button's tooltip waited, sometimes for seconds, until the pointer
 * happened to leave the area. So the provider remembers the open
 * tooltip, and entering another trigger closes it, which ends the
 * crossing and lets the new one open.
 * --------------------------------------------------------------- */

type CloseTooltip = () => void;

const OpenTooltipContext = createContext<RefObject<CloseTooltip | null> | null>(null);
const TooltipCloseOthersContext = createContext<() => void>(() => undefined);

/**
 * Wraps the tooltips of a subtree so they share one delay and one timer: the first takes
 * `delayDuration` (700ms by default), the ones after it appear at once until `skipDelayDuration`
 * passes. Every tooltip needs one above it; wrap a toolbar or a page, not each tooltip. Radix
 * `Tooltip.Provider`; it renders no element of its own.
 *
 * @import import { TooltipProvider } from '@/components/design-system';
 */
export function TooltipProvider(providerProps: TooltipProviderProps) {
  const closeOpenTooltipRef = useRef<CloseTooltip | null>(null);

  return (
    <OpenTooltipContext.Provider value={closeOpenTooltipRef}>
      <RadixTooltip.Provider {...providerProps} />
    </OpenTooltipContext.Provider>
  );
}

/**
 * The root of one tooltip: holds its open state and wraps `TooltipTrigger` and `TooltipContent`.
 * Leave it uncontrolled; `delayDuration` overrides the provider's delay for this one. Entering
 * another trigger closes it at once. It renders no element of its own.
 *
 * @import import { Tooltip } from '@/components/design-system';
 */
export function Tooltip({ open: openProp, defaultOpen, onOpenChange, ...rootProps }: TooltipProps) {
  const closeOpenTooltipRef = useContext(OpenTooltipContext);
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
    caller: 'Tooltip',
  });

  const close = useCallback(() => setOpen(false), [setOpen]);

  useEffect(() => {
    if (!closeOpenTooltipRef) return;
    if (open) {
      closeOpenTooltipRef.current = close;
    } else if (closeOpenTooltipRef.current === close) {
      closeOpenTooltipRef.current = null;
    }
  }, [open, close, closeOpenTooltipRef]);

  const closeOthers = useCallback(() => {
    const closeOpenTooltip = closeOpenTooltipRef?.current;
    if (closeOpenTooltip && closeOpenTooltip !== close) closeOpenTooltip();
  }, [close, closeOpenTooltipRef]);

  return (
    <TooltipCloseOthersContext.Provider value={closeOthers}>
      <RadixTooltip.Root open={open} onOpenChange={setOpen} {...rootProps} />
    </TooltipCloseOthersContext.Provider>
  );
}

/**
 * The control the tooltip describes: Radix `Tooltip.Trigger`, which puts `aria-describedby` on it
 * while the tooltip shows. Wrap a focusable control with `asChild`, such as an icon-only `Button`,
 * never plain text. Every other prop goes to the `<button>` (or to the child with `asChild`);
 * `ref` points to it.
 *
 * @import import { TooltipTrigger } from '@/components/design-system';
 */
export function TooltipTrigger({
  onPointerEnter,
  ref,
  ...triggerProps
}: TooltipTriggerProps & { ref?: Ref<HTMLButtonElement> }) {
  const closeOthers = useContext(TooltipCloseOthersContext);

  return (
    <RadixTooltip.Trigger
      ref={ref}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        closeOthers();
      }}
      {...triggerProps}
    />
  );
}

/**
 * A `Tooltip` is one short thought about a control, shown while that control is hovered or focused. It is built on Radix Tooltip, which owns the delay, the `role="tooltip"` bubble, the `aria-describedby` it puts on the trigger, Escape and the flip when the bubble would leave the screen. Wrap the tooltips of a subtree in one `TooltipProvider` so they share a delay and a timer.
 *
 * A tooltip is optional reading. It is hidden until it is asked for, and a touchscreen never asks for it, so anything the reader has to know belongs on the page.
 *
 * ### Best Practices
 * - **Never for essential information:** a limit, a consequence or a password rule goes next to the thing it describes, where it stays. A tooltip is for the nice-to-know — what an icon means, what a button will do.
 * - **The control keeps its own name:** an icon-only `Button` still needs `aria-label`. The tooltip describes the control, it does not name it, and a screen reader reads the two in one breath.
 * - **Do not repeat the label:** a tooltip that says "Clear" on a button named "Clear" is read twice and tells nobody anything. Say what happens instead: "Clears every filter in this search".
 * - **Text only:** the bubble goes away the moment the pointer leaves the control, so a link or a button inside it could never be reached.
 * - **Never on a disabled control:** a disabled control fires no pointer events, so its tooltip would never open and the reason would stay hidden. Put the reason on the page, next to it.
 * - **Keep it to a sentence:** the bubble wraps at 240px. Two sentences is the most it should hold.
 *
 * ### Key Features
 * - **Reversed surface** — `background.inverse` with `text.inverse` and `shadow.floating`, so it never reads as part of the page it describes.
 * - **Above everything** — `semantic.layer.floating`, so it still shows over an open dialog, next to a select list.
 * - **Points at the control** — a filled arrow, with `side`, `align` and `sideOffset` from Radix.
 * - **One shared delay** — `TooltipProvider` sets `delayDuration` (700ms by default) and `skipDelayDuration`, so the first tooltip waits and the ones after it appear at once.
 * - **`body-sm` at 240px** — the small text role and a width that keeps the lines short.
 * - **Moving along a toolbar** — entering the next trigger closes the open tooltip at once, so the next one is never held back while the pointer crosses towards the first bubble.
 * - **Reduced motion and `forced-colors`** — the bubble stops moving when it is asked to, and takes the reader's system colours with a drawn edge.
 * - **Pass-through** — every other prop of Radix `Tooltip.Content` (`side`, `align`, `sideOffset`…) goes to Radix; `ref` points to the bubble.
 *
 * ### Patterns
 * - [Icon Toolbar](?path=/docs/design-system-patterns-page-sections-icon-toolbar--docs) — icon buttons with tooltips, one Tab stop and arrow keys along the row.
 *
 * @summary One short hint about a control, shown while it is hovered or focused.
 * @import import { TooltipContent } from '@/components/design-system';
 */
export function TooltipContent({
  children,
  className,
  side = 'top',
  sideOffset = SIDE_OFFSET_PX,
  ref,
  ...contentProps
}: TooltipContentProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <RadixTooltip.Portal>
      <RadixTooltip.Content
        ref={ref}
        side={side}
        sideOffset={sideOffset}
        className={clsx(styles.content, className)}
        {...contentProps}
      >
        {children}
        <RadixTooltip.Arrow
          className={styles.arrow}
          width={ARROW_WIDTH_PX}
          height={ARROW_HEIGHT_PX}
        />
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  );
}
