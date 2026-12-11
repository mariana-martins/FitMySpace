import { expect, within } from 'storybook/test';
import preview from '#.storybook/preview';
import { Link } from '../../ui/Link';
import { useState } from 'react';

/* ---------------------------------------------------------------
 * Main navigation (pattern)
 *
 * Its description is in MainNavigation.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Main Navigation',
});

const NAVIGATION_ITEMS = [
  { name: 'Recent arrivals', href: '#recent' },
  { name: 'Rooms', href: '#rooms' },
  { name: 'About us', href: '#about' },
] as const;

function MainNavigationRecipe() {
  const [currentHref, setCurrentHref] = useState<string>(NAVIGATION_ITEMS[0].href);

  return (
    <nav aria-label="Main navigation">
      <ul
        style={{
          display: 'flex',
          gap: 'var(--ds-semantic-spacing-gap-xl)',
          margin: 0,
          padding: 0,
          listStyle: 'none',
        }}
      >
        {NAVIGATION_ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              appearance="standalone"
              size="lg"
              aria-current={item.href === currentHref ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                setCurrentHref(item.href);
              }}
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---------------------------------------------------------------
 * Main navigation
 * --------------------------------------------------------------- */

/**
 * Click a section: it becomes the current page, marked for screen readers and by its underline.
 */
export const MainNavigation = meta.story({
  name: 'Main Navigation (A11y)',
  render: MainNavigationRecipe,
  parameters: {
    docs: {
      source: {
        code: `<nav aria-label="Main navigation">\n  <ul>\n    {navigation.map((item) => (\n      <li key={item.href}>\n        <Link\n          asChild\n          appearance="standalone"\n          size="lg"\n          aria-current={pathname === item.href ? 'page' : undefined}\n        >\n          <NextLink href={item.href}>{item.name}</NextLink>\n        </Link>\n      </li>\n    ))}\n  </ul>\n</nav>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Main navigation' });
    await expect(within(navigation).getByRole('link', { name: 'Recent arrivals' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(within(navigation).getAllByRole('listitem')).toHaveLength(3);
  },
});
