'use client';

import * as RadixTabs from '@radix-ui/react-tabs';
import { DS_ICONS, Icon } from '../Icon';
import styles from './Tabs.module.css';
import clsx from 'clsx';

import type { TabsContentProps, TabsListProps, TabsProps, TabsTriggerProps } from './Tabs.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Tabs
 *
 * Built on Radix Tabs, which owns the ARIA tabs pattern: the roles,
 * `aria-selected`, `aria-controls` and `aria-labelledby` between each
 * tab and its panel, and the roving focus with the arrow keys, Home
 * and End. This file only draws it.
 * --------------------------------------------------------------- */

/**
 * The root of the tabs: holds the selected tab and wraps `TabsList` and the `TabsContent` panels.
 * Give it `defaultValue` (or `value` and `onValueChange` to control it); `activationMode="manual"`
 * makes Enter or Space pick a tab, for panels that are slow to show. Every other prop goes to the
 * `<div>`; `ref` points to it.
 *
 * @import import { Tabs } from '@/components/design-system';
 */
export function Tabs({ className, ref, ...rootProps }: TabsProps & { ref?: Ref<HTMLDivElement> }) {
  return <RadixTabs.Root ref={ref} className={clsx(styles.root, className)} {...rootProps} />;
}

/* ---------------------------------------------------------------
 * TabsList
 *
 * The row of tabs. On a narrow screen it scrolls sideways instead of
 * wrapping, so the tabs stay one line in the order they were written.
 * --------------------------------------------------------------- */

function sizeClass(size: NonNullable<TabsListProps['size']>) {
  return styles[`size-${size}` as keyof typeof styles];
}

/**
 * `Tabs` split one subject into a few views of the same weight and show one at a time: the details, the measurements and the stores of one product. It is built on Radix Tabs, which owns the ARIA tabs pattern — the roles, `aria-selected` and the link between each tab and its panel — and the keyboard: Tab enters the list on the selected tab, the arrow keys move along it, Home and End jump to either end, and the next Tab goes into the panel.
 *
 * You compose it from four parts: `Tabs` holds the state, `TabsList` the row of tabs, each `TabsTrigger` is one tab, and each `TabsContent` is the panel of the tab with the same `value`.
 *
 * ### Best Practices
 * - **Reach for it when the views are siblings** and people need only one at a time. If people need to compare them, put them on the page one after another; if each view is a step, use a sequence of pages, not tabs.
 * - **Two to six short tabs,** a word or two each. A list that scrolls sideways on a phone is allowed, but nobody sees the tabs past the edge.
 * - **Name the list** with `aria-label` ("Product information"), or with `aria-labelledby` pointing at the heading above it.
 * - **Tabs are not navigation:** each tab changes what this page shows, not the URL of another page. Links to other pages are a `nav` with links. When a tab should survive a reload or be shared, keep its `value` in the URL and pass it in as `value`.
 * - **Use `activationMode="manual"`** when a panel is slow to show (it loads something), so the arrow keys move without loading every panel they pass.
 * - **Disable a tab only for a moment;** a tab that never has anything to show should not be there.
 *
 * ### Key Features
 * - **Two sizes** — `sm` 40px and `md` 48px, the heights of the `Button` and the `Input`.
 * - **No box, just words and a line** — a tab has no background of its own. A hovered tab darkens and takes a faint bar, the colour of the line; the selected tab keeps the darker text and a sage bar, so the selection never rests on colour alone. The bars fade in place in 160ms instead of sliding, so they arrive with the panel. `forced-colors` paints it in the highlight colour.
 * - **`icon`** — one of the design-system icons, by name, before the words; a tab is never an icon alone.
 * - **Vertical** — `orientation="vertical"` stands the tabs on the side, with the arrow keys turned to Up and Down.
 * - **Narrow screens** — the row scrolls sideways instead of wrapping, so the tabs keep their order.
 * - **Controlled or not** — `defaultValue`, or `value` with `onValueChange` when the app owns it.
 * - **Pass-through** — every other prop of Radix `Tabs.List` (`loop`, `aria-label`…) goes to Radix; `ref` points to the `role="tablist"` element.
 *
 * ### Patterns
 * - [Product Details](?path=/docs/design-system-patterns-page-sections-product-details--docs) — the description and the measurements of one product, one tab each.
 *
 * @summary A few views of one subject, of the same weight, shown one at a time.
 * @import import { TabsList } from '@/components/design-system';
 */
export function TabsList({
  size = 'md',
  className,
  ref,
  ...listProps
}: TabsListProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <RadixTabs.List
      ref={ref}
      className={clsx(styles.list, sizeClass(size), className)}
      {...listProps}
    />
  );
}

/* ---------------------------------------------------------------
 * TabsTrigger
 *
 * A tab. The selected one takes the darker text and the indicator bar,
 * so the selection never rests on colour alone.
 * --------------------------------------------------------------- */

/**
 * One tab, inside `TabsList`. Its `value` names the `TabsContent` it shows; keep it id-like
 * (`living-room`), because Radix builds the ids behind `aria-controls` from it. `children` is the
 * visible name, required; `icon` takes a name from the design system's icons and draws it before
 * the words. Every other prop goes to the `<button>`; `ref` points to it.
 *
 * @import import { TabsTrigger } from '@/components/design-system';
 */
export function TabsTrigger({
  icon,
  children,
  className,
  ref,
  ...triggerProps
}: TabsTriggerProps & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <RadixTabs.Trigger ref={ref} className={clsx(styles.trigger, className)} {...triggerProps}>
      {icon && <Icon className={styles.icon}>{DS_ICONS[icon].icon}</Icon>}
      {children}
    </RadixTabs.Trigger>
  );
}

/* ---------------------------------------------------------------
 * TabsContent
 * --------------------------------------------------------------- */

/**
 * The panel a tab shows, with the same `value` as its `TabsTrigger`. Radix gives it
 * `role="tabpanel"` and makes it focusable, so a panel with nothing to focus inside can still be
 * reached. Every other prop goes to the `<div>`; `ref` points to it.
 *
 * @import import { TabsContent } from '@/components/design-system';
 */
export function TabsContent({
  className,
  ref,
  ...contentProps
}: TabsContentProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <RadixTabs.Content ref={ref} className={clsx(styles.content, className)} {...contentProps} />
  );
}
