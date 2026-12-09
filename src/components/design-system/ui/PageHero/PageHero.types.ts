import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { IconName } from '../Icon';

/* ---------------------------------------------------------------
 * Props
 *
 * PageHero opens a page: its one level 1 heading, a line that says
 * what the page is for, an optional decorative icon above them, and
 * optional children under them, such as a search field or a pair of
 * buttons. It centres in its container and keeps to a readable width.
 * --------------------------------------------------------------- */

export interface PageHeroProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  /** The page's title, rendered as its `h1` in the display scale. */
  title: ReactNode;
  /** One or two sentences under the title: what the page is for. */
  description?: ReactNode;
  /** One of the icons the design system ships, drawn in a soft circle above the title. Decorative. */
  icon?: IconName;
  /** What follows the text, such as a search field or actions. A search field at `inline-size: 100%` fills the column. */
  children?: ReactNode;
}
