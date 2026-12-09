import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, PageHero } from '@/components/design-system';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { RECENT_PRODUCTS_COUNT } from '@/lib/constants';
import container from '@/app/container.module.css';
import { getRecentProducts } from '@/lib/products';
import styles from './recent.module.css';
import Link from 'next/link';

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function RecentPage() {
  const products = await getRecentProducts(RECENT_PRODUCTS_COUNT);

  return (
    <div className={container.page}>
      {/* Breadcrumb Navigation */}
      <Breadcrumb className={styles.breadcrumb}>
        <BreadcrumbItem>
          <BreadcrumbLink asChild home>
            <Link href="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink asChild aria-current="page">
            <Link href="/recent">Recent Arrivals</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>

      <PageHero
        title="Recent Arrivals"
        icon="clock"
        description="Discover the latest home organization products we've curated just for you."
        className={styles.hero}
      />

      {/* Products Grid */}
      <section aria-labelledby="recent-products-heading">
        <VisuallyHidden asChild>
          <h2 id="recent-products-heading">Recent products</h2>
        </VisuallyHidden>
        <ProductGrid
          products={products}
          emptyTitle="No recent products"
          emptyDescription="Check back soon for new arrivals!"
          emptyIcon="clock"
        />
      </section>
    </div>
  );
}
