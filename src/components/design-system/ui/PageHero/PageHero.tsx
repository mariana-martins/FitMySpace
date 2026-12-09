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
