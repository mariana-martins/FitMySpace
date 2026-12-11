import { Heading, Label, Text } from '../../ui/Typography';
import { SelectField } from '../../ui/SelectField';
import type { AlertVariant } from '../../ui/Alert';
import { expect, within } from 'storybook/test';
import { SelectItem } from '../../ui/Select';
import type { CSSProperties } from 'react';
import preview from '#.storybook/preview';
import { Alert } from '../../ui/Alert';
import { useState } from 'react';

/* ---------------------------------------------------------------
 * Fit check (pattern)
 *
 * Its description is in FitCheck.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Fit Check',
});

const DIMENSIONS = ['width', 'depth', 'height'] as const;
type Dimension = (typeof DIMENSIONS)[number];
type Size = Record<Dimension, number>;

const DIMENSION_LABELS: Record<Dimension, string> = {
  width: 'Width',
  depth: 'Depth',
  height: 'Height',
};

/** Less spare room than this, in any dimension, is "only just". */
const TIGHT_FIT_CM = 2;

const PRODUCT = { name: 'Bamboo shower caddy', size: { width: 48, depth: 26, height: 70 } };

const SPACES: Record<string, { label: string; size: Size }> = {
  'bathroom-niche': { label: 'Bathroom niche', size: { width: 60, depth: 30, height: 90 } },
  'laundry-gap': {
    label: 'Gap beside the washing machine',
    size: { width: 49, depth: 40, height: 85 },
  },
  'cupboard-shelf': {
    label: 'Bathroom cupboard shelf',
    size: { width: 40, depth: 28, height: 64 },
  },
};

interface FitResult {
  variant: AlertVariant;
  title: string;
  detail: string;
}

function checkFit(product: Size, space: Size): FitResult {
  const margins = DIMENSIONS.map((dimension) => ({
    dimension,
    margin: space[dimension] - product[dimension],
  }));
  const tooBig = margins.filter(({ margin }) => margin < 0);
  if (tooBig.length > 0) {
    const reasons = tooBig.map(
      ({ dimension, margin }) => `${-margin} cm too ${sizeWord(dimension)}`,
    );
    return {
      variant: 'error',
      title: `Does not fit: ${reasons.join(', ')}`,
      detail: 'Look for a smaller size, or choose another space.',
    };
  }
  const tightest = margins.reduce((smallest, current) =>
    current.margin < smallest.margin ? current : smallest,
  );
  if (tightest.margin < TIGHT_FIT_CM) {
    return {
      variant: 'warning',
      title: `Fits, only just: ${tightest.margin} cm to spare in ${tightest.dimension}`,
      detail: 'Measure the space again before you buy, and allow for skirting boards and handles.',
    };
  }
  return {
    variant: 'success',
    title: `Fits, with ${tightest.margin} cm to spare in ${tightest.dimension}`,
    detail: 'That is the tightest measurement; the others have more room.',
  };
}

function sizeWord(dimension: Dimension) {
  return { width: 'wide', depth: 'deep', height: 'tall' }[dimension];
}

function describeMargin(margin: number) {
  if (margin < 0) return `${-margin} cm short`;
  return `${margin} cm to spare`;
}

const rowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '6rem 1fr',
  gap: 'var(--ds-semantic-spacing-gap-xs) var(--ds-semantic-spacing-gap-lg)',
  margin: 0,
};

function FitCheckRecipe() {
  const [spaceKey, setSpaceKey] = useState('bathroom-niche');
  const space = SPACES[spaceKey];
  const result = checkFit(PRODUCT.size, space.size);

  return (
    <section
      aria-labelledby="fit-check-heading"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-lg)',
        width: '32rem',
        maxWidth: '100%',
      }}
    >
      <Heading id="fit-check-heading" level={2} size="sm" style={{ margin: 0 }}>
        Will it fit?
      </Heading>
      <SelectField
        label="Your space"
        hint="From the spaces you saved."
        value={spaceKey}
        onValueChange={setSpaceKey}
      >
        {Object.entries(SPACES).map(([key, savedSpace]) => (
          <SelectItem key={key} value={key}>
            {savedSpace.label}
          </SelectItem>
        ))}
      </SelectField>

      <Alert variant={result.variant} live="polite" headingLevel={3} title={result.title}>
        {result.detail}
      </Alert>

      <dl
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-md)',
          margin: 0,
        }}
      >
        {DIMENSIONS.map((dimension) => {
          const margin = space.size[dimension] - PRODUCT.size[dimension];
          return (
            <div key={dimension} style={rowStyle}>
              <dt>
                <Label size="sm">{DIMENSION_LABELS[dimension]}</Label>
              </dt>
              <dd style={{ margin: 0 }}>
                <Text as="span" size="sm">
                  Product {PRODUCT.size[dimension]} cm · space {space.size[dimension]} cm ·{' '}
                  {describeMargin(margin)}
                </Text>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

/* ---------------------------------------------------------------
 * Fit check
 * --------------------------------------------------------------- */

/**
 * A 48 × 26 × 70 cm shower caddy against three saved spaces. "Bathroom niche": it fits with room
 * to spare. "Gap beside the washing machine": it fits with 1 cm to spare. "Bathroom cupboard
 * shelf": it is too wide and too tall.
 */
export const FitCheck = meta.story({
  name: 'Fit Check (A11y)',
  render: FitCheckRecipe,
  parameters: {
    docs: {
      source: {
        code: `const result = checkFit(product.size, space.size); // { variant, title, detail }

<section aria-labelledby="fit-check-heading">
  <Heading id="fit-check-heading" level={2} size="sm">Will it fit?</Heading>
  <SelectField label="Your space" value={spaceId} onValueChange={setSpaceId}>
    {spaces.map((space) => (
      <SelectItem key={space.id} value={space.id}>{space.label}</SelectItem>
    ))}
  </SelectField>

  <Alert variant={result.variant} live="polite" headingLevel={3} title={result.title}>
    {result.detail}
  </Alert>

  <dl>
    {dimensions.map((dimension) => (
      <div key={dimension}>
        <dt><Label size="sm">{dimensionLabels[dimension]}</Label></dt>
        <dd>
          <Text as="span" size="sm">
            Product {product.size[dimension]} cm · space {space.size[dimension]} cm · {describeMargin(…)}
          </Text>
        </dd>
      </div>
    ))}
  </dl>
</section>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Fits, with 4 cm to spare in depth');
    await expect(canvas.getByRole('combobox', { name: 'Your space' })).toHaveTextContent(
      'Bathroom niche',
    );
  },
});

/* ---------------------------------------------------------------
 * Fit Check (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const FitCheckInteraction = FitCheck.extend({
  name: 'Fit Check (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    const spacePicker = canvas.getByRole('combobox', { name: 'Your space' });

    await userEvent.click(spacePicker);
    await userEvent.click(
      await page.findByRole('option', { name: 'Gap beside the washing machine' }),
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Fits, only just: 1 cm to spare in width',
    );

    await userEvent.click(spacePicker);
    await userEvent.click(await page.findByRole('option', { name: 'Bathroom cupboard shelf' }));
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Does not fit: 8 cm too wide, 6 cm too tall',
    );
    await expect(canvas.getByText(/Product 48 cm · space 40 cm · 8 cm short/)).toBeVisible();
  },
});
