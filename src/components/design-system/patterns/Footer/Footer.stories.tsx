import { expect, within } from 'storybook/test';
import preview from '#.storybook/preview';
import { SampleFooter } from '../../docs';

/* ---------------------------------------------------------------
 * Footer (pattern)
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Footer',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The end of every page: the brand again, a sitemap of two named groups of links that are useful from anywhere, and the small print about where the prices come from.\n\n' +
          '### What It Solves\n' +
          "People who reach the bottom of a page are looking for a way on, or for the fine print. The footer gives both: every room and every page in a few named groups, as a shop's footer does, without repeating the header's navigation as it is.\n\n" +
          '### When to Use\n' +
          '- **Every page of the app,** below the main content.\n' +
          '- **Only pages that exist.** A group for help, contact or the legal pages joins when those pages do; a link to nothing is worse than no link.\n' +
          '- **Not for:** the main sections on their own (they are in the Site Header), or anything people need before they scroll.\n\n' +
          '### Anatomy\n' +
          '- A `<footer>` with a faint top line, the same `border.disabled` line the header draws under its bar.\n' +
          '- **The brand:** the mark and the name, as the Site Header draws them, linking home, with the tagline in `Text` under them.\n' +
          '- **The sitemap:** one `<nav>` per group, named by its `Heading` (`size="xs"`, one step above the links, so the title leads without outshouting them or the brand), holding a plain list of standalone `Link`s (`size="sm"`), `semantic.spacing.gap.md` apart. Not a `List`: its rows are built for an icon, a description and an action, and would spread a column of short links too far apart. "Shop by room" lists the nine rooms in two short columns; "Discover" lists the pages (All products, Recent Arrivals, About Us). No group repeats the brand\'s name, which already leads the footer.\n' +
          '- **The small print:** a `Caption` under a second faint line, at the end.\n' +
          '- **On a wide screen** the brand leads one row of three columns, the rooms twice as wide as Discover. **On a phone** everything stacks: the brand, the rooms in their two columns, then Discover.\n\n' +
          '### Accessibility\n' +
          '- **Landmarks:** `<footer>` is the page\'s content information, and each group is a named navigation ("Shop by room"), so the groups can be told apart from the Main Navigation.\n' +
          '- **Headings at level 2,** like the sections of the page, so the footer groups appear in the outline after the content.\n' +
          '- **Links say where they go** on their own ("Recent Arrivals", "Kitchen"), because a footer is often read as a list of links. The brand link is named by its text alone: the mark is decoration (`alt=""`).\n\n' +
          '### In the App\n' +
          '- `organisms/Footer` composes it; the root layout (`src/app/layout.tsx`) renders it after `<main>`, as the Page Layout pattern composes the frame; Next.js `<Link>` goes inside each `Link` with `asChild`.\n' +
          '- The rooms come from `ROOM_LABELS` and link to the search filtered by each (`/?room=kitchen`), the same URL the room chips write.',
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Wide Screen
 * --------------------------------------------------------------- */

export const WideScreen = meta.story({
  name: 'Wide Screen (A11y)',
  render: () => (
    <div style={{ width: '64rem', maxWidth: '100%' }}>
      <SampleFooter layout="wide" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The brand, then the two groups of the sitemap in one row, and the small print under a faint line.',
      },
      source: {
        code: `<footer>
  <div className={styles.sitemap}>
    <div>
      <Brand />
      <Text size="sm">Discover the perfect home organization products across multiple stores.</Text>
    </div>
    <nav aria-labelledby="footer-rooms">
      <Heading id="footer-rooms" level={2} size="xs">Shop by room</Heading>
      <ul className={styles['room-links']}>
        {Object.entries(ROOM_LABELS).map(([room, label]) => (
          <li key={room}>
            <Link asChild appearance="standalone" size="sm">
              <NextLink href={\`/?room=\${room}\`}>{label}</NextLink>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    {/* … Discover, the same way */}
  </div>
  <Caption as="p">© 2026 Fit My Space. Prices and stock come from each store and can change.</Caption>
</footer>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const footer = canvas.getByRole('contentinfo');
    await expect(within(footer).getAllByRole('navigation')).toHaveLength(2);
    const rooms = canvas.getByRole('navigation', { name: 'Shop by room' });
    await expect(within(rooms).getAllByRole('link')).toHaveLength(9);
    await expect(canvas.getByRole('link', { name: 'Recent Arrivals' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Fit My Space' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * On a Phone
 * --------------------------------------------------------------- */

export const OnAPhone = meta.story({
  name: 'On a Phone (A11y)',
  render: () => (
    <div style={{ width: '22rem', maxWidth: '100%' }}>
      <SampleFooter layout="narrow" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The same footer stacked: the brand, the rooms in their two columns, then Discover. Nothing hides behind a button: a footer is short enough to read whole.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('navigation')).toHaveLength(2);
    await expect(canvas.getByRole('link', { name: 'About Us' })).toBeVisible();
  },
});
