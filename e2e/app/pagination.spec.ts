import { expect, test } from '@playwright/test';

import {
  PRODUCTS_PER_PAGE,
  openHomePage,
  pagination,
  productCards,
  searchThroughApi,
} from './support';

// The design-system Pagination names its links "Page n", "Previous page" and "Next page" (the
// legacy buttons said "Go to page n"), and its disabled ends are links with `aria-disabled`
// rather than disabled buttons. `toBeDisabled` reads that attribute, so the assertions keep
// their shape.

function lastPageNumber(total: number): number {
  return Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
}

function cardsOnLastPage(total: number): number {
  return total - (lastPageNumber(total) - 1) * PRODUCTS_PER_PAGE;
}

test.describe('pagination', () => {
  test('the last page holds what is left, and the controls say where they are', async ({
    page,
  }) => {
    await openHomePage(page);

    const { total } = await searchThroughApi(page);
    test.skip(total <= PRODUCTS_PER_PAGE, 'the catalogue fits on one page');
    const lastPage = lastPageNumber(total);

    await expect(pagination(page)).toBeVisible();
    await expect(productCards(page)).toHaveCount(PRODUCTS_PER_PAGE);
    await expect(page.getByRole('link', { name: 'Previous page' })).toBeDisabled();

    await page.getByRole('link', { name: `Page ${lastPage}` }).click();

    await expect(page).toHaveURL(new RegExp(`page=${lastPage}`));
    await expect(productCards(page)).toHaveCount(cardsOnLastPage(total));
    await expect(page.getByText(/^Showing \d/)).toBeFocused();
    await expect(page.getByRole('link', { name: `Page ${lastPage}` })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('link', { name: 'Next page' })).toBeDisabled();

    await page.getByRole('link', { name: 'Previous page' }).click();

    // Page 1 is the URL without a `page` param, which is how `buildPageUrl` writes it.
    const previousPage = lastPage - 1;
    await expect(page).toHaveURL(previousPage > 1 ? new RegExp(`page=${previousPage}$`) : /\/$/);
    await expect(productCards(page)).toHaveCount(PRODUCTS_PER_PAGE);
  });

  test('a page beyond the last one offers the last page instead', async ({ page }) => {
    await page.goto('/?page=99');

    const { total } = await searchThroughApi(page);
    const lastPage = lastPageNumber(total);
    test.skip(total <= PRODUCTS_PER_PAGE, 'the catalogue fits on one page');

    // The out-of-range page has no status line: the EmptyState is static.
    await expect(page.getByRole('heading', { name: /Page 99 doesn.t exist/ })).toBeVisible();
    await expect(page.getByText(`only go up to page ${lastPage}`)).toBeVisible();

    await page.getByRole('button', { name: `Go to page ${lastPage}` }).click();

    await expect(page).toHaveURL(new RegExp(`page=${lastPage}`));
    await expect(productCards(page)).toHaveCount(cardsOnLastPage(total));
  });
});
