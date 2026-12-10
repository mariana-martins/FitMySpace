import { Heading, Text } from '../Typography';
import styles from './PageHero.module.css';
import { DS_ICONS, Icon } from '../Icon';
import clsx from 'clsx';

import type { PageHeroProps } from './PageHero.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * PageHero
 *
 * Presentational and static: no client hooks, so it renders on the
 * server. The title is always the page's `h1`; the icon is hidden
 * from assistive technology.
 * --------------------------------------------------------------- */

/**
 * The `PageHero` component opens a page: its one level 1 heading, a line that says what the page is for, and, when the page has one, the first thing to do there, such as a search field.
 *
 * ### Best Practices
 * - **One per page, at the top:** the title is always the page's `h1`. Below the top level, put the `Breadcrumb` above it.
 * - **Say what the page is for:** keep the `description` to one or two sentences; longer copy belongs in a section of its own.
 * - **An icon only when it adds something:** a clock for what is new, nothing on a page whose title says it all. It is decorative and hidden from screen readers.
 * - **Lead to one thing:** the children are the first step on the page, a search field or a button or two, not a menu.
 *
 * ### Key Features
 * - **Display type** — the title uses the display scale, the line under it the large body text in the quiet colour.
 * - **Readable** — the column keeps to `semantic.size.prose` and centres in any container; a search field at full width is as wide as the text.
 * - **Server-rendered** — no client hooks.
 * - **Pass-through** — every other `<div>` prop (`id`, `aria-*`…) goes to the root `<div>`; `ref` points to it.
 *
 * ### Patterns
 * - [Page Layout](?path=/docs/design-system-patterns-pages-page-layout--docs) — the frame every page shares, and when its `h1` is a hero.
 * - [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — a hero that leads to the search, then the filters and the results.
 *
 * @summary Opens a page: its h1, a line about the page and its first action.
 * @import import { PageHero } from '@/components/design-system';
 */
export function PageHero({ ref, ...props }: PageHeroProps & { ref?: Ref<HTMLDivElement> }) {
  const { title, description, icon, className, children, ...rest } = props;

  return (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      {icon && (
        <span className={styles.icon}>
          <Icon className={styles['icon-glyph']}>{DS_ICONS[icon].icon}</Icon>
        </span>
      )}
      <div className={styles.text}>
        <Heading level={1} displaySize="md" className={styles.title}>
          {title}
        </Heading>
        {description && (
          <Text as="p" size="lg" className={styles.description}>
            {description}
          </Text>
        )}
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
