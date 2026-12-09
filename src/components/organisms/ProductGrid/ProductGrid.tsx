import { Card, CardMedia, EmptyState, Skeleton, type IconName } from '@/components/design-system';
import { PRODUCT_IMAGE_RATIO, ProductCard } from '@/components/organisms/ProductCard';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { type Product } from '@/types';
import { cn } from '@/lib/utils';

import type { ReactNode } from 'react';

export interface ProductGridProps extends React.HTMLAttributes<HTMLElement> {
  products?: Product[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: IconName;
  loading?: boolean;
  loadingCount?: number;
  announceLoading?: boolean;
  /** The empty state's way out, shown under its text: a search with no matches needs one. */
  emptyAction?: ReactNode;
}

const GRID_CLASSES = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export function ProductGrid({
  products,
  emptyTitle = 'No products found',
  emptyDescription = "Try adjusting your search or filters to find what you're looking for.",
  emptyIcon,
  loading = false,
  loadingCount = ITEMS_PER_PAGE,
  announceLoading = true,
  emptyAction,
  className,
  ...props
}: ProductGridProps) {
  if (loading) {
    // One status region announces the loading state; the placeholder cards are hidden from assistive tech.
    return (
      <div
        role={announceLoading ? 'status' : undefined}
        // Busy only when quiet: inside a busy subtree a screen reader may hold its own status back.
        aria-busy={announceLoading ? undefined : true}
        className={className}
        {...props}
      >
        {announceLoading && <VisuallyHidden>Loading products…</VisuallyHidden>}
        <ul className={GRID_CLASSES} aria-hidden="true">
          {Array.from({ length: loadingCount }, (_, cardIndex) => (
            <LoadingCard key={cardIndex} />
          ))}
        </ul>
      </div>
    );
  }

  if (!products || products.length === 0) {
    // Under the page's h2 results heading, so the empty title is an h3.
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={emptyIcon}
        headingLevel={3}
        {...props}
      >
        {emptyAction}
      </EmptyState>
    );
  }

  return (
    // `role="list"` is written out on purpose: with `list-style: none`, Safari stops
    // announcing the grid as a list and how long it is.
    // eslint-disable-next-line jsx-a11y/no-redundant-roles
    <ul className={cn(GRID_CLASSES, className)} role="list" aria-label="Product grid" {...props}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </ul>
  );
}

/**
 * Laid out like ProductCard (image, the room and store badges, name, description and the price
 * at the foot), so the page holds still when the products arrive.
 */
function LoadingCard() {
  return (
    <Card asChild padding="sm">
      <li>
        {/* The card's own frame, so the placeholder takes the picture's ratio at every width. */}
        <CardMedia aspectRatio={PRODUCT_IMAGE_RATIO}>
          <Skeleton shape="rectangle" height="100%" />
        </CardMedia>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton size="sm" width="25%" />
          <Skeleton size="sm" width="35%" />
        </div>
        <Skeleton size="md" width="85%" />
        <Skeleton size="sm" lines={2} />
        <Skeleton size="md" width="30%" />
      </li>
    </Card>
  );
}
