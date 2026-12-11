import { SHELF_IMAGE, figmaDesign } from '../../docs';
import { Heading, Text } from '../../ui/Typography';
import { Card, CardMedia } from '../../ui/Card';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';
import { Badge } from '../../ui/Badge';
import { Link } from '../../ui/Link';
import Image from 'next/image';

/* ---------------------------------------------------------------
 * Product card (pattern)
 *
 * Its description is in ProductCard.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Product Card',
});

/* ---------------------------------------------------------------
 * Product card
 * --------------------------------------------------------------- */

/**
 * Two products in the grid. Hover or tab to a card: the whole card is the link, and the focus ring
 * wraps it.
 */
export const ProductCard = meta.story({
  name: 'Product Card (A11y)',
  render: () => (
    <ul
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateColumns:
          'repeat(auto-fill, minmax(var(--ds-semantic-size-card-grid-column), 1fr))',
        gap: 'var(--ds-semantic-spacing-gap-xl)',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      }}
    >
      {['Bamboo shower caddy', 'Oak wall shelf'].map((productName) => (
        <Card key={productName} asChild padding="sm">
          <li>
            <CardMedia aspectRatio="square">
              <Image src={SHELF_IMAGE} alt="" fill unoptimized sizes="15rem" />
            </CardMedia>
            <div style={{ display: 'flex', gap: 'var(--ds-semantic-spacing-gap-sm)' }}>
              <Badge variant="primary" appearance="soft" size="sm">
                Bathroom
              </Badge>
              <Badge variant="secondary" appearance="soft" size="sm" shape="rounded">
                IKEA
              </Badge>
            </div>
            <Heading level={3} size="sm">
              <Link
                href={`#${productName.toLowerCase().replaceAll(' ', '-')}`}
                appearance="standalone"
                animated={false}
                stretched
              >
                {productName}
              </Link>
            </Heading>
            <Text size="sm" style={{ margin: 0 }}>
              €24.99
            </Text>
          </li>
        </Card>
      ))}
    </ul>
  ),
  parameters: {
    design: figmaDesign('79:2514'),
    docs: {
      source: {
        code: `<ul>\n  <Card asChild padding="sm">\n    <li>\n      <CardMedia aspectRatio={{ initial: 'landscape', sm: 'square' }}>\n        <Image src={product.image} alt="" fill sizes="…" />\n      </CardMedia>\n      <Badge variant="primary" appearance="soft" size="sm">Bathroom</Badge>\n      <Heading level={3} size="sm">\n        <Link asChild appearance="standalone" animated={false} stretched>\n          <NextLink href={\`/products/\${product.id}\`}>{product.name}</NextLink>\n        </Link>\n      </Heading>\n      <Text size="sm">{formatPrice(product.price)}</Text>\n    </li>\n  </Card>\n</ul>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
    await expect(canvas.getAllByRole('link')).toHaveLength(2);
    await expect(canvas.getByRole('link', { name: 'Oak wall shelf' })).toHaveAttribute(
      'data-link-stretched',
      'true',
    );
  },
});
