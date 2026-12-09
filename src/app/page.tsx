import {
  SearchResults,
  SearchResultsErrorBoundary,
  SearchResultsLoading,
} from '@/components/organisms/SearchResults';
import { type ParsedSearchFilters, parseSearchFilters } from '@/lib/parseSearchFilters';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { SearchBar } from '@/components/organisms/SearchBar';
import { FilterBar } from '@/components/organisms/FilterBar';
import { getStores, searchProducts } from '@/lib/products';
import { PageHero } from '@/components/design-system';
import container from '@/app/container.module.css';
import { getQueryClient } from '@/lib/react-query';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { productKeys } from '@/lib/query-keys';
import styles from './home.module.css';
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
    <div className={container.page}>
      <PageHero
        title="Everything in its place."
        description="Find the perfect organizing solutions for your home."
        className={styles.hero}
      >
        <SearchBar className={styles.search} />
      </PageHero>

      <section className={styles.filters}>
        <FilterBar stores={stores} />
      </section>

      <section aria-labelledby="search-results-heading">
        <VisuallyHidden asChild>
          <h2 id="search-results-heading">Search results</h2>
        </VisuallyHidden>
        <SearchResultsErrorBoundary resetKeys={[getSearchKey(filters)]}>
          <HydrationBoundary state={dehydrate(queryClient)}>
            <Suspense fallback={<SearchResultsLoading />}>
              <SearchResults searchParams={resolvedSearchParams} />
            </Suspense>
          </HydrationBoundary>
        </SearchResultsErrorBoundary>
      </section>
    </div>
  );
}
