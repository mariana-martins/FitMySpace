import {
  formatTokenLabel,
  FoundationPage,
  getTokens,
  InlineCode,
  StorybookLink,
  TokenGroup,
  TokenRow,
} from '../../docs';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';

const meta = preview.meta({
  title: 'Design System/Foundation/Aspect Ratio',
  parameters: {
    layout: 'fullscreen',
  },
});

/* --- Semantic Aspect Ratio --- */
/**
 * This page draws the tokens from the generated token list, so its code names none of them. Every
 * semantic token, by name and with its value, is spelled out on the Token Reference docs page
 * (`design-system-foundation-token-reference--docs`): read it before writing CSS.
 */
export const SemanticAspectRatio = meta.story({
  render: () => (
    <FoundationPage
      title="Aspect Ratio"
      introduction={
        <>
          The shape of a picture frame, named by what it holds rather than by its numbers. A frame
          with a fixed ratio crops the photo to fill it, so the cards in a grid line up whatever the
          size of the pictures, and the page does not jump when they load. Instead of writing{' '}
          <InlineCode>aspect-ratio: 4 / 3</InlineCode>, you write{' '}
          <InlineCode>aspect-ratio: var(--ds-semantic-aspect-ratio-landscape)</InlineCode>. A frame
          can change its ratio with the screen width: <InlineCode>CardMedia</InlineCode> takes{' '}
          <InlineCode>{"aspectRatio={{ initial: 'landscape', sm: 'square' }}"}</InlineCode>, as the{' '}
          <StorybookLink path="/docs/design-system-components-display-card--docs">
            Card
          </StorybookLink>{' '}
          page shows.
        </>
      }
    >
      <TokenGroup
        title="Frames"
        description="From the tallest to the widest. Each preview is 64px wide and as tall as its ratio makes it."
      >
        {getTokens('semantic', 'aspect-ratio').map((token) => (
          <TokenRow
            key={token.name}
            token={token}
            label={formatTokenLabel(token.path.slice(2))}
            preview={
              <div
                data-testid={`ratio-${token.path[2]}`}
                style={{
                  width: '64px',
                  aspectRatio: `var(${token.name})`,
                  backgroundColor: 'var(--ds-semantic-colour-background-brand-soft)',
                  border:
                    'var(--ds-semantic-border-width-default) solid var(--ds-semantic-colour-border-brand-base)',
                  borderRadius: 'var(--ds-semantic-radii-surface-sm)',
                  boxSizing: 'border-box',
                }}
              />
            }
          />
        ))}
      </TokenGroup>
    </FoundationPage>
  ),
  play: async ({ canvas }) => {
    const landscape = canvas.getByTestId('ratio-landscape').getBoundingClientRect();
    await expect(landscape.width / landscape.height).toBeCloseTo(4 / 3, 1);
  },
});
