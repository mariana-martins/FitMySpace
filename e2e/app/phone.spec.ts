import { expect, test, type Page } from '@playwright/test';

import {
  expectedCardsOnFirstPage,
  openHomePage,
  productCards,
  searchField,
  searchThroughApi,
} from './support';

/*
 * The journeys on a phone (the `phone` project, a Pixel 7 viewport with touch). The desktop journeys
 * never see what only the small screen shows: the menu button, the search form beside its button, the
 * filters in a sheet, the product actions stacked in one column. A responsive class that loses to a
 * design-system CSS Module (Tailwind's utilities sit in a cascade layer, the modules do not) shows up
 * here and nowhere else.
 */

/** Neither the page nor anything in it is wider than the screen, so nothing scrolls sideways. */
async function expectNoSidewaysScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow, 'the page is wider than the screen by this many pixels').toBeLessThanOrEqual(0);
}

test.describe('phone', () => {
  test('the home page fits the screen', async ({ page }) => {
    await openHomePage(page);

    await expect(searchField(page)).toBeVisible();
    await expectNoSidewaysScroll(page);
  });

  test('the search form shows one Search button, and tapping it searches', async ({ page }) => {
    await openHomePage(page);

    const matches = await searchThroughApi(page, { query: 'basket' });
    await searchField(page).fill('basket');

    // A hidden button leaves the accessibility tree, so two here means the desktop one leaked in.
    const searchButtons = page.getByRole('button', { name: 'Search', exact: true });
    await expect(searchButtons).toHaveCount(1);
    await searchButtons.tap();

    await expect(page).toHaveURL(/query=basket/);
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));
  });

  test('the menu button opens the navigation, and a link closes it on its way', async ({
    page,
  }) => {
    await openHomePage(page);

    // The desktop navigation is display:none on a phone, so the only "Main navigation"
    // landmark is the one inside the sheet, which is not open yet.
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Open the menu' }).tap();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();

    await menu.getByRole('link', { name: 'About Us' }).tap();

    await expect(page).toHaveURL(/\/about$/);
    await expect(menu).toBeHidden();
  });

  test('the filters open in a sheet that counts the results and gives the focus back', async ({
    page,
  }) => {
    await openHomePage(page);

    const matches = await searchThroughApi(page, { room: 'kitchen' });
    // The desktop row is hidden on a phone, so these are the sheet's controls, not a second copy.
    await expect(page.getByRole('button', { name: 'Kitchen' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Filters', exact: true }).tap();
    const sheet = page.getByRole('dialog', { name: 'Filters' });
    await expect(sheet).toBeVisible();

    await sheet.getByRole('button', { name: 'Kitchen' }).tap();

    // The filter applies at once, and the sheet stays open to say what it left.
    await expect(page).toHaveURL(/room=kitchen/);
    await expect(sheet.getByRole('button', { name: 'Kitchen' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(sheet.getByRole('status')).toHaveText(
      `${matches.total} ${matches.total === 1 ? 'product' : 'products'}`,
    );

    await sheet.getByRole('button', { name: 'Show products' }).tap();

    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: 'Filters (1)' })).toBeFocused();
    await expect(productCards(page)).toHaveCount(expectedCardsOnFirstPage(matches.total));
    await expectNoSidewaysScroll(page);
  });

  test('a product page fits the screen and stacks its actions', async ({ page }) => {
    await page.goto('/');
    const { products } = await searchThroughApi(page);
    const product = products[0];
    expect(product, 'the catalogue has at least one product').toBeDefined();

    await page.goto(`/products/${product.id}`);
    await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible();
    await expectNoSidewaysScroll(page);

    const buyLink = page.getByRole('link', { name: /^Buy at .+ \(opens in a new tab\)$/ });
    const continueLink = page.getByRole('link', { name: 'Continue Shopping' });
    await expect(buyLink).toBeVisible();
    await expect(continueLink).toBeVisible();

    const buyBox = await buyLink.boundingBox();
    const continueBox = await continueLink.boundingBox();
    expect(buyBox && continueBox, 'both actions have a box on screen').toBeTruthy();
    if (!buyBox || !continueBox) return;

    // One column: the second action sits below the first, not beside it.
    expect(continueBox.y).toBeGreaterThanOrEqual(buyBox.y + buyBox.height);
    // WCAG 2.5.8 asks for 24px; the design system's smallest control is 32px.
    expect(buyBox.height).toBeGreaterThanOrEqual(32);
    expect(continueBox.height).toBeGreaterThanOrEqual(32);

    await continueLink.tap();

    await expect(page).toHaveURL(/\/$/);
    await expect(searchField(page)).toBeVisible();
  });
});
