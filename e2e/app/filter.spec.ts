import { expect, test, type Locator, type Page } from '@playwright/test';

import {
  chooseStoreFilter,
  expectedCardsOnFirstPage,
  openHomePage,
  productCards,
  searchThroughApi,
} from './support';

/** The store id of `IKEA` in `src/mocks/data.ts`, which is what the filter sends as `?store=`. */
const IKEA_STORE_ID = '2';

/**
 * Holds every server render of a client navigation (the requests Next.js marks with an `rsc`
 * header) until the returned function is called, so a test can act while the URL is still the old one.
 */
async function holdNavigations(page: Page): Promise<() => void> {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*', async (route) => {
    if (route.request().headers()['rsc']) await released;
    await route.fallback();
  });
  return release;
}

/**
 * The placeholder cards a slow search puts in place of the old products. They are hidden from
 * assistive technology (the status line speaks for them), so no role finds them.
 */
function placeholderCards(results: Locator): Locator {
  return results.locator('ul[aria-hidden="true"] > li');
}

test.describe('filters', () => {
  test('a room filter narrows the results and toggles off', async ({ page }) => {
    await openHomePage(page);

    const matches = await searchThroughApi(page, { room: 'kitchen' });
    const kitchen = page.getByRole('button', { name: 'Kitchen' });
    await expect(kitchen).toHaveAttribute('aria-pressed', 'false');

    await kitchen.click();

    await expect(page).toHaveURL(/room=kitchen/);
    await expect(kitchen).toHaveAttribute('aria-pressed', 'true');
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));
    await expect(productCards(page).filter({ hasText: /kitchen/i })).toHaveCount(
      expectedCardsOnFirstPage(matches.total),
    );

    await kitchen.click();

    await expect(page).not.toHaveURL(/room=/);
    await expect(kitchen).toHaveAttribute('aria-pressed', 'false');
  });

  test('the store filter keeps one store', async ({ page }) => {
    await openHomePage(page);

    const matches = await searchThroughApi(page, { store: IKEA_STORE_ID });
    await chooseStoreFilter(page, 'IKEA');

    await expect(page).toHaveURL(new RegExp(`store=${IKEA_STORE_ID}`));
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));
    // The card carries the store's name, so every card on screen must carry this one.
    await expect(productCards(page).filter({ hasText: 'IKEA' })).toHaveCount(
      expectedCardsOnFirstPage(matches.total),
    );

    await chooseStoreFilter(page, 'All Stores');

    await expect(page).not.toHaveURL(/store=/);
    await expect(productCards(page)).toHaveCount(
      expectedCardsOnFirstPage((await searchThroughApi(page)).total),
    );
  });

  test('changing a filter goes back to the first page', async ({ page }) => {
    await page.goto('/?page=2');
    await expect(productCards(page)).not.toHaveCount(0);

    await page.getByRole('button', { name: 'Kitchen' }).click();

    await expect(page).toHaveURL(/room=kitchen/);
    await expect(page).not.toHaveURL(/page=/);
  });

  test('a filter shows at once, and a second one chosen before the page updates keeps it', async ({
    page,
  }) => {
    await openHomePage(page);
    const release = await holdNavigations(page);

    const pantry = page.getByRole('button', { name: 'Pantry' });
    await pantry.click();

    // The server has not answered: the URL is still the old one, but the chip already says pressed.
    await expect(pantry).toHaveAttribute('aria-pressed', 'true');
    await expect(page).not.toHaveURL(/room=/);

    await chooseStoreFilter(page, 'IKEA');
    await expect(page.getByRole('combobox', { name: 'Filter by store' })).toHaveText('IKEA');

    release();

    await expect(page).toHaveURL(new RegExp(`room=pantry&store=${IKEA_STORE_ID}`));
    await expect(pantry).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('combobox', { name: 'Filter by store' })).toHaveText('IKEA');
  });

  // The results are marked busy from the click — `aria-busy` is the ARIA state a screen reader
  // reads, not an implementation detail — and the status line says they are updating. A request
  // this slow swaps the old products for as many placeholder cards, so the page holds still.
  test('a slow filter change shows placeholders in place of the old products until the new ones arrive', async ({
    page,
  }) => {
    await openHomePage(page);

    const everything = await searchThroughApi(page);
    const kitchenMatches = await searchThroughApi(page, { room: 'kitchen' });
    test.skip(kitchenMatches.total >= everything.total, 'the filter would not narrow the results');

    const results = page.getByRole('region', { name: 'Search results' });
    const release = await holdNavigations(page);
    await page.getByRole('button', { name: 'Kitchen' }).click();

    await expect(page).not.toHaveURL(/room=/);
    await expect(results.getByRole('status')).toHaveText('Updating results…');
    await expect(results.locator('[aria-busy="true"]').first()).toBeAttached();
    await expect(placeholderCards(results)).toHaveCount(expectedCardsOnFirstPage(everything.total));
    await expect(productCards(page)).toHaveCount(0);

    release();

    await expect(page).toHaveURL(/room=kitchen/);
    await expect(results.getByRole('status')).toHaveText(
      new RegExp(`^Showing 1(–\\d+)? of ${kitchenMatches.total} product`),
    );
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(kitchenMatches.total));
    await expect(placeholderCards(results)).toHaveCount(0);
    await expect(results.locator('[aria-busy="true"]')).toHaveCount(0);
  });

  // The header's brand link opens the search page too: from a filtered search it runs in the same
  // transition as the filters, so the results are marked busy instead of sitting there unmarked.
  test('the brand link from a filtered search marks the results busy until the rest arrive', async ({
    page,
  }) => {
    const everything = await searchThroughApi(page);
    const kitchenMatches = await searchThroughApi(page, { room: 'kitchen' });
    test.skip(kitchenMatches.total >= everything.total, 'the filter would not narrow the results');

    await page.goto('/?room=kitchen');
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(kitchenMatches.total));

    const results = page.getByRole('region', { name: 'Search results' });
    const release = await holdNavigations(page);
    await page.getByRole('banner').getByRole('link', { name: 'Fit My Space Home' }).click();

    await expect(results.getByRole('status')).toHaveText('Updating results…');
    await expect(results.locator('[aria-busy="true"]').first()).toBeAttached();
    await expect(placeholderCards(results)).toHaveCount(
      expectedCardsOnFirstPage(kitchenMatches.total),
    );

    release();

    await expect(page).not.toHaveURL(/room=/);
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(everything.total));
    await expect(results.locator('[aria-busy="true"]')).toHaveCount(0);
  });
});
