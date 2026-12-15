import { expect, within } from 'storybook/test';
import preview from '#.storybook/preview';
import { SampleFooter } from '../../docs';

/* ---------------------------------------------------------------
 * Footer (pattern)
 *
 * Its description is in Footer.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Footer',
});

/* ---------------------------------------------------------------
 * Wide Screen
 * --------------------------------------------------------------- */

/**
 * The brand, then the two groups of the sitemap in one row, and the small print under a faint
 * line.
 */
export const WideScreen = meta.story({
  name: 'Wide Screen (A11y)',
  render: () => (
    <div style={{ width: '64rem', maxWidth: '100%' }}>
      <SampleFooter layout="wide" />
    </div>
  ),
  parameters: {
    docs: {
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
  <div className={styles['small-print']}>
    <Caption as="p" className={styles.disclaimer}>
      A portfolio project, not a real store: the products are not for sale, nothing can be
      ordered, and every product image is AI-generated.
    </Caption>
    <Caption as="p">© 2026 Fit My Space. A design and engineering showcase.</Caption>
  </div>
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

/**
 * The same footer stacked: the brand, the rooms in their two columns, then Discover. Nothing hides
 * behind a button: a footer is short enough to read whole.
 */
export const OnAPhone = meta.story({
  name: 'On a Phone (A11y)',
  render: () => (
    <div style={{ width: '22rem', maxWidth: '100%' }}>
      <SampleFooter layout="narrow" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('navigation')).toHaveLength(2);
    await expect(canvas.getByRole('link', { name: 'About Us' })).toBeVisible();
  },
});
