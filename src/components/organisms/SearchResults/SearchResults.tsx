'use client';

import {
  Button,
  EmptyState,
  getPaginationRange,
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Text,
} from '@/components/design-system';
import { hasStatusFocusRequest, requestStatusFocus, takeStatusFocusRequest } from './statusFocus';
import { buildPageUrl, usePagination, type SearchParamsObject } from '@/hooks/usePagination';
import { parseSearchFilters, type ParsedSearchFilters } from '@/lib/parseSearchFilters';
import { ITEMS_PER_PAGE, RESULTS_PLACEHOLDER_DELAY_MS } from '@/lib/constants';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { useSuspenseSearchProducts } from '@/hooks/useProducts';
import { useSearchPending } from '@/hooks/useSearchPending';
import { type MouseEvent, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useDelayedFlag } from '@/hooks/useDelayedFlag';
import styles from './SearchResults.module.css';
import { useSearch } from '@/hooks/useSearch';
import Link from 'next/link';

const LOADING_STATUS = 'Loading products…';
const UPDATING_STATUS = 'Updating results…';

interface SearchResultsProps {
  searchParams: SearchParamsObject;
}

/** What the empty state says, and the name of its way out, for what the person has narrowed. */
function describeEmptyState(filters: Pick<ParsedSearchFilters, 'query' | 'room' | 'store'>) {
  if (filters.query) {
    return {
      title: `No products found for "${filters.query}"`,
      description: "Try adjusting your search terms or filters to find what you're looking for.",
      clearLabel: 'Clear search and filters',
    };
  }
  if (filters.room || filters.store) {
    return {
      title: 'No products match these filters',
      description: 'Try another room or store, or clear the filters to see every product.',
      clearLabel: 'Clear filters',
    };
  }
  // The whole catalogue is showing and still empty: there is nothing to clear.
  return {
    title: 'No products found',
    description: 'Start by searching for products or browsing recent arrivals.',
    clearLabel: null,
  };
}

export function SearchResults({ searchParams }: SearchResultsProps) {
  const filters = parseSearchFilters(searchParams, ITEMS_PER_PAGE);

  const { data } = useSuspenseSearchProducts(filters);

  const { currentPage, totalPages, goToPage } = usePagination({
    searchParams,
    total: data.total,
    limit: filters.limit,
  });

  const pathname = usePathname();
  const router = useRouter();
  const hrefFor = (page: number) => buildPageUrl(searchParams, pathname, page);
  const { clearSearchAndFilters } = useSearch();
  const { isPending, startSearch } = useSearchPending();
  // A slow search swaps the old products for placeholders; a quick one never shows them.
  const showPlaceholders = useDelayedFlag(isPending, RESULTS_PLACEHOLDER_DELAY_MS);
  const statusRef = useRef<HTMLElement>(null);

  // e.g. `?page=99` when the results only fill 2 pages
  const isPageOutOfRange = data.total > 0 && currentPage > totalPages;
  const summary = describeStatus(isPageOutOfRange, currentPage, filters.limit, data.total);

  useEffect(() => {
    // An empty line says nothing: a request that would only move the focus to it is left alone.
    if (summary !== '' && takeStatusFocusRequest()) {
      statusRef.current?.focus();
    }
  }, [summary]);

  useEffect(() => {
    // The placeholders took the place of the button that was pressed ("Go to page N", the empty
    // state's way out) and the focus fell to the page: the status line, which the focus is
    // already waiting for, holds it until the results arrive.
    if (showPlaceholders && document.activeElement === document.body && hasStatusFocusRequest()) {
      statusRef.current?.focus();
    }
  }, [showPlaceholders]);

  // Both actions disappear with the state they sit in, so the focus goes to the status line
  // above the results, which says what took their place.
  function goToLastPage() {
    requestStatusFocus();
    startSearch(() => goToPage(totalPages));
  }

  function clearEverything() {
    requestStatusFocus();
    startSearch(() => clearSearchAndFilters());
  }

  /**
   * The new results replace the ones the reader is looking at, so the focus goes to the summary
   * above them: the screen reader reads the new range, and the keyboard starts at the top of the
   * new page. The navigation runs in the shared transition, so the results are busy from the click.
   */
  function handlePageLink(event: MouseEvent<HTMLAnchorElement>, href: string) {
    // A modified click opens the page in another tab or window: these results stay on screen.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    // The current page's link changes nothing, so it navigates natively and nothing is pending.
    if (event.currentTarget.getAttribute('aria-current') === 'page') {
      return;
    }
    event.preventDefault();
    requestStatusFocus();
    startSearch(() => router.push(href));
  }

  const emptyState = describeEmptyState(filters);
  const clearAction = emptyState.clearLabel && (
    <Button variant="secondary" appearance="outline" size="md" onClick={clearEverything}>
      {emptyState.clearLabel}
    </Button>
  );

  // It stays under the placeholders too, so the link that was clicked keeps the focus.
  const pagination = !isPageOutOfRange && totalPages > 1 && (
    <ResultsPagination
      currentPage={currentPage}
      totalPages={totalPages}
      hrefFor={hrefFor}
      onNavigate={handlePageLink}
    />
  );

  return (
    <>
      <div className={styles.status}>
        {/* The old results stay on screen while the next ones load; the line says why. */}
        <Text ref={statusRef} tabIndex={-1} role="status" className={styles.summary}>
          {isPending ? UPDATING_STATUS : summary}
        </Text>
      </div>

      {/* Busy wraps the results only: inside a busy subtree a screen reader may hold the status back. */}
      <div aria-busy={isPending}>
        {showPlaceholders ? (
          <div className={styles.results}>
            {/* As many cards as the grid it replaces, so the page holds still. A page with no
                products is most likely followed by a full one. */}
            <ProductGrid
              loading
              loadingCount={data.products.length || ITEMS_PER_PAGE}
              announceLoading={false}
            />
            {pagination}
          </div>
        ) : isPageOutOfRange ? (
          <EmptyState
            title={`Page ${currentPage} doesn't exist`}
            description={`These results only go up to page ${totalPages}.`}
            headingLevel={3}
          >
            <Button variant="secondary" appearance="outline" size="md" onClick={goToLastPage}>
              Go to page {totalPages}
            </Button>
          </EmptyState>
        ) : (
          <div className={styles.results}>
            <ProductGrid
              products={data.products}
              emptyTitle={emptyState.title}
              emptyDescription={emptyState.description}
              emptyAction={clearAction}
            />

            {pagination}
          </div>
        )}
      </div>
    </>
  );
}

/**
 * The search page's Suspense fallback, for the first load: the same status line as the results,
 * so nothing moves when they arrive, saying they are loading, above the busy placeholder grid.
 */
export function SearchResultsLoading() {
  return (
    <>
      <div className={styles.status}>
        <Text role="status" className={styles.summary}>
          {LOADING_STATUS}
        </Text>
      </div>
      <ProductGrid loading announceLoading={false} />
    </>
  );
}

/**
 * The page links under the results. Every page is a real link, so it can be
 * opened in a new tab, reloaded and shared; the ends stay on screen as
 * disabled links, so the row keeps its shape on the first and last page.
 */
function ResultsPagination({
  currentPage,
  totalPages,
  hrefFor,
  onNavigate,
}: {
  currentPage: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}) {
  return (
    <Pagination>
      <PaginationItem>
        <PaginationPrevious
          asChild
          disabled={currentPage === 1}
          onClick={(event) => onNavigate(event, hrefFor(currentPage - 1))}
        >
          <Link href={hrefFor(currentPage - 1)} />
        </PaginationPrevious>
      </PaginationItem>

      {/* No siblings: seven 40px entries fit one row on a 360px phone; nine wrap below ~420px. */}
      {getPaginationRange({ page: currentPage, pageCount: totalPages, siblingCount: 0 }).map(
        (rangeItem) => (
          <PaginationItem key={rangeItem}>
            {typeof rangeItem === 'number' ? (
              <PaginationLink
                asChild
                page={rangeItem}
                aria-current={rangeItem === currentPage ? 'page' : undefined}
                onClick={(event) => onNavigate(event, hrefFor(rangeItem))}
              >
                <Link href={hrefFor(rangeItem)} />
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ),
      )}

      <PaginationItem>
        <PaginationNext
          asChild
          disabled={currentPage === totalPages}
          onClick={(event) => onNavigate(event, hrefFor(currentPage + 1))}
        >
          <Link href={hrefFor(currentPage + 1)} />
        </PaginationNext>
      </PaginationItem>
    </Pagination>
  );
}

// The out-of-range page leaves the status line empty: its EmptyState heading says what happened.
function describeStatus(
  isPageOutOfRange: boolean,
  page: number,
  limit: number,
  total: number,
): string {
  if (isPageOutOfRange) {
    return '';
  }
  return total > 0 ? describeShownRange(page, limit, total) : 'No products';
}

/** "Showing 13–24 of 47 products", the line the focus moves to after a page change. */
function describeShownRange(page: number, limit: number, total: number): string {
  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);
  const range = first === last ? `${first}` : `${first}–${last}`;
  return `Showing ${range} of ${total} ${total === 1 ? 'product' : 'products'}`;
}
