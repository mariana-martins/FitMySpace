import { Heading, Text } from '../Typography';
import styles from './EmptyState.module.css';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type { EmptyStateProps } from './EmptyState.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * EmptyState
 *
 * Presentational and static: no live region and no client hooks,
 * so it renders on the server. The icon is hidden from assistive
 * technology; the heading carries the message.
 * --------------------------------------------------------------- */

/**
 * The `EmptyState` component fills a list or page that has nothing to show, such as a search with no results or an empty saved list. It says what happened and what to do next.
 *
 * ### Best Practices
 * - **Say what happened, then what to do:** The `title` states the situation ("No products found"); the `description` offers a way forward ("Try fewer filters").
 * - **Offer one clear action:** Pass a `Button` or `Link` as children, such as "Clear filters". Keep it to one or two.
 * - **Fit the page outline:** Set `headingLevel` so the title follows the headings above it.
 * - **Announce it elsewhere:** `EmptyState` is not a live region. Announce "0 products" in a results summary that is already on the page.
 *
 * ### Key Features
 * - **Calm by default** — a search icon with a cross in a pale sage circle; pass `icon` with another name from the `DS_ICONS` registry. The icon is decorative and hidden from screen readers.
 * - **Readable** — the description keeps to a comfortable line length and the column centres in any container.
 * - **Server-rendered** — no client hooks.
 * - **Pass-through** — every other `<div>` prop (`id`, `aria-*`…) goes to the root `<div>`; `ref` points to it.
 *
 * ### Patterns
 * - [Results States](?path=/docs/design-system-patterns-tasks-results-states--docs) — loading, products, no products and a failed request in the same place.
 * - [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — the whole page: search, filters, one summary line, the products and the pages.
 * - [Page Errors](?path=/docs/design-system-patterns-pages-page-errors--docs) — a page that does not exist and a page that broke, each with a way on.
 * - [Choosing Feedback](?path=/docs/design-system-patterns-guides-choosing-feedback--docs) — field error, alert, toast, empty state or dialog: which fits which situation.
 *
 * @summary Fills an empty list or page: what happened and what to do next.
 * @import import { EmptyState } from '@/components/design-system';
 */
export function EmptyState({ ref, ...props }: EmptyStateProps & { ref?: Ref<HTMLDivElement> }) {
  const { title, headingLevel = 2, description, icon, className, children, ...rest } = props;

  return (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      <span className={styles.icon}>
        <Icon className={styles['icon-glyph']}>{DS_ICONS[icon ?? 'search-x'].icon}</Icon>
      </span>
      <Heading level={headingLevel} size="sm" className={styles.title}>
        {title}
      </Heading>
      {description && (
        <Text as="p" size="md" className={styles.description}>
          {description}
        </Text>
      )}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
