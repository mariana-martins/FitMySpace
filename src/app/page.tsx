import {
  SearchResults,
  SearchResultsErrorBoundary,
  SearchResultsRegion,
} from '@/components/organisms/SearchResults';
import { type ParsedSearchFilters, parseSearchFilters } from '@/lib/parseSearchFilters';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { PageLayout } from '@/components/templates/PageLayout';
import { SearchBar } from '@/components/organisms/SearchBar';
import { FilterBar } from '@/components/organisms/FilterBar';
import { Heading, Text } from '@/components/design-system';
import { getStores, searchProducts } from '@/lib/products';
import { getQueryClient } from '@/lib/react-query';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import heroStyles from '@/app/hero.module.css';
import { productKeys } from '@/lib/query-keys';
import { Suspense } from 'react';

type SearchParams = { [key: string]: string | string[] | undefined };

/** Creates a stable key for Suspense boundary based on the validated filters */
function getSearchKey({ query, store, room, page, limit }: ParsedSearchFilters): string {
  return `${query}-${store ?? ''}-${room ?? ''}-${page}-${limit}`;
}

export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedSearchParams = await searchParams;
  const filters = parseSearchFilters(resolvedSearchParams, ITEMS_PER_PAGE);

  // Prefetch on the server without awaiting: the pending query is dehydrated and streamed to the client, so the Suspense fallback still shows and the client never refetches.
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => searchProducts(filters),
  });

  const stores = await getStores();

  return (
    <PageLayout>
      <div className="mx-auto max-w-7xl px-6 py-8 sm:py-12 sm:px-10 lg:px-20 xl:px-24">
        <section className="mb-16 text-center max-w-2xl mx-auto flex flex-col items-center">
          <div className="mb-14 flex flex-col items-center gap-4">
            <Heading level={1} displaySize="md">
              Everything in its place.
            </Heading>
            <Text size="lg" className={heroStyles.lead}>
              Find the perfect organizing solutions for your home.
            </Text>
          </div>
          <SearchBar className="w-full max-w-xl" />
        </section>

        <section className="mb-6">
          <FilterBar stores={stores} />
        </section>

        <SearchResultsRegion>
          <HydrationBoundary state={dehydrate(queryClient)}>
            <SearchResultsErrorBoundary key={getSearchKey(filters)}>
              <Suspense fallback={<ProductGrid loading announceLoading={false} />}>
                <SearchResults searchParams={resolvedSearchParams} />
              </Suspense>
            </SearchResultsErrorBoundary>
          </HydrationBoundary>
        </SearchResultsRegion>
      </div>
    </PageLayout>
  );
}
