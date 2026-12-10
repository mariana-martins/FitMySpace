import styles from './Icon.module.css';
import clsx from 'clsx';

import type { IconProps } from './Icon.types';
import type { Ref } from 'react';

/* ---------------------------------------------------------------
 * Icon
 *
 * The box every icon is drawn in, so the components stop repeating the
 * same span and the same two CSS rules. The ref points to the box, not
 * to the SVG: the box is what the row lays out and what assistive
 * technology sees.
 *
 * The accessibility decision lives here rather than at each call site,
 * because it is the same decision every time and the wrong answer is
 * invisible: an icon that should have been hidden gets read again after
 * its own label, and an icon that should have been named says nothing
 * at all. The props decide which (`label` or `aria-labelledby` names
 * it, anything else hides it), so nothing has to remember it:
 * `aria-hidden` is not part of the API, because writing it by hand next
 * to a `label` would hide the very name the label came for.
 * --------------------------------------------------------------- */

/**
 * An `Icon` is the box an icon is drawn in. It centres the SVG, keeps the row from squeezing it, and decides whether assistive technology sees it. It draws nothing itself and holds no state, so it renders on the server.
 *
 * Icons are decoration. MDN names icons as the case for `aria-hidden="true"`: exposing an icon the visible text already names reads the same thought twice, and reads a wrong one when the icon means something else. So the box is hidden unless you name it.
 *
 * These icons are not ours. Every mark in this design system is drawn by [Lucide](https://lucide.dev), an open-source icon set under the ISC licence: we reuse their artwork and never redraw it. `icons.tsx` is the only file that imports Lucide, so the whole set — and the credit for it — sits in one place.
 *
 * ### Best Practices
 * - **Leave `label` out beside text:** inside a `Button`, a `Badge`, a field or before a heading, the words already carry the meaning and the icon must stay quiet.
 * - **Name it only when it stands alone:** a column of icons with no words, a map marker with no caption. `label` makes the box one image with a name, so the SVG inside is never read out piece by piece.
 * - **Never make the box focusable:** an `aria-hidden` element that takes focus is a dead stop for a keyboard reader. The box is a `<span>`; the control that owns the icon is the focusable thing.
 * - **Pick the size by the text beside it:** `xs` with a caption, `sm` with small body text or a label, `md` with body text and any `md` control, `lg` with a heading.
 * - **Take the colour of the words:** the icons are stroked in `currentColor`, so an icon takes the colour of the text it belongs to. Giving one its own colour breaks the pair apart.
 * - **The set lives in one file:** every icon comes from `icons.tsx`, which is also what the gallery below renders. A component asks for one by name, so nothing can drift from the list.
 *
 * ### Key Features
 * - **One box for every component** — the `flex-shrink: 0` square and the `> svg { 100% }` rule that ten stylesheets used to repeat.
 * - **Token sizes** — `component.icon.size.*` over `semantic.size.icon.*` (12 / 16 / 20 / 24px).
 * - **Yours or theirs** — write `--icon-size` in the class you pass and the box keeps using your component token, which is how `Badge` and `Select` size their own icons.
 * - **Named when it has to be** — `label` sets `role="img"` and `aria-label`; `aria-hidden` is not in the props, because writing it beside a label would hide the name.
 * - **Drawn by Lucide** — the artwork belongs to [Lucide](https://lucide.dev) (ISC licence); this design system only picks the set and sizes it.
 * - **Server-rendered** — no state and no client hooks.
 * - **Pass-through** — every other `<span>` prop (`id`, `aria-*`…) goes to the `<span>`; `ref` points to it.
 *
 * @summary Box that sizes a registry icon and decides whether assistive technology sees it.
 * @import import { Icon, DS_ICONS } from '@/components/design-system';
 */
export function Icon({ ref, ...props }: IconProps & { ref?: Ref<HTMLSpanElement> }) {
  const { size, label, className, ...rest } = props;
  // A visible label named through `aria-labelledby` exposes the box just as `label` does.
  const isNamed = Boolean(label) || Boolean(rest['aria-labelledby']);

  return (
    <span
      ref={ref}
      {...rest}
      className={clsx(
        styles.icon,
        size && styles[`size-${size}` as keyof typeof styles],
        className,
      )}
      {...(isNamed ? { role: 'img', 'aria-label': label || undefined } : { 'aria-hidden': true })}
    />
  );
}
