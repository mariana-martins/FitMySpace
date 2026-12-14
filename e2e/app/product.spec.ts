import { expect, test } from '@playwright/test';

import { type ApiProduct, productCards, searchThroughApi } from './support';

/** A product the page shows in full: a store link to buy it and its length in the Measurements tab. */
function hasStoreLinkAndLength(product: ApiProduct): boolean {
  return Boolean(product.store.url) && product.dimensions?.length != null;
}

test.describe('product page', () => {
  test('a product opens its detail page', async ({ page }) => {
    await page.goto('/');

    const { products } = await searchThroughApi(page);
    const product = products[0];
    expect(product, 'the catalogue has at least one product').toBeDefined();

    await page.goto(`/products/${product.id}`);

    await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible();
  });

  // The store's site is never opened: the journey checks where the link goes and that it says so.
  test('a product page offers the store, the details and the way back', async ({ page }) => {
    const { products } = await searchThroughApi(page);
    const product = products.find(hasStoreLinkAndLength);
    expect(product, 'the catalogue has a product with a store link and a length').toBeDefined();
    if (!product?.store.url || !product.dimensions) return;

    await page.goto(`/products/${product.id}`);

    const buy = page.getByRole('link', {
      name: `Buy at ${product.store.name} (opens in a new tab)`,
    });
    await expect(buy).toHaveAttribute('href', product.store.url);
    await expect(buy).toHaveAttribute('target', '_blank');
    await expect(buy).toHaveAttribute('rel', /noopener/);

    const tabs = page.getByRole('tablist', { name: 'Product information' });
    await expect(tabs.getByRole('tab', { name: 'Details' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await tabs.getByRole('tab', { name: 'Measurements' }).click();

    const measurements = page.getByRole('tabpanel', { name: 'Measurements' });
    await expect(measurements).toContainText('Length');
    await expect(measurements).toContainText(
      `${product.dimensions.length}${product.dimensions.unit}`,
    );

    await page.getByRole('link', { name: 'Continue Shopping' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(productCards(page)).not.toHaveCount(0);
  });

  test('an unknown product id answers 404', async ({ page }) => {
    /*
     * A `loading.tsx` anywhere above `/products/[id]` turns this response into a 200 with the not-found
     * page inside it (AGENTS.md). The status line is the whole point of the test, so the look of the
     * page is checked second.
     */
    const response = await page.goto('/products/there-is-no-product-with-this-id');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'We could not find that page' })).toBeVisible();

    await page.getByRole('link', { name: 'Search for storage' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeVisible();
  });
});
