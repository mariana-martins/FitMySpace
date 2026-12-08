import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { DS_ICONS, Icon } from '../Icon';
import styles from './Link.module.css';
import clsx from 'clsx';

import type { LinkProps } from './Link.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Link
 *
 * A native <a>, or the child element through Radix Slot when
 * `asChild` is set (e.g. Next.js <Link>). No client hooks, so it
 * renders on the server.
 *
 * The standalone underline is a background gradient, not a border:
 * it grows from the left on hover and leaves towards the right,
 * because only `background-size` is animated while the position
 * jumps between the two ends. A gradient on an inline-block is one
 * box, so a link that wraps gets one underline under its last line:
 * `animated={false}` swaps it for a text decoration under each line.
 * --------------------------------------------------------------- */

export function Link({ ref, ...props }: LinkProps & { ref?: Ref<HTMLAnchorElement> }) {
  const {
    appearance = 'inline',
    size,
    animated = true,
    icon,
    opensInNewTab = false,
    stretched = false,
    asChild = false,
    className,
    children,
    rel,
    ...rest
  } = props;

  const Component = asChild ? Slot : 'a';

  return (
    <Component
      ref={ref}
      className={clsx(
        styles.link,
        styles[appearance],
        appearance === 'standalone' && size && styles[`size-${size}` as keyof typeof styles],
        appearance === 'standalone' && !animated && styles['static-underline'],
        stretched && styles.stretched,
        className,
      )}
      data-link-stretched={stretched || undefined}
      target={opensInNewTab ? '_blank' : undefined}
      rel={opensInNewTab ? clsx('noopener noreferrer', rel) : rel}
      {...rest}
    >
      {icon && <Icon className={styles['start-icon']}>{DS_ICONS[icon].icon}</Icon>}
      <Slottable>{children}</Slottable>
      {opensInNewTab && (
        <>
          <Icon className={styles['new-tab-icon']}>{DS_ICONS['arrow-up-right'].icon}</Icon>
          <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
        </>
      )}
    </Component>
  );
}
