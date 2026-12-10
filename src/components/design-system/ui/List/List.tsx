import type { ElementType, Ref } from 'react';
import { DS_ICONS, Icon } from '../Icon';
import styles from './List.module.css';
import clsx from 'clsx';

import type { ListItemProps, ListProps } from './List.types';

/* ---------------------------------------------------------------
 * List
 *
 * A `<ul>` (or `<ol>`) of rows. The rows take their size and look from
 * the list's classes, so no context is needed and both parts render on
 * the server.
 *
 * `role="list"` is written out on purpose: with `list-style: none`,
 * Safari stops telling VoiceOver that a list is a list, and the count
 * ("list, 4 items") is part of what the reader needs.
 * --------------------------------------------------------------- */

/**
 * The `List` component shows rows about one kind of thing — saved products, rooms, stores — each a `ListItem` with up to four parts: something at the start, a title, a description under it, and something at the end. It is the shape of Material lists and most design systems, so the same component carries a list of links, a list of actions or a list of choices.
 *
 * ### Best Practices
 * - **One kind of thing per list:** every row should answer the same question. Mixed content is a page section, not a list.
 * - **Pick the start by what helps recognition:** `icon` for a category (a room), `leading` for a picture of the actual thing (a product). Leave it out when the title says enough.
 * - **One action at the end, at most:** a `Button`, or a short fact such as a `Badge` or a price. More than one action belongs on the item's own page.
 * - **Name each action after its row:** "Remove Oak wall shelf", with the item's name in screen-reader-only text, so a list of buttons is not "Remove, Remove, Remove".
 * - **A whole clickable row is a stretched link:** put `<Link stretched>` in the title. A trailing button still gets its own clicks.
 * - **For choices, let the control fill the row:** a `Checkbox` or `Switch` as the item's content keeps its own label and hint.
 *
 * ### Key Features
 * - **2 appearances** — `plain` (on the page, rows aligned with the text around them) and `outline` (inside a bordered surface).
 * - **2 sizes** — `sm` (48px rows, label-md titles) and `md` (56px rows, label-lg titles).
 * - **Inset dividers** — a faint line between rows that starts where the text starts; turn them off with `dividers={false}`.
 * - **Clickable rows** — a stretched link title gives the row a hover fill and an inset focus ring; in a plain list the row steps out so its text stays aligned.
 * - **List semantics kept** — `role="list"` is written out, because Safari drops it from an unstyled list, and `as="ol"` gives an ordered list.
 * - **Server-rendered** — no state and no client hooks.
 * - **Pass-through** — every other `<ul>` or `<ol>` prop (`id`, `aria-*`…) goes to the list; `ref` points to it.
 *
 * ### Patterns
 * - [Site Header](?path=/docs/design-system-patterns-page-sections-site-header--docs) — the brand and the main sections, folding into a menu sheet on a phone.
 * - [Page Layout](?path=/docs/design-system-patterns-pages-page-layout--docs) — header, one main area and footer, one h1 and the same section rhythm.
 *
 * @summary Rows about one kind of thing, each a ListItem with start, title, description, end.
 * @import import { List } from '@/components/design-system';
 */
export function List({ ref, ...props }: ListProps & { ref?: Ref<HTMLElement> }) {
  const {
    as = 'ul',
    appearance = 'plain',
    size = 'md',
    dividers = true,
    className,
    ...rest
  } = props;
  // `ul` or `ol`; typed loosely, as `Text` types its own element.
  const Component = as as ElementType;

  return (
    <Component
      ref={ref}
      role="list"
      className={clsx(
        styles.list,
        styles[appearance],
        styles[`size-${size}` as keyof typeof styles],
        dividers && styles.dividers,
        className,
      )}
      {...rest}
    />
  );
}

/* ---------------------------------------------------------------
 * ListItem
 *
 * The title takes the row's title style unless it brings its own (a
 * Checkbox or Switch keeps its label). A title that is a stretched
 * Link turns the whole row into its click area; the trailing slot sits
 * above that area, so a button there still gets its own clicks.
 * --------------------------------------------------------------- */

/**
 * One row of a `List`, in four slots. `children` is the title: a string, a `Link` (with
 * `stretched`, the whole row is its click area), or a whole `Checkbox` or `Switch`. `description`
 * goes under it. The start is `icon` (a name, in a soft circle) or `leading` (a picture), never
 * both. `trailing` holds an action or a short fact: a `Button`, a `Badge`, a price. Every other
 * prop goes to the `<li>`; `ref` points to it.
 *
 * @import import { ListItem } from '@/components/design-system';
 */
export function ListItem({ ref, ...props }: ListItemProps & { ref?: Ref<HTMLLIElement> }) {
  const { icon, leading, description, trailing, children, className, ...rest } = props;

  return (
    <li ref={ref} className={clsx(styles.item, className)} {...rest}>
      {icon && (
        <span className={styles.leading}>
          <Icon className={styles['leading-icon']}>{DS_ICONS[icon].icon}</Icon>
        </span>
      )}
      {leading && <span className={styles['leading-custom']}>{leading}</span>}

      <div className={styles.text}>
        <div className={styles.title}>{children}</div>
        {description && <div className={styles.description}>{description}</div>}
      </div>

      {trailing && <div className={styles.trailing}>{trailing}</div>}
    </li>
  );
}
