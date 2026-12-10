import styles from './SkipLink.module.css';
import clsx from 'clsx';

import type { SkipLinkProps } from './SkipLink.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * SkipLink
 *
 * A plain `<a href="#id">`: following a fragment moves the browser's
 * focus starting point and the screen reader's reading position to
 * the target, so no script is needed and it renders on the server.
 * Put it first in the body, before the header.
 * --------------------------------------------------------------- */

/**
 * The `SkipLink` is the first thing a keyboard reaches on a page: a link straight to the main content, out of sight until it takes the focus. One press of Enter passes the header and its navigation, which a keyboard user would otherwise tab through on every page (WCAG 2.4.1, Bypass Blocks).
 *
 * ### Best Practices
 * - **First in the body:** render it before the header, in the root layout, so it is the first Tab stop of every page.
 * - **Point at the main content:** `<main id="main-content">` is the default target. Give the target `tabIndex={-1}`: following the link moves the screen reader there, and the next Tab continues from the content instead of the header, in every browser, Safari included.
 * - **Keep the words plain:** "Skip to content". Use `targetId` and other words only for a page whose main job is lower down, such as "Skip to results".
 * - **Never hide it for good:** it is out of sight, not gone. `display: none` or `aria-hidden` would remove it for the people it exists for.
 *
 * ### Key Features
 * - **Shown on focus** — fixed at the top start of the window, it slides in when focused, over the header, and leaves when the focus moves on.
 * - **No script** — a plain fragment link, so it renders on the server and works before JavaScript loads.
 * - **Brand fill** — white on sage, with the shared focus ring and the floating shadow; a drawn edge in Windows High Contrast.
 * - **Reduced motion** — the slide stops when the reader asks for less motion.
 * - **Pass-through** — every other `<a>` prop (`id`, `aria-*`…) goes to the `<a>`; `ref` points to it.
 *
 * ### Patterns
 * - [Page Layout](?path=/docs/design-system-patterns-pages-page-layout--docs) — the skip link first, then the header, `<main id="main-content">` and the footer.
 *
 * @summary First focusable link on a page; jumps past the header to the main content.
 * @import import { SkipLink } from '@/components/design-system';
 */
export function SkipLink({
  targetId = 'main-content',
  children = 'Skip to content',
  className,
  ref,
  ...rest
}: SkipLinkProps & { ref?: Ref<HTMLAnchorElement> }) {
  return (
    <a ref={ref} href={`#${targetId}`} className={clsx(styles['skip-link'], className)} {...rest}>
      {children}
    </a>
  );
}
