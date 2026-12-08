import { expect, test, type Page } from '@playwright/test';

/*
 * Moving between pages. Next.js keeps the scroll position when the new page is already in view
 * and otherwise scrolls to its top; with `scroll-behavior: smooth` on <html> and no
 * `data-scroll-behavior="smooth"` beside it, that scroll turned into a slow glide that stopped
 * with the page's first lines under the sticky header.
 */

function scrollPosition(page: Page): Promise<number> {
  return page.evaluate(() => Math.round(window.scrollY));
}

test.describe('navigation', () => {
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
});
