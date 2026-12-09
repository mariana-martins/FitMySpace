import { ProductGrid } from '@/components/organisms/ProductGrid';
import { RECENT_PRODUCTS_COUNT } from '@/lib/constants';
import container from '@/app/container.module.css';

// The loading state takes the page's place, so it sits in the same column as the page.
export default function Loading() {
  return (
    <div className={container.page}>
      <ProductGrid loading loadingCount={RECENT_PRODUCTS_COUNT} />
    </div>
  );
}
