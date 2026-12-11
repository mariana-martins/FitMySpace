import {
  getPaginationRange,
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../ui/Pagination';
import { SAMPLE_PRODUCTS, SAMPLE_ROOMS, SampleProductGrid } from '../../docs';
import { Heading, Label, Text } from '../../ui/Typography';
import type { CSSProperties, MouseEvent } from 'react';
import { Select, SelectItem } from '../../ui/Select';
import { SearchField } from '../../ui/SearchField';
import { EmptyState } from '../../ui/EmptyState';
import { PageHero } from '../../ui/PageHero';
import type { SampleRoom } from '../../docs';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';
import { expect } from 'storybook/test';
import { Chip } from '../../ui/Chip';

/* ---------------------------------------------------------------
 * Search results page (pattern)
 *
 * Its description is in SearchResultsPage.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Pages/Search Results Page',
  parameters: {
    layout: 'padded',
  },
});

const filterRowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'auto 14rem',
  gridTemplateRows: 'auto auto',
  justifyContent: 'start',
  columnGap: 'var(--ds-semantic-spacing-gap-xl)',
  rowGap: 'var(--ds-semantic-spacing-gap-sm)',
  alignItems: 'center',
};

const filterRowFieldStyle: CSSProperties = {
  display: 'grid',
  gridRow: 'span 2',
  gridTemplateRows: 'subgrid',
  alignItems: 'center',
};

const PRODUCTS_PER_PAGE = 8;
const MINIMUM_QUERY_LENGTH = 2;

const SORT_LABELS = {
  relevance: 'Relevance',
  'price-ascending': 'Price: low to high',
  'price-descending': 'Price: high to low',
} as const;
type SortOrder = keyof typeof SORT_LABELS;

function findProducts(query: string, rooms: SampleRoom[], sortOrder: SortOrder) {
  const matches = SAMPLE_PRODUCTS.filter(
    (product) =>
      product.name.toLowerCase().includes(query.toLowerCase()) &&
      (rooms.length === 0 || rooms.includes(product.room)),
  );
  if (sortOrder === 'relevance') return matches;
  const direction = sortOrder === 'price-ascending' ? 1 : -1;
  return [...matches].sort(
    (first, second) => (first.priceInCents - second.priceInCents) * direction,
  );
}

/** "3 products for “shelf” in Bedroom", plus the range once there is more than one page. */
function describeResults(
  count: number,
  query: string,
  rooms: SampleRoom[],
  firstShown: number,
  lastShown: number,
) {
  const products = `${count} ${count === 1 ? 'product' : 'products'}`;
  const forQuery = query ? ` for “${query}”` : '';
  const inRooms = rooms.length ? ` in ${rooms.join(', ')}` : '';
  const range = count > PRODUCTS_PER_PAGE ? `. Showing ${firstShown}–${lastShown}` : '';
  return `${products}${forQuery}${inRooms}${range}`;
}

function SearchResultsPageRecipe() {
  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState('');
  const [queryError, setQueryError] = useState<string | null>(null);
  const [rooms, setRooms] = useState<SampleRoom[]>([]);
  const [sortOrder, setSortOrder] = useState<SortOrder>('relevance');
  const [page, setPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  const products = findProducts(query, rooms, sortOrder);
  const pageCount = Math.max(1, Math.ceil(products.length / PRODUCTS_PER_PAGE));
  const firstShown = (page - 1) * PRODUCTS_PER_PAGE + 1;
  const lastShown = Math.min(page * PRODUCTS_PER_PAGE, products.length);
  const productsOnPage = products.slice(firstShown - 1, lastShown);

  function search(submittedQuery: string) {
    if (submittedQuery.length > 0 && submittedQuery.length < MINIMUM_QUERY_LENGTH) {
      setQueryError(`Enter at least ${MINIMUM_QUERY_LENGTH} characters to search.`);
      searchInputRef.current?.focus();
      return;
    }
    setQueryError(null);
    setQuery(submittedQuery);
    setPage(1);
  }

  function toggleRoom(room: SampleRoom, isSelected: boolean) {
    setRooms((current) =>
      isSelected ? [...current, room] : current.filter((selected) => selected !== room),
    );
    setPage(1);
  }

  function clearEverything() {
    setInputValue('');
    setQuery('');
    setQueryError(null);
    setRooms([]);
    setPage(1);
    searchInputRef.current?.focus();
  }

  const goTo = (nextPage: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setPage(nextPage);
    resultsHeadingRef.current?.focus();
  };

  const pageHref = (pageNumber: number) =>
    `?q=${encodeURIComponent(query)}&page=${String(pageNumber)}`;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-section-md)',
        width: '60rem',
        maxWidth: '100%',
      }}
    >
      <PageHero title="Find storage that fits" description="Search shelves, baskets and drawers.">
        <SearchField
          ref={searchInputRef}
          label="Search products"
          value={inputValue}
          onValueChange={setInputValue}
          onSearch={search}
          onClear={() => search('')}
          style={{ inlineSize: '100%' }}
          {...(queryError ? { invalid: true, error: queryError } : { invalid: false })}
        />
      </PageHero>

      {/* Labels on one grid row, controls centred on the next: see the Filter Bar pattern. */}
      <div style={filterRowStyle}>
        <div style={filterRowFieldStyle}>
          <Label id="page-room-filter-label" size="sm">
            Filter by room
          </Label>
          <div
            role="group"
            aria-labelledby="page-room-filter-label"
            style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-semantic-spacing-gap-sm)' }}
          >
            {SAMPLE_ROOMS.map((room) => (
              <Chip
                key={room}
                size="sm"
                selected={rooms.includes(room)}
                onSelectedChange={(isSelected) => toggleRoom(room, isSelected)}
              >
                {room}
              </Chip>
            ))}
          </div>
        </div>
        <div style={filterRowFieldStyle}>
          <Label as="label" htmlFor="page-sort" size="sm">
            Sort by
          </Label>
          <Select
            id="page-sort"
            size="sm"
            iconStart="arrow-up-down"
            value={sortOrder}
            onValueChange={(nextValue) => {
              setSortOrder(nextValue as SortOrder);
              setPage(1);
            }}
          >
            {(Object.keys(SORT_LABELS) as SortOrder[]).map((sortKey) => (
              <SelectItem key={sortKey} value={sortKey}>
                {SORT_LABELS[sortKey]}
              </SelectItem>
            ))}
          </Select>
        </div>
      </div>

      <section
        aria-labelledby="page-results-heading"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-lg)',
        }}
      >
        <Heading
          ref={resultsHeadingRef}
          id="page-results-heading"
          tabIndex={-1}
          level={2}
          size="sm"
          style={{ margin: 0 }}
        >
          Results
        </Heading>
        <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
          {describeResults(products.length, query, rooms, firstShown, lastShown)}
        </Text>

        {products.length > 0 ? (
          <SampleProductGrid products={productsOnPage} />
        ) : (
          <EmptyState
            title="Nothing matches this search"
            headingLevel={3}
            description="Try a broader word, such as shelf or basket, or fewer rooms."
          >
            <Button variant="secondary" appearance="outline" size="md" onClick={clearEverything}>
              Clear search and filters
            </Button>
          </EmptyState>
        )}

        {pageCount > 1 && (
          <PageLinks page={page} pageCount={pageCount} hrefFor={pageHref} onPick={goTo} />
        )}
      </section>
    </div>
  );
}

interface PageLinksProps {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
  onPick: (page: number) => (event: MouseEvent<HTMLAnchorElement>) => void;
}

function PageLinks({ page, pageCount, hrefFor, onPick }: PageLinksProps) {
  return (
    <Pagination aria-label="Results pages">
      <PaginationItem>
        <PaginationPrevious
          href={hrefFor(page - 1)}
          disabled={page === 1}
          onClick={onPick(page - 1)}
        />
      </PaginationItem>
      {getPaginationRange({ page, pageCount }).map((rangeItem) => (
        <PaginationItem key={rangeItem}>
          {typeof rangeItem === 'number' ? (
            <PaginationLink
              page={rangeItem}
              href={hrefFor(rangeItem)}
              aria-current={rangeItem === page ? 'page' : undefined}
              onClick={onPick(rangeItem)}
            />
          ) : (
            <PaginationEllipsis />
          )}
        </PaginationItem>
      ))}
      <PaginationItem>
        <PaginationNext
          href={hrefFor(page + 1)}
          disabled={page === pageCount}
          onClick={onPick(page + 1)}
        />
      </PaginationItem>
    </Pagination>
  );
}

/* ---------------------------------------------------------------
 * Search results page
 * --------------------------------------------------------------- */

/**
 * Search "shelf", then pick "Bedroom": the line under "Results" follows every step. Clear the
 * search to get 16 products over two pages, and use the page links: the focus moves to "Results".
 * Search "sofa" to reach the empty state.
 */
export const SearchResultsPage = meta.story({
  name: 'Search Results Page (A11y)',
  render: SearchResultsPageRecipe,
  parameters: {
    docs: {
      source: {
        code: `<PageHero title="Find storage that fits" description="Search shelves, baskets and drawers.">
  <SearchField
    className={styles.search} /* inline-size: 100% */
    label="Search products"
    defaultValue={params.q}
    onSearch={setQuery}
  />
</PageHero>

<FilterBar rooms={params.rooms} sort={params.sort} onChange={updateParams} />

<section aria-labelledby="results-heading">
  <Heading ref={resultsHeadingRef} id="results-heading" tabIndex={-1} level={2} size="sm">
    Results
  </Heading>
  <Text as="p" size="sm" role="status">{describeResults(data, params)}</Text>

  {data.products.length > 0 ? (
    <ProductGrid products={data.products} />
  ) : (
    <EmptyState title="Nothing matches this search" headingLevel={3}>
      <Button variant="secondary" appearance="outline" size="md" onClick={clearEverything}>
        Clear search and filters
      </Button>
    </EmptyState>
  )}

  {data.pageCount > 1 && <PageLinks page={params.page} pageCount={data.pageCount} />}
</section>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Find storage that fits',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products. Showing 1–8');
  },
});

/* ---------------------------------------------------------------
 * Search Results Page (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const SearchResultsPageInteraction = SearchResultsPage.extend({
  name: 'Search Results Page (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const status = canvas.getByRole('status');

    await userEvent.click(canvas.getByRole('link', { name: 'Page 2' }));
    await expect(canvas.getByRole('heading', { name: 'Results' })).toHaveFocus();
    await expect(status).toHaveTextContent('16 products. Showing 9–16');

    const searchBox = canvas.getByRole('searchbox', { name: 'Search products' });
    await userEvent.type(searchBox, 'shelf{Enter}');
    await expect(status).toHaveTextContent('3 products for “shelf”');
    await userEvent.click(canvas.getByRole('button', { name: 'Bedroom' }));
    await expect(status).toHaveTextContent('1 product for “shelf” in Bedroom');

    await userEvent.clear(searchBox);
    await userEvent.type(searchBox, 'sofa{Enter}');
    await expect(status).toHaveTextContent('0 products for “sofa” in Bedroom');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search and filters' }));
    await expect(searchBox).toHaveFocus();
    await expect(status).toHaveTextContent('16 products. Showing 1–8');
  },
});
