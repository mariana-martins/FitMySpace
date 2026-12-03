import { Slot } from '@radix-ui/react-slot';
import styles from './Card.module.css';
import clsx from 'clsx';

import type { CardMediaBreakpoint, CardMediaProps, CardProps } from './Card.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Card
 *
 * A surface for one item, built for composition. With `asChild`,
 * Radix Slot merges the classes onto the child element. No client
 * hooks, so it renders on the server.
 *
 * The card is the positioned ancestor of a `<Link stretched>`, so
 * that link's click area and focus ring cover the whole card.
 * --------------------------------------------------------------- */

export function Card({ ref, ...props }: CardProps & { ref?: Ref<HTMLDivElement> }) {
  const { appearance = 'raised', padding = 'md', asChild = false, className, ...rest } = props;
  const Component = asChild ? Slot : 'div';

  return (
    <Component
      ref={ref}
      className={clsx(
        styles.card,
        styles[appearance],
        styles[`padding-${padding}` as keyof typeof styles],
        className,
      )}
      {...rest}
    />
  );
}

/* ---------------------------------------------------------------
 * CardMedia
 * --------------------------------------------------------------- */

const BREAKPOINTS: CardMediaBreakpoint[] = ['sm', 'md', 'lg', 'xl'];

/** One class per ratio: `ratio-square`, then `sm-ratio-landscape` and so on for each breakpoint. */
function ratioClasses(aspectRatio: NonNullable<CardMediaProps['aspectRatio']>): string[] {
  if (typeof aspectRatio === 'string') return [styles[`ratio-${aspectRatio}`]];

  const atBreakpoints = BREAKPOINTS.filter((breakpoint) => aspectRatio[breakpoint]).map(
    (breakpoint) => styles[`${breakpoint}-ratio-${aspectRatio[breakpoint]}`],
  );
  return [styles[`ratio-${aspectRatio.initial}`], ...atBreakpoints];
}

export function CardMedia({ ref, ...props }: CardMediaProps & { ref?: Ref<HTMLDivElement> }) {
  const { aspectRatio = 'landscape', className, ...rest } = props;

  return (
    <div ref={ref} className={clsx(styles.media, ratioClasses(aspectRatio), className)} {...rest} />
  );
}
