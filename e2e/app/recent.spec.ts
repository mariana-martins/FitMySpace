import { expect, test } from '@playwright/test';

import { type ApiProduct, productCards } from './support';

/** Products on the Recent Arrivals page: `RECENT_PRODUCTS_COUNT` in `src/lib/constants.ts`. */
const RECENT_PRODUCTS_COUNT = 8;

test.describe('recent arrivals', () => {
  test('the page lists the newest products first and its breadcrumb leads home', async ({
    page,
  }) => {
    const response = await page.request.get(`/api/products/recent?limit=${RECENT_PRODUCTS_COUNT}`);
    expect(response.ok(), `the API answered ${response.status()}`).toBe(true);
    const newest = (await response.json()) as ApiProduct[];
    expect(newest.length, 'the catalogue has recent products').toBeGreaterThan(0);

    await page.goto('/recent');

    await expect(page.getByRole('heading', { level: 1, name: 'Recent Arrivals' })).toBeVisible();
    // Each card is named by its heading, so the headings in order are the products in order.
    await expect(productCards(page).getByRole('heading', { level: 3 })).toHaveText(
      newest.map((product) => product.name),
    );

    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(breadcrumb.getByRole('link', { name: 'Recent Arrivals' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await breadcrumb.getByRole('link', { name: 'Home' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(productCards(page)).not.toHaveCount(0);
  });
});
