import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  DS_ICONS,
  Heading,
  Icon,
  Text,
} from '@/components/design-system';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { PageLayout } from '@/components/templates/PageLayout';
import { RECENT_PRODUCTS_COUNT } from '@/lib/constants';
import { getRecentProducts } from '@/lib/products';
import heroStyles from '@/app/hero.module.css';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function RecentPage() {
  const products = await getRecentProducts(RECENT_PRODUCTS_COUNT);

  return (
    <PageLayout>
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:px-20 xl:px-24">
        {/* Breadcrumb Navigation */}
        <Breadcrumb className="mb-8">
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

        {/* Hero Section */}
        <section className="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center">
          <div className={cn(heroStyles.medallion, 'mb-6')}>
            <Icon size="lg">{DS_ICONS.clock.icon}</Icon>
          </div>
          <div className="flex flex-col items-center gap-4">
            <Heading level={1} displaySize="md">
              Recent Arrivals
            </Heading>
            <Text size="lg" className={heroStyles.lead}>
              Discover the latest home organization products we&apos;ve curated just for you.
            </Text>
          </div>
        </section>

        {/* Products Grid */}
        <section aria-labelledby="recent-products-heading">
          <h2 id="recent-products-heading" className="sr-only">
            Recent products
          </h2>
          <ProductGrid
            products={products}
            emptyTitle="No recent products"
            emptyDescription="Check back soon for new arrivals!"
            emptyIcon="clock"
          />
        </section>
      </div>
    </PageLayout>
  );
}
