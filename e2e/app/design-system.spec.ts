import { expect, test } from '@playwright/test';

/*
 * The app renders design-system components with the design system's tokens and font
 * (docs/migration-plan.md). If tokens.css stops loading, the text loses its colour and the
 * brand tint loses its sage; if the font stops loading, the text falls back to another face.
 * Either fails here before anyone else notices. The guard lives on the About page: it renders
 * design-system components (Heading, Text, Card, Icon) on a real route, since the dedicated
 * check page went with the last migration step.
 */

/** Sage 700, which `semantic.colour.text.brand.base` resolves to. */
const BRAND_TEXT = 'rgb(51, 95, 63)';
/** Charcoal 900, which `semantic.colour.text.default.base` resolves to. */
const DEFAULT_TEXT = 'rgb(28, 25, 23)';

test.describe('design system in the app', () => {
  test('the About page renders the design system tokens and DM Sans', async ({ page }) => {
    await page.goto('/about');

    // Typography inherits its colour, so this also checks the page sets the design system's.
    const heading = page.getByRole('heading', { level: 1, name: 'About FitMySpace' });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS('color', DEFAULT_TEXT);

    // The mission heading rests in the brand text colour over the brand tint.
    const missionTitle = page.getByRole('heading', { level: 2, name: 'Our Mission' });
    await expect(missionTitle).toHaveCSS('color', BRAND_TEXT);

    // The Heading sets its own font-family from its typography token, so this checks the font
    // reaches a design-system component, not only the body's style in globals.css.
    await expect(heading).toHaveCSS('font-family', /^"DM Sans"/);

    const fontLoaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('500 16px "DM Sans"');
    });
    expect(fontLoaded, 'DM Sans is loaded, not only named').toBe(true);
  });
});
