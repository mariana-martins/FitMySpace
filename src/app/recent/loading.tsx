import { ProductGrid } from '@/components/organisms/ProductGrid';
import { RECENT_PRODUCTS_COUNT } from '@/lib/constants';

export default function Loading() {
  return <ProductGrid loading loadingCount={RECENT_PRODUCTS_COUNT} />;
}
