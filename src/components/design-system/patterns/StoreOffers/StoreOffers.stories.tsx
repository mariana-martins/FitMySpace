import { Caption, Heading, Text } from '../../ui/Typography';
import { formatPrice, priceStyle } from '../../docs';
import { expect, within } from 'storybook/test';
import type { CSSProperties } from 'react';
import preview from '#.storybook/preview';
import { Badge } from '../../ui/Badge';
import { Link } from '../../ui/Link';
import { Card } from '../../ui/Card';

/* ---------------------------------------------------------------
 * Store offers (pattern)
 *
 * Its description is in StoreOffers.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Store Offers',
});

interface Offer {
  store: string;
  priceInCents: number;
  delivery: string;
  inStock: boolean;
  href: string;
}

const OFFERS: Offer[] = [
  {
    store: 'Kmart',
    priceInCents: 2200,
    delivery: 'Click and collect today',
    inStock: true,
    href: '#kmart',
  },
  {
    store: 'IKEA',
    priceInCents: 2499,
    delivery: 'Delivered in 3–5 days',
    inStock: true,
    href: '#ikea',
  },
  {
    store: 'Bunnings',
    priceInCents: 2698,
    delivery: 'Delivered in 2–4 days',
    inStock: true,
    href: '#bunnings',
  },
  {
    store: 'Howards Storage World',
    priceInCents: 3495,
    delivery: 'Back in stock in 2 weeks',
    inStock: false,
    href: '#howards',
  },
];

/* In a list of stores, the price is what people scan for: the brand sage sets it apart from
   the store name above it, which shares its weight. */
const offerPriceStyle: CSSProperties = {
  ...priceStyle,
  color: 'var(--ds-semantic-colour-text-brand-base)',
};

/** In stock first, then by price, so the first offer is one people can actually buy. */
function sortOffers(offers: Offer[]) {
  return [...offers].sort(
    (first, second) =>
      Number(second.inStock) - Number(first.inStock) || first.priceInCents - second.priceInCents,
  );
}

function StoreOffersRecipe() {
  const offers = sortOffers(OFFERS);
  const lowestPrice = Math.min(
    ...offers.filter((offer) => offer.inStock).map((offer) => offer.priceInCents),
  );

  return (
    <section
      aria-labelledby="offers-heading"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-lg)',
        width: '36rem',
        maxWidth: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-xs)',
        }}
      >
        <Heading id="offers-heading" level={2} size="sm" style={{ margin: 0 }}>
          Where to buy
        </Heading>
        <Text as="p" size="sm" style={{ margin: 0 }}>
          {offers.length} stores, in stock first, cheapest first.
        </Text>
      </div>

      <ul
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-md)',
          margin: 0,
          padding: 0,
          listStyle: 'none',
        }}
      >
        {offers.map((offer) => (
          <Card key={offer.store} asChild appearance="outline" padding="sm">
            <li
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                alignItems: 'center',
                gap: 'var(--ds-semantic-spacing-gap-xs) var(--ds-semantic-spacing-gap-lg)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--ds-semantic-spacing-gap-xs)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 'var(--ds-semantic-spacing-gap-sm)',
                  }}
                >
                  <Heading level={3} size="sm" style={{ margin: 0 }}>
                    {offer.store}
                  </Heading>
                  {offer.inStock && offer.priceInCents === lowestPrice && (
                    <Badge variant="success" appearance="soft" size="sm">
                      Lowest price
                    </Badge>
                  )}
                  {!offer.inStock && (
                    <Badge variant="warning" appearance="soft" size="sm">
                      Out of stock
                    </Badge>
                  )}
                </div>
                <p style={offerPriceStyle}>{formatPrice(offer.priceInCents)}</p>
                <Caption>{offer.delivery}</Caption>
              </div>
              <Link href={offer.href} appearance="standalone" size="sm" opensInNewTab>
                View at {offer.store}
              </Link>
            </li>
          </Card>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------
 * Store offers
 * --------------------------------------------------------------- */

/**
 * Four stores for the same shower caddy. Kmart is cheapest and says so in words; Howards Storage
 * World is out of stock, so it goes last, but stays listed.
 */
export const StoreOffers = meta.story({
  name: 'Store Offers (A11y)',
  render: StoreOffersRecipe,
  parameters: {
    docs: {
      source: {
        code: `<section aria-labelledby="offers-heading">
  <Heading id="offers-heading" level={2} size="sm">Where to buy</Heading>
  <Text as="p" size="sm">{offers.length} stores, in stock first, cheapest first.</Text>

  <ul>
    {offers.map((offer) => (
      <Card key={offer.store} asChild appearance="outline" padding="sm">
        <li>
          <Heading level={3} size="sm">{offer.store}</Heading>
          {offer.isLowest && <Badge variant="success" appearance="soft" size="sm">Lowest price</Badge>}
          {!offer.inStock && <Badge variant="warning" appearance="soft" size="sm">Out of stock</Badge>}
          <p style={{ ...priceStyle, color: 'var(--ds-semantic-colour-text-brand-base)' }}>
            {formatPrice(offer.priceInCents)}
          </p>
          <Caption>{offer.delivery}</Caption>
          <Link href={offer.url} appearance="standalone" size="sm" opensInNewTab>
            View at {offer.store}
          </Link>
        </li>
      </Card>
    ))}
  </ul>
</section>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const offers = canvas.getAllByRole('listitem');
    await expect(offers).toHaveLength(4);
    await expect(within(offers[0]).getByRole('heading', { level: 3 })).toHaveTextContent('Kmart');
    await expect(within(offers[0]).getByText('Lowest price')).toBeVisible();
    await expect(within(offers[3]).getByText('Out of stock')).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'View at Kmart (opens in a new tab)' }),
    ).toHaveAttribute('target', '_blank');
  },
});
