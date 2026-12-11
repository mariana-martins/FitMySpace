import {
  formatTokenLabel,
  FoundationPage,
  getTokens,
  groupTokens,
  iconSizeStyle,
  InlineCode,
  TokenGroup,
  TokenRow,
} from '../../docs';
import type { DocumentedToken } from '../../docs';
import { DS_ICONS, Icon } from '../../ui/Icon';
import preview from '#.storybook/preview';
import type { ReactNode } from 'react';

const meta = preview.meta({
  title: 'Design System/Foundation/Size',
  parameters: {
    layout: 'fullscreen',
  },
});

/** Layout widths are drawn at 1/16 scale, so the widest container (1280px) is an 80px bar. */
const LAYOUT_PREVIEW_SCALE = 16;

const groupDescriptions: Record<string, string> = {
  control:
    'Minimum heights shared by every form control and button, on the 4px grid. A Button and an Input of the same size line up in a row, and the smallest step still clears the 24px minimum target size of WCAG 2.5.8.',
  icon: 'Icon sizes that sit next to text, on the 4px grid. They are set in rem, like the type scale, so icons grow with the reader’s browser font size.',
  'brand-mark':
    'The site’s mark beside its name in the header. Larger than an icon, because the brand leads the bar; the mark is the same drawing as the favicon.',
  'selection-control':
    'The box of a checkbox or radio, sized to sit on the first line of its label. Set in rem, like icons, so it grows with the text.',
  'selection-indicator':
    'The dot of a checked radio, centred in the selection-control box of the same size, so the radio and its dot read at a glance.',
  tag: 'Heights of static labels such as badges. They are not clickable, so they may sit below the 24px target size.',
  target:
    'The clickable area of anything interactive, which can be larger than what is drawn. Make a small icon button reach at least the minimum with padding; prefer the comfortable size where people tap with a finger.',
  thumbnail:
    'Square image slots for products and previews, from a list row (SM) to a featured card (XL). Images fill the slot with object-fit: cover.',
  container:
    'Maximum widths for page content, matched to common viewport widths. Centre the container and let it shrink below its maximum on smaller screens.',
  'card-grid':
    'The narrowest column of a grid of cards. The grid fits as many columns as the width allows and stretches them to fill the row.',
  prose: 'The longest comfortable line for running text. Wider lines make the eye lose its place.',
};

const BREAKPOINT_DESCRIPTION = (
  <>
    Viewport widths where a layout changes, the same steps as the container widths. A media query
    cannot read a custom property, so write the value out, in range syntax:{' '}
    <InlineCode>@media (width &lt; 640px)</InlineCode> for{' '}
    <InlineCode>--ds-semantic-breakpoint-sm</InlineCode>. A test checks every media query in the
    design system against these values.
  </>
);

/* The row shows the token itself, so the box is sized by writing `--icon-size`
   rather than by picking one of the `size` steps. */
const iconStyle = (token: DocumentedToken) => ({
  ...iconSizeStyle(`var(${token.name})`),
  color: 'var(--ds-semantic-colour-text-brand-base)',
});

const layoutBar = (token: DocumentedToken) => (
  <div
    style={{
      width: `calc(var(${token.name}) / ${LAYOUT_PREVIEW_SCALE})`,
      height: '24px',
      borderRadius: 'var(--ds-radii-sm)',
      backgroundColor: 'var(--ds-semantic-colour-background-brand-base)',
    }}
  />
);

/** The thumbnail placeholder takes 40% of whichever slot it sits in. */
const thumbnailIconStyle = iconSizeStyle('40%');

const previewByGroup: Record<string, (token: DocumentedToken) => ReactNode> = {
  control: (token) => (
    <div
      style={{
        width: '96px',
        height: `var(${token.name})`,
        borderRadius: 'var(--ds-radii-md)',
        backgroundColor: 'var(--ds-semantic-colour-background-brand-base)',
      }}
    />
  ),
  icon: (token) => <Icon style={iconStyle(token)}>{DS_ICONS.search.icon}</Icon>,
  'brand-mark': (token) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `var(${token.name})`,
        height: `var(${token.name})`,
        borderRadius: 'var(--ds-radii-md)',
        backgroundColor: 'var(--ds-semantic-colour-background-brand-base)',
        color: 'var(--ds-semantic-colour-text-inverse)',
      }}
    >
      <Icon style={thumbnailIconStyle}>{DS_ICONS.home.icon}</Icon>
    </div>
  ),
  tag: (token) => (
    <div
      style={{
        width: '64px',
        height: `var(${token.name})`,
        borderRadius: 'var(--ds-semantic-radii-surface-full)',
        backgroundColor: 'var(--ds-semantic-colour-background-brand-soft)',
      }}
    />
  ),
  'selection-control': (token) => (
    <div
      style={{
        width: `var(${token.name})`,
        height: `var(${token.name})`,
        boxSizing: 'border-box',
        borderRadius: 'var(--ds-semantic-radii-interactive-sm)',
        border:
          'var(--ds-semantic-border-width-interactive) solid var(--ds-semantic-colour-border-default-base)',
      }}
    />
  ),
  'selection-indicator': (token) => (
    <div
      style={{
        width: `var(${token.name})`,
        height: `var(${token.name})`,
        borderRadius: 'var(--ds-semantic-radii-interactive-full)',
        backgroundColor: 'var(--ds-semantic-colour-background-brand-base)',
      }}
    />
  ),
  target: (token) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `var(${token.name})`,
        height: `var(${token.name})`,
        boxSizing: 'border-box',
        borderRadius: 'var(--ds-radii-md)',
        border:
          'var(--ds-semantic-border-width-default) dashed var(--ds-semantic-colour-border-brand-base)',
      }}
    >
      <div
        style={{
          width: '12px',
          height: '12px',
          borderRadius: 'var(--ds-radii-full)',
          backgroundColor: 'var(--ds-semantic-colour-background-brand-base)',
        }}
      />
    </div>
  ),
  thumbnail: (token) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `var(${token.name})`,
        height: `var(${token.name})`,
        borderRadius: 'var(--ds-radii-md)',
        backgroundColor: 'var(--ds-semantic-colour-background-default-hover)',
        color: 'var(--ds-semantic-colour-text-subtle-base)',
      }}
    >
      <Icon style={thumbnailIconStyle}>{DS_ICONS.image.icon}</Icon>
    </div>
  ),
  container: layoutBar,
  'card-grid': layoutBar,
  prose: layoutBar,
};

/* --- Semantic Size --- */
/**
 * This page draws the tokens from the generated token list, so its code names none of them. Every
 * semantic token, by name and with its value, is spelled out on the Token Reference docs page
 * (`design-system-foundation-token-reference--docs`): read it before writing CSS.
 */
export const SemanticSize = meta.story({
  render: () => (
    <FoundationPage
      title="Size"
      introduction={
        <>
          Size tokens fix the dimensions of elements that must match across components: controls,
          icons, click targets, image slots and layout widths. Every size is a multiple of 4.
          Instead of writing <InlineCode>min-height: 48px</InlineCode>, you write{' '}
          <InlineCode>min-height: var(--ds-semantic-size-control-md)</InlineCode>, so every medium
          control keeps the same height when the scale changes.
        </>
      }
    >
      {[...groupTokens(getTokens('semantic', 'size'), 2)].map(([groupName, tokens]) => (
        <TokenGroup
          key={groupName}
          title={formatTokenLabel([groupName])}
          description={groupDescriptions[groupName]}
        >
          {tokens.map((token) => (
            <TokenRow
              key={token.name}
              token={token}
              label={formatTokenLabel(token.path.slice(2))}
              preview={previewByGroup[groupName]?.(token)}
            />
          ))}
        </TokenGroup>
      ))}
      <TokenGroup title="Breakpoint" description={BREAKPOINT_DESCRIPTION}>
        {getTokens('semantic', 'breakpoint').map((token) => (
          <TokenRow
            key={token.name}
            token={token}
            label={formatTokenLabel(token.path.slice(2))}
            preview={layoutBar(token)}
          />
        ))}
      </TokenGroup>
    </FoundationPage>
  ),
});
