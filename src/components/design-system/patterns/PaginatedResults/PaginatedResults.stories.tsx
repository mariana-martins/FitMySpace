import {
  getPaginationRange,
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../ui/Pagination';
import { Text } from '../../ui/Typography';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';
import type { MouseEvent } from 'react';
import { useState } from 'react';

/* ---------------------------------------------------------------
 * Paginated results (pattern)
 *
 * Its description is in PaginatedResults.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Paginated Results',
});

const PRODUCT_COUNT = 47;
const PRODUCTS_PER_PAGE = 12;
const PRODUCT_TYPES = ['Oak wall shelf', 'Wire basket', 'Linen box', 'Bamboo caddy'];

/** Sample product names, numbered so a page change is visible at a glance. */
const PRODUCTS = Array.from(
  { length: PRODUCT_COUNT },
  (_unused, index) => `${PRODUCT_TYPES[index % PRODUCT_TYPES.length]} no. ${index + 1}`,
);

function PaginatedResultsRecipe() {
  const [currentPage, setCurrentPage] = useState(1);
  const pageCount = Math.ceil(PRODUCT_COUNT / PRODUCTS_PER_PAGE);
  const firstShown = (currentPage - 1) * PRODUCTS_PER_PAGE + 1;
  const lastShown = Math.min(currentPage * PRODUCTS_PER_PAGE, PRODUCT_COUNT);
  const productsOnPage = PRODUCTS.slice(firstShown - 1, lastShown);

  const goTo = (page: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setCurrentPage(page);
    document.getElementById('results-summary')?.focus();
  };

  return (
    <section
      aria-labelledby="results-summary"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-lg)',
        width: '36rem',
        maxWidth: '100%',
      }}
    >
      <Text as="p" id="results-summary" tabIndex={-1} style={{ margin: 0 }}>
        Showing {firstShown}–{lastShown} of {PRODUCT_COUNT} storage products
      </Text>
      <ul
        style={{
          display: 'grid',
          width: '100%',
          gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))',
          gap: 'var(--ds-semantic-spacing-gap-sm) var(--ds-semantic-spacing-gap-xl)',
          margin: 0,
          padding: 0,
          listStyle: 'none',
        }}
      >
        {productsOnPage.map((product) => (
          <li key={product}>
            <Text as="span" size="sm">
              {product}
            </Text>
          </li>
        ))}
      </ul>
      <Pagination aria-label="Search results pages">
        <PaginationItem>
          <PaginationPrevious
            href={`?q=shelf&page=${currentPage - 1}`}
            disabled={currentPage === 1}
            onClick={goTo(currentPage - 1)}
          />
        </PaginationItem>
        {getPaginationRange({ page: currentPage, pageCount }).map((rangeItem) => (
          <PaginationItem key={rangeItem}>
            {typeof rangeItem === 'number' ? (
              <PaginationLink
                page={rangeItem}
                href={`?q=shelf&page=${rangeItem}`}
                aria-current={rangeItem === currentPage ? 'page' : undefined}
                onClick={goTo(rangeItem)}
              />
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`?q=shelf&page=${currentPage + 1}`}
            disabled={currentPage === pageCount}
            onClick={goTo(currentPage + 1)}
          />
        </PaginationItem>
      </Pagination>
    </section>
  );
}

/* ---------------------------------------------------------------
 * Paginated results
 * --------------------------------------------------------------- */

/**
 * Click "2" or "Next": the products change, the line above them now says "Showing 13–24 of 47",
 * and the keyboard focus jumps up to that line, ready to read the new page from the top.
 */
export const PaginatedResults = meta.story({
  name: 'Paginated Results (A11y)',
  render: PaginatedResultsRecipe,
  parameters: {
    docs: {
      source: {
        code: `<section aria-labelledby="results-summary">
  <Text as="p" id="results-summary" tabIndex={-1}>
    Showing {firstShown}–{lastShown} of {total} storage products
  </Text>

  <ProductGrid products={productsOnPage} />

  {totalPages > 1 && (
    <Pagination aria-label="Search results pages">
      <PaginationItem>
        <PaginationPrevious asChild disabled={currentPage === 1}>
          <NextLink href={pageHref(currentPage - 1)} />
        </PaginationPrevious>
      </PaginationItem>
      {getPaginationRange({ page: currentPage, pageCount: totalPages }).map((rangeItem) => (
        <PaginationItem key={rangeItem}>
          {typeof rangeItem === 'number' ? (
            <PaginationLink
              asChild
              page={rangeItem}
              aria-current={rangeItem === currentPage ? 'page' : undefined}
            >
              <NextLink href={pageHref(rangeItem)} />
            </PaginationLink>
          ) : (
            <PaginationEllipsis />
          )}
        </PaginationItem>
      ))}
      <PaginationItem>
        <PaginationNext asChild disabled={currentPage === totalPages}>
          <NextLink href={pageHref(currentPage + 1)} />
        </PaginationNext>
      </PaginationItem>
    </Pagination>
  )}
</section>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Showing 1–12 of 47 storage products')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Page 2' })).toHaveAttribute(
      'href',
      '?q=shelf&page=2',
    );
    await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});

/* ---------------------------------------------------------------
 * Paginated Results (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const PaginatedResultsInteraction = PaginatedResults.extend({
  name: 'Paginated Results (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Page 2' }));
    await expect(canvas.getByText('Showing 13–24 of 47 storage products')).toHaveFocus();
    await expect(canvas.getByText('Oak wall shelf no. 13')).toBeVisible();
    await expect(canvas.queryByText('Oak wall shelf no. 1')).not.toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});
