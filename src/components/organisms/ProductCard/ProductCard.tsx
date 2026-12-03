import { Badge, Card, CardMedia, Heading, Link, Text } from '@/components/design-system';
import { cn, formatPrice, formatDimensions } from '@/lib/utils';
import styles from './ProductCard.module.css';
import { ROOM_LABELS } from '@/lib/constants';
import { type Product } from '@/types';
import NextLink from 'next/link';
import Image from 'next/image';

export interface ProductCardProps {
  product: Product;
}

/** Landscape while the grid is one column (a phone), square once it has columns. */
export const PRODUCT_IMAGE_RATIO = { initial: 'landscape', sm: 'square' } as const;

/** The width of one grid column (ProductGrid: 1, 2, 3, then 4 columns in a 1280px page). */
const IMAGE_SIZES =
  '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 300px';

/*
 * One product in a grid, as the Product Card pattern composes it: a Card rendered
 * as <li>, its picture in CardMedia, the room and store as Badges, the name as a
 * Heading whose stretched Link makes the whole card the click area, and the price
 * resting at the bottom. The description and dimensions are the app's own lines;
 * the pattern shows the card's core, and the page adds what a catalogue needs.
 */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card asChild padding="sm">
      <li>
        <CardMedia aspectRatio={PRODUCT_IMAGE_RATIO}>
          <Image
            src={product.image}
            alt=""
            fill
            sizes={IMAGE_SIZES}
            unoptimized={product.image.startsWith('data:')}
          />
        </CardMedia>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" size="sm">
            {ROOM_LABELS[product.room]}
          </Badge>
          <Badge variant="secondary" size="sm" shape="rounded">
            {product.store.name}
          </Badge>
        </div>
        <Heading level={3} size="sm">
          <Link asChild appearance="standalone" animated={false} stretched>
            <NextLink href={`/products/${product.id}`}>{product.name}</NextLink>
          </Link>
        </Heading>
        <Text size="sm" className={cn('line-clamp-2', styles.subtle)}>
          {product.description}
        </Text>
        {product.dimensions && (
          <Text size="sm" className={styles.subtle}>
            {formatDimensions(product.dimensions)}
          </Text>
        )}
        <p className={styles.price}>{formatPrice(product.price, product.currency)}</p>
      </li>
    </Card>
  );
}
