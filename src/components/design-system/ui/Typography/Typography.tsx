import type {
  HeadingLevel,
  HeadingProps,
  TextProps,
  LabelProps,
  CaptionProps,
} from './Typography.types';
import { Root as RadixLabel } from '@radix-ui/react-label';
import styles from './Typography.module.css';
import type { Ref } from 'react';
import clsx from 'clsx';

/* ---------------------------------------------------------------
 * Heading
 *
 * Renders a native <h1>–<h6> element based on the `level` prop.
 * The `size` prop controls visual scale independently of semantic
 * level, allowing e.g. an h3 to look like an h2.
 * --------------------------------------------------------------- */

const HEADING_TAGS: Record<HeadingLevel, React.ElementType> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
};

/**
 * The `Heading` component is the foundation for titles across the application. It is designed with a crucial principle in mind: **decoupling visual sizing from semantic HTML structure (Accessibility & SEO)**.
 *
 * Use the `level` prop to choose the correct HTML tag (`h1` through `h6`) based on your page document outline. Then, use the `size` prop to dictate how large the text should visually appear. This allows you to render an `<h3>` that visually looks like an `<h2>`, keeping your accessibility tree perfect without compromising the design.
 *
 * `xs` is for the title of a small group of links, such as a footer column: at 16px it sits one step above `sm` links, where `sm` (20px) would outshout them.
 *
 * ### Best Practices
 * - **Follow the outline:** one `h1` per page, then levels in order without skipping one. Screen-reader users move through a page by its headings, so `level` follows the structure and `size` the look.
 * - **Titles only:** text that is only meant to stand out stays `Text` with `<strong>`; a heading that names no section adds a false stop to heading navigation.
 *
 * The values behind each size (font size, weight, line height, letter spacing) are on the [Foundation / Typography](?path=/story/design-system-foundation-typography--type-scale) page.
 *
 * **Pass-through** — every other heading prop (`id`, `aria-*`…) goes to the `<h1>`–`<h6>`; `ref` points to it.
 *
 * @summary Section title whose visual size is independent of its heading level.
 * @import import { Heading } from '@/components/design-system';
 */
export function Heading({
  level = 2,
  size = 'lg',
  displaySize,
  className,
  ref,
  ...rest
}: HeadingProps & { ref?: Ref<HTMLHeadingElement> }) {
  const Tag = HEADING_TAGS[level];
  const sizeClass = displaySize ? styles[`display-${displaySize}`] : styles[`heading-${size}`];

  return <Tag ref={ref} className={clsx(styles.base, sizeClass, className)} {...rest} />;
}

/* ---------------------------------------------------------------
 * Text
 *
 * General-purpose body text. Renders <p> by default but can
 * switch to <span> via the `as` prop.
 * --------------------------------------------------------------- */

/**
 * The `Text` component is the workhorse for all standard reading material in your application, designed to optimise legibility and accessibility.
 *
 * By default, it renders as a semantic `<p>` paragraph, which is ideal for long-form content and screen readers. If you need to drop text inside another element (like a button or a badge) where a paragraph would create invalid HTML, you can switch it to an inline element using `as="span"`. The `size` prop adjusts the body scale without affecting the underlying HTML structure.
 *
 * ### Best Practices
 * - **Real paragraphs:** keep the `<p>` for paragraphs, so screen-reader users can move through the text paragraph by paragraph; use `as="span"` inside a button, link, badge or label.
 * - **No margins to undo:** the reset removes the browser's paragraph margins, so space between blocks comes from the parent's `gap`, never from `style={{ margin: 0 }}`.
 *
 * The values behind each size (font size, weight, line height, letter spacing) are on the [Foundation / Typography](?path=/story/design-system-foundation-typography--type-scale) page.
 *
 * **Pass-through** — every other prop of the element it renders (`id`, `aria-*`…) goes to it; `ref` points to it.
 *
 * @summary Body text for standard reading material.
 * @import import { Text } from '@/components/design-system';
 */
export function Text({
  as = 'p',
  size = 'md',
  className,
  ref,
  ...rest
}: TextProps & { ref?: Ref<HTMLElement> }) {
  const Tag = as as React.ElementType;

  return (
    <Tag ref={ref} className={clsx(styles.base, styles[`body-${size}`], className)} {...rest} />
  );
}

/* ---------------------------------------------------------------
 * Label
 *
 * Renders a <span> by default for visual-only label text.
 * When `as="label"` is passed, renders Radix UI's `Label` primitive
 * (a native <label> that also prevents text selection on double-click)
 * and requires `htmlFor` to maintain proper form accessibility.
 *
 * TypeScript enforces this via a discriminated union:
 *   <Label>…</Label>                      → <span>  (htmlFor not allowed)
 *   <Label as="label" htmlFor="id">…</>   → <label> (htmlFor required)
 * --------------------------------------------------------------- */

/**
 * The `Label` component is built with strict accessibility rules in mind (WCAG guidelines).
 *
 * By default, it renders as a purely visual `<span>`. When you use it to label form controls, pass `as="label"`: it renders the `@radix-ui/react-label` primitive (a native `<label>` that also prevents accidental text selection on double-click), and TypeScript makes the `htmlFor` prop **mandatory** so labels are always tied to their respective controls for screen readers.
 *
 * ### Best Practices
 * - **Fields label themselves:** `TextField`, `SelectField`, `TextareaField`, `Checkbox`, `Switch` and `RadioGroup` already render their label with the right `for`; use `Label as="label"` only for a control none of them covers.
 * - **The name a screen reader announces:** a `label` is the control's accessible name, so it says what the control is ("Room name"), never an instruction or a placeholder.
 *
 * The values behind each size (font size, weight, line height, letter spacing) are on the [Foundation / Typography](?path=/story/design-system-foundation-typography--type-scale) page.
 *
 * **Pass-through** — every other prop (`htmlFor`, `id`…) goes to the `<label>` or `<span>`; `ref` points to it.
 *
 * @summary Label text; with `as="label"` it labels a form control and requires htmlFor.
 * @import import { Label } from '@/components/design-system';
 */
export function Label({ ref, ...props }: LabelProps & { ref?: Ref<HTMLElement> }) {
  const { as = 'span', size = 'md', className, ...rest } = props;

  const Tag: React.ElementType = as === 'label' ? RadixLabel : 'span';

  return (
    <Tag ref={ref} className={clsx(styles.base, styles[`label-${size}`], className)} {...rest} />
  );
}

/* ---------------------------------------------------------------
 * Caption
 *
 * Small, supplementary text. Renders <span> by default.
 * --------------------------------------------------------------- */

/**
 * The `Caption` component is designed for small, supplementary information that provides extra context without competing for the user's primary attention.
 *
 * By default, it renders as an inline `<span>` so it can easily sit inside or alongside other text elements (like timestamps or tiny metadata). If you need it to behave as a standalone block of text, you can use the `as="p"` prop. It naturally adopts a subtle colour to enforce proper visual hierarchy.
 *
 * ### Best Practices
 * - **Never the only cue:** what a person needs in order to act (a required field, an error, a limit) goes in a field's `hint` or `error`, which are linked to the control with `aria-describedby`, not in a caption beside it.
 * - **Extra, not essential:** a timestamp, a count, a source line; if the page reads fine without it, it is a caption.
 *
 * The values behind the caption style (font size, weight, line height, letter spacing) are on the [Foundation / Typography](?path=/story/design-system-foundation-typography--type-scale) page.
 *
 * **Pass-through** — every other prop of the element it renders (`id`, `aria-*`…) goes to it; `ref` points to it.
 *
 * @summary Small supplementary text that adds context without competing for attention.
 * @import import { Caption } from '@/components/design-system';
 */
export function Caption({
  as = 'span',
  className,
  ref,
  ...rest
}: CaptionProps & { ref?: Ref<HTMLElement> }) {
  const Tag = as as React.ElementType;

  return <Tag ref={ref} className={clsx(styles.base, styles['caption-md'], className)} {...rest} />;
}
