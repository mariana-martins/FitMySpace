import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from '../../ui/Breadcrumb';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/Tabs';
import { formatPrice, priceStyle, SHELF_IMAGE } from '../../docs';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Heading, Label, Text } from '../../ui/Typography';
import preview from '#.storybook/preview';
import { CardMedia } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { expect } from 'storybook/test';
import { Badge } from '../../ui/Badge';
import { useState } from 'react';
import Image from 'next/image';

/* ---------------------------------------------------------------
 * Product details (pattern)
 *
 * Its description is in ProductDetails.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Product Details',
});

const PRODUCT = {
  name: 'Bamboo shower caddy',
  room: 'Bathroom',
  store: 'The Container Store',
  priceInCents: 2499,
  description:
    'Three open shelves in oiled bamboo for bottles and towels. Water drains through the slats, and the feet keep it off a wet floor.',
  measurements: [
    { label: 'Width', value: '48 cm' },
    { label: 'Depth', value: '26 cm' },
    { label: 'Height', value: '70 cm' },
    { label: 'Weight', value: '2.1 kg' },
  ],
};

function ProductDetailsRecipe() {
  const [saved, setSaved] = useState(false);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-xl)',
        width: '56rem',
        maxWidth: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-md)',
        }}
      >
        <Breadcrumb>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home" home>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="#bathroom">Bathroom</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="#bamboo-shower-caddy" aria-current="page">
              {PRODUCT.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>
        <Heading level={1} size="lg" style={{ margin: 0 }}>
          {PRODUCT.name}
        </Heading>
      </div>

      <div
        style={{
          display: 'grid',
          width: '100%',
          gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
          gap: 'var(--ds-semantic-spacing-section-sm)',
          alignItems: 'start',
        }}
      >
        <CardMedia aspectRatio="square">
          <Image src={SHELF_IMAGE} alt="" fill unoptimized sizes="24rem" />
        </CardMedia>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-semantic-spacing-gap-xl)',
          }}
        >
          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-semantic-spacing-gap-sm)' }}
          >
            <Badge variant="primary" appearance="soft" size="md">
              {PRODUCT.room}
            </Badge>
            <Badge variant="secondary" appearance="soft" size="md" shape="rounded">
              {PRODUCT.store}
            </Badge>
          </div>

          <p style={priceStyle}>{formatPrice(PRODUCT.priceInCents)}</p>

          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-semantic-spacing-gap-md)' }}
          >
            <Button
              asChild
              variant="primary"
              appearance="fill"
              size="md"
              icon="arrow-up-right"
              iconPosition="end"
            >
              <a
                href="#the-container-store-bamboo-shower-caddy"
                target="_blank"
                rel="noopener noreferrer"
              >
                View at {PRODUCT.store}
                <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
              </a>
            </Button>
            <Button
              variant="secondary"
              appearance={saved ? 'fill' : 'outline'}
              size="md"
              icon="star"
              aria-pressed={saved}
              onClick={() => setSaved((isSaved) => !isSaved)}
            >
              Save
            </Button>
          </div>

          <Tabs defaultValue="details">
            <TabsList aria-label="Product information" size="sm">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="measurements">Measurements</TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <Text as="p" size="md" style={{ margin: 0 }}>
                {PRODUCT.description}
              </Text>
            </TabsContent>

            <TabsContent value="measurements">
              <dl
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr',
                  gap: 'var(--ds-semantic-spacing-gap-sm) var(--ds-semantic-spacing-gap-xl)',
                  margin: 0,
                }}
              >
                {PRODUCT.measurements.map((measurement) => (
                  <div key={measurement.label} style={{ display: 'contents' }}>
                    <dt>
                      <Label size="sm">{measurement.label}</Label>
                    </dt>
                    <dd style={{ margin: 0 }}>
                      <Text as="span" size="sm">
                        {measurement.value}
                      </Text>
                    </dd>
                  </div>
                ))}
              </dl>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
 * Product details
 * --------------------------------------------------------------- */

/**
 * Press "Measurements" to see the sizes in place of the description. Press "Save": the button
 * fills in and is announced as pressed, with the same word. "View at The Container Store" says,
 * before you follow it, that it opens a new tab; on a narrow screen its label wraps onto two lines
 * instead of pushing the page sideways.
 */
export const ProductDetails = meta.story({
  name: 'Product Details (A11y)',
  render: ProductDetailsRecipe,
  parameters: {
    docs: {
      source: {
        code: `<Breadcrumb>…</Breadcrumb>
<Heading level={1} size="lg">{product.name}</Heading>

<CardMedia aspectRatio="square">
  <Image src={product.image} alt="" fill sizes="…" />
</CardMedia>

<Badge variant="primary" appearance="soft" size="md">{product.room}</Badge>
<p style={priceStyle}>{formatPrice(product.price)}</p>

<Button asChild variant="primary" appearance="fill" size="md" icon="arrow-up-right" iconPosition="end">
  <a href={product.storeUrl} target="_blank" rel="noopener noreferrer">
    View at {product.store}
    <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
  </a>
</Button>
<Button
  variant="secondary"
  appearance={saved ? 'fill' : 'outline'}
  size="md"
  icon="star"
  aria-pressed={saved}
  onClick={toggleSaved}
>
  Save
</Button>

<Tabs defaultValue="details">
  <TabsList aria-label="Product information" size="sm">
    <TabsTrigger value="details">Details</TabsTrigger>
    <TabsTrigger value="measurements">Measurements</TabsTrigger>
  </TabsList>
  <TabsContent value="details">
    <Text as="p" size="md">{product.description}</Text>
  </TabsContent>
  <TabsContent value="measurements">
    <dl>
      <dt><Label size="sm">Width</Label></dt>
      <dd><Text as="span" size="sm">48 cm</Text></dd>
      {/* … */}
    </dl>
  </TabsContent>
</Tabs>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bamboo shower caddy',
    );
    await expect(
      canvas.getByRole('link', { name: 'View at The Container Store (opens in a new tab)' }),
    ).toHaveAttribute('target', '_blank');
    await expect(canvas.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(canvas.getByRole('tabpanel', { name: 'Details' })).toHaveTextContent(
      'Three open shelves',
    );
  },
});

/* ---------------------------------------------------------------
 * Product Details (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const ProductDetailsInteraction = ProductDetails.extend({
  name: 'Product Details (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const save = canvas.getByRole('button', { name: 'Save' });
    await userEvent.click(save);
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await expect(save).toHaveAccessibleName('Save');
    await userEvent.click(save);
    await expect(save).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(canvas.getByRole('tab', { name: 'Measurements' }));
    await expect(canvas.getByRole('tabpanel', { name: 'Measurements' })).toHaveTextContent(
      'Width48 cm',
    );
  },
});
