import { expect, test, type Page } from '@playwright/test';

import {
  expectedCardsOnFirstPage,
  openHomePage,
  productCards,
  productGrid,
  searchField,
  searchFor,
  searchThroughApi,
} from './support';

/**
 * Makes the server's answer to a search lose its results: the products arrive in the server render
 * of the navigation (the request Next.js marks with an `rsc` header) as one row of their own, and
 * without it the stream closes with the results still pending, which is how a failed search reaches
 * the page. Only requests for `term` are touched. Returns how many rows it took out.
 */
async function dropSearchResultsFromServer(page: Page, term: string): Promise<() => number> {
  let droppedRows = 0;
  await page.route('**/*', async (route) => {
    const request = route.request();
    if (!request.headers()['rsc'] || !request.url().includes(`query=${term}`)) {
      return route.fallback();
    }

    const response = await route.fetch();
    const body = await response.text();
    const resultsAt = body.indexOf('"products":[');
    if (resultsAt === -1) return route.fulfill({ response, body });

    droppedRows += 1;
    const rowStart = body.lastIndexOf('\n', resultsAt) + 1;
    const rowEnd = body.indexOf('\n', resultsAt) + 1;
    await route.fulfill({ response, body: body.slice(0, rowStart) + body.slice(rowEnd) });
  });
  return () => droppedRows;
}

test.describe('search', () => {
  test('a search narrows the results and puts the term in the URL', async ({ page }) => {
    await openHomePage(page);

    const matches = await searchThroughApi(page, { query: 'pantry' });
    await searchFor(page, 'pantry');

    await expect(page).toHaveURL(/query=pantry/);
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));

    // Every match contains the term in its name or its description, and the card shows both.
    await expect(productCards(page).filter({ hasText: /pantry/i })).toHaveCount(
      expectedCardsOnFirstPage(matches.total),
    );
  });

  // A live region is read only when its text changes; one that remounts with its text stays silent.
  test('the status line stays on the page through a search and says what is there', async ({
    page,
  }) => {
    await openHomePage(page);
    const statusLine = page.getByRole('region', { name: 'Search results' }).getByRole('status');
    await expect(statusLine).toHaveText(/^Showing \d/);
    await statusLine.evaluate((element) => element.setAttribute('data-before-search', ''));

    const matches = await searchThroughApi(page, { query: 'pantry' });
    await searchFor(page, 'pantry');

    await expect(statusLine).toHaveText(
      new RegExp(`^Showing 1(–\\d+)? of ${matches.total} product`),
    );
    await expect(statusLine).toHaveAttribute('data-before-search', '');
  });

  test('the Search button submits what was typed', async ({ page }) => {
    await openHomePage(page);

    const matches = await searchThroughApi(page, { query: 'basket' });
    await searchField(page).fill('basket');
    // `exact`, or the Clear search button answers to it too.
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page).toHaveURL(/query=basket/);
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));
  });

  // The EmptyState is static; the status line is the results summary above it.
  test('a search with no matches says so and says what to change', async ({ page }) => {
    await openHomePage(page);

    await searchFor(page, 'nothingmatches thisterm');

    await expect(
      page.getByRole('heading', { name: 'No products found for "nothingmatches thisterm"' }),
    ).toBeVisible();
    await expect(page.getByText('Try adjusting your search terms')).toBeVisible();
    await expect(productGrid(page)).toHaveCount(0);

    // The empty state's one way back: a search and filters cleared at once.
    const everything = await searchThroughApi(page);
    await page.getByRole('button', { name: 'Clear search and filters' }).click();

    await expect(page).not.toHaveURL(/query=/);
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(everything.total));
  });

  // The failure stays inside the results: the alert says what happened, the search is still in the
  // field, and "Try again" asks the API from the browser and hands the focus to the status line.
  test('a search the server fails to answer says so, keeps the search and recovers', async ({
    page,
  }) => {
    await openHomePage(page);
    const droppedRows = await dropSearchResultsFromServer(page, 'basket');

    await searchFor(page, 'basket');

    const results = page.getByRole('region', { name: 'Search results' });
    await expect(results.getByRole('alert')).toContainText("We couldn't load the products");
    expect(droppedRows(), 'the server answer carried the results').toBeGreaterThan(0);
    await expect(page).toHaveURL(/query=basket/);
    await expect(searchField(page)).toHaveValue('basket');
    await expect(productGrid(page)).toHaveCount(0);

    await page.unroute('**/*');
    const matches = await searchThroughApi(page, { query: 'basket' });
    await results.getByRole('button', { name: 'Try again' }).click();

    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));
    await expect(results.getByRole('alert')).toBeEmpty();
    await expect(results.getByRole('status')).toBeFocused();
    await expect(results.getByRole('status')).toHaveText(
      new RegExp(`^Showing 1(–\\d+)? of ${matches.total} product`),
    );
  });

  test('clearing the search brings the rest of the catalogue back', async ({ page }) => {
    await openHomePage(page);

    await searchFor(page, 'pantry');
    await expect(page).toHaveURL(/query=pantry/);

    const everything = await searchThroughApi(page);
    // `exact`, or the empty state's "Clear search and filters" answers to it too.
    await page.getByRole('button', { name: 'Clear search', exact: true }).click();

    await expect(page).not.toHaveURL(/query=/);
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(everything.total));
  });
});
