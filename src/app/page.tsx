import {
  SearchResults,
  SearchResultsErrorBoundary,
  SearchResultsLoading,
} from '@/components/organisms/SearchResults';
import { type ParsedSearchFilters, parseSearchFilters } from '@/lib/parseSearchFilters';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { SearchPendingProvider } from '@/hooks/useSearchPending';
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

/** The validated filters as one string: the error boundary's reset key, so a new search under a failure resets it without remounting the results. */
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
    <div className="mx-auto max-w-7xl px-6 py-8 sm:py-12 sm:px-10 lg:px-20 xl:px-24">
      {/* One shared transition for every search on the page, so the results can mark themselves busy from the click. */}
      <SearchPendingProvider>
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

        <section aria-labelledby="search-results-heading">
          <h2 id="search-results-heading" className="sr-only">
            Search results
          </h2>
          <SearchResultsErrorBoundary resetKeys={[getSearchKey(filters)]}>
            <HydrationBoundary state={dehydrate(queryClient)}>
              <Suspense fallback={<SearchResultsLoading />}>
                <SearchResults searchParams={resolvedSearchParams} />
              </Suspense>
            </HydrationBoundary>
          </SearchResultsErrorBoundary>
        </section>
      </SearchPendingProvider>
    </div>
  );
}
