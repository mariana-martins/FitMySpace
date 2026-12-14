import { expect, test, type Page } from '@playwright/test';

import { openHomePage, productCards } from './support';

/** The pages the header's main navigation opens, by link name and the heading each page opens with. */
const MAIN_NAVIGATION_PAGES = [
  { link: 'Recent Arrivals', path: /\/recent$/, heading: 'Recent Arrivals' },
  { link: 'About Us', path: /\/about$/, heading: 'About FitMySpace' },
] as const;

function scrollPosition(page: Page): Promise<number> {
  return page.evaluate(() => Math.round(window.scrollY));
}

test.describe('navigation', () => {
  /*
   * Next.js keeps the scroll position when the new page is already in view and otherwise scrolls
   * to its top; with `scroll-behavior: smooth` on <html> and no `data-scroll-behavior="smooth"`
   * beside it, that scroll turned into a slow glide that stopped with the page's first lines under
   * the sticky header.
   */
  test('a link from the bottom of a page opens the next page at its top', async ({ page }) => {
    await page.goto('/about');
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    await expect.poll(() => scrollPosition(page)).toBeGreaterThan(0);

    await page.getByRole('banner').getByRole('link', { name: 'Fit My Space' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => scrollPosition(page)).toBe(0);
  });

  // The wide-screen row of links; the phone's menu has its own journey in phone.spec.ts.
  test('the main navigation opens each page and marks the one you are on', async ({ page }) => {
    await openHomePage(page);
    const mainNavigation = page.getByRole('navigation', { name: 'Main navigation' });
    const currentLinks = mainNavigation.locator('[aria-current="page"]');
    await expect(currentLinks).toHaveCount(0);

    for (const { link, path, heading } of MAIN_NAVIGATION_PAGES) {
      await mainNavigation.getByRole('link', { name: link }).click();

      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(currentLinks).toHaveCount(1);
      await expect(mainNavigation.getByRole('link', { name: link })).toHaveAttribute(
        'aria-current',
        'page',
      );
    }

    await page.getByRole('banner').getByRole('link', { name: 'Fit My Space Home' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(productCards(page)).not.toHaveCount(0);
    await expect(currentLinks).toHaveCount(0);
  });
});
