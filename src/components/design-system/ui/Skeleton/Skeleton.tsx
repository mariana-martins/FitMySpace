import type { CSSProperties, Ref } from 'react';
import styles from './Skeleton.module.css';
import clsx from 'clsx';

import type { SkeletonProps } from './Skeleton.types';

/* ---------------------------------------------------------------
 * Skeleton
 *
 * Presentational and hidden from assistive technology. Radix has no
 * primitive for it. No client hooks, so it renders on the server.
 * --------------------------------------------------------------- */

/**
 * The `Skeleton` component is a softly pulsing placeholder that holds the shape of content while it loads, so the page does not jump when the content arrives.
 *
 * ### Best Practices
 * - **Match the layout:** Mirror the real content: an image block, a title line, two lines of text. A skeleton that looks nothing like the result makes the page jump anyway.
 * - **Announce the loading on the container:** Skeletons are hidden from screen readers. Set `aria-busy="true"` on the region that is loading and add a visually hidden `role="status"` message such as "Loading products…"; remove both when the content arrives.
 * - **Only for short waits:** Use skeletons for content that arrives in a few seconds. For long tasks, show progress or a message.
 * - **Not for actions:** Do not use a skeleton for a button or field people can already use.
 *
 * ### Key Features
 * - **3 shapes** — `text` (one or more lines, sized like `Text` sm / md / lg), `rectangle` (images and blocks) and `circle` (avatars and icons).
 * - **Text rhythm** — a text bar is one line tall at the size it replaces, so stacked lines keep the spacing of real text; the last of several lines is shorter.
 * - **Calm motion** — a slow pulse between two pale neutrals; it stops with `prefers-reduced-motion`.
 * - **Hidden from assistive technology** — always `aria-hidden`; Windows High Contrast keeps an outline.
 * - **Pass-through** — every other `<span>` prop (`id`, `aria-*`…) goes to the `<span>`; `ref` points to it.
 *
 * ### Patterns
 * - [Results States](?path=/docs/design-system-patterns-tasks-results-states--docs) — loading, products, no products and a failed request in the same place.
 *
 * @summary Pulsing placeholder that holds the shape of content while it loads.
 * @import import { Skeleton } from '@/components/design-system';
 */
export function Skeleton({ ref, ...props }: SkeletonProps & { ref?: Ref<HTMLSpanElement> }) {
  const {
    shape = 'text',
    size = 'md',
    lines = 1,
    width,
    height,
    className,
    style,
    ...rest
  } = props;

  const dimensionStyle: CSSProperties = { inlineSize: width, blockSize: height, ...style };
  const lineCount = shape === 'text' ? Math.max(1, Math.floor(lines)) : 1;

  if (lineCount > 1) {
    return (
      <span
        ref={ref}
        className={clsx(styles.lines, styles[`size-${size}` as keyof typeof styles], className)}
        style={dimensionStyle}
        aria-hidden="true"
        {...rest}
      >
        {Array.from({ length: lineCount }, (_, lineIndex) => (
          <span
            key={lineIndex}
            className={clsx(
              styles.skeleton,
              styles.text,
              lineIndex === lineCount - 1 && styles['last-line'],
            )}
          />
        ))}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      className={clsx(
        styles.skeleton,
        styles[shape],
        shape === 'text' && styles[`size-${size}` as keyof typeof styles],
        className,
      )}
      style={dimensionStyle}
      aria-hidden="true"
      {...rest}
    />
  );
}
