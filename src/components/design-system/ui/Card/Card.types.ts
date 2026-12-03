import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/* ---------------------------------------------------------------
 * Types
 * --------------------------------------------------------------- */

export type CardAppearance = 'raised' | 'outline';
export type CardPadding = 'sm' | 'md' | 'lg';
export type CardMediaAspectRatio = 'square' | 'landscape' | 'wide';
/** The `semantic.breakpoint.*` widths a ratio can change at: sm 640, md 768, lg 1024, xl 1280. */
export type CardMediaBreakpoint = 'sm' | 'md' | 'lg' | 'xl';
/**
 * A ratio per screen width, smallest first: `initial` applies from 0, and each breakpoint from its
 * width up, until a larger one is set. E.g. `{ initial: 'landscape', sm: 'square' }`.
 */
export type CardMediaResponsiveAspectRatio = { initial: CardMediaAspectRatio } & Partial<
  Record<CardMediaBreakpoint, CardMediaAspectRatio>
>;

/* ---------------------------------------------------------------
 * Card props
 *
 * A Card is a surface that groups content about one thing, such as
 * a product. It is presentational: it renders a <div>, or with
 * `asChild` (Radix Slot) the element you pass, e.g. <article> in a
 * product grid or <li> in a list.
 *
 * Compose its content (CardMedia, Heading, Text, Badge, Link)
 * instead of passing it as props. To make the whole card a link,
 * put a `<Link stretched>` in its title.
 * --------------------------------------------------------------- */

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  /** A soft shadow (`raised`, default) or a 1px border (`outline`). */
  appearance?: CardAppearance;
  /** Inner padding and the gap between its children. Defaults to `md`. */
  padding?: CardPadding;
  /** Render as the child element (Radix Slot), e.g. `<article>` or `<li>`. */
  asChild?: boolean;
}

/* ---------------------------------------------------------------
 * CardMedia props
 *
 * A frame for the card's image or video: a fixed aspect ratio,
 * rounded corners and a placeholder colour while the image loads.
 * The child (<img>, Next.js <Image fill>, <video>) is cropped to
 * fill it.
 * --------------------------------------------------------------- */

export interface CardMediaProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * `square` (1:1), `landscape` (4:3, default) or `wide` (16:9). Pass an object to change it with
   * the screen width, e.g. `{ initial: 'landscape', sm: 'square' }`.
   */
  aspectRatio?: CardMediaAspectRatio | CardMediaResponsiveAspectRatio;
  /** The image or video. Give it `alt=""` when the card title already names it. */
  children: ReactNode;
}
