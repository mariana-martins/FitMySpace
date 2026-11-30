import { Card, EmptyState, Skeleton, type IconName } from '@/components/design-system';
import { ProductCard } from '@/components/organisms/ProductCard';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { type Product } from '@/types';
import { cn } from '@/lib/utils';

export interface ProductGridProps extends React.HTMLAttributes<HTMLDivElement> {
  products?: Product[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: IconName;
  loading?: boolean;
  /** How many placeholder cards the loading state shows: as many as the page will. */
  loadingCount?: number;
  /** Set to false where a status line above the grid already says the products are loading. */
  announceLoading?: boolean;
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
  className,
  ...props
}: ProductGridProps) {
  if (loading) {
    // One status region announces the loading state; the placeholder cards are hidden from assistive tech.
    return (
      <div role={announceLoading ? 'status' : undefined} className={className} {...props}>
        {announceLoading && <span className="sr-only">Loading products…</span>}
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
      />
    );
  }

  return (
    <div className={cn(GRID_CLASSES, className)} role="list" aria-label="Product grid" {...props}>
      {products.map((product) => (
        <div key={product.id} role="listitem" className="h-full">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

/** Laid out like ProductCard (image, name, store, description, price and room), so the page holds still when the products arrive. */
function LoadingCard() {
  return (
    <Card asChild padding="sm">
      <li>
        {/* Skeleton's CSS module is unlayered and beats Tailwind's aspect classes, so a frame sets the ratio. */}
        <div className="aspect-[4/3] w-full sm:aspect-square">
          <Skeleton shape="rectangle" height="100%" />
        </div>
        <Skeleton size="md" width="85%" />
        <Skeleton size="sm" width="35%" />
        <Skeleton size="sm" lines={2} />
        <div className="flex items-center justify-between">
          <Skeleton size="lg" width="30%" />
          <Skeleton size="sm" width="25%" />
        </div>
      </li>
    </Card>
  );
}
