import { expect, waitFor, within } from 'storybook/test';
import { SampleSiteHeader } from '../../docs';
import preview from '#.storybook/preview';

/* ---------------------------------------------------------------
 * Site header (pattern)
 *
 * Its description is in SiteHeader.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Site Header',
});

/* ---------------------------------------------------------------
 * Wide screen
 * --------------------------------------------------------------- */

/**
 * On a desktop: the brand on the left, the sections on the right. Click a section to make it the
 * current page.
 */
export const WideScreen = meta.story({
  name: 'Wide Screen (A11y)',
  render: () => (
    <div style={{ width: '56rem', maxWidth: '100%' }}>
      <SampleSiteHeader layout="wide" />
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<header>
  <span className={styles.brand}>
    <Link asChild appearance="standalone" animated={false}>
      <NextLink href="/"><span className={styles['brand-mark']}><Icon size="sm">{DS_ICONS.home.icon}</Icon></span>Fit My Space</NextLink>
    </Link>
  </span>

  <nav aria-label="Main navigation">
    <ul>
      {navigation.map((item) => (
        <li key={item.href}>
          <Link asChild appearance="standalone" size="lg" aria-current={pathname === item.href ? 'page' : undefined}>
            <NextLink href={item.href}>{item.name}</NextLink>
          </Link>
        </li>
      ))}
    </ul>
  </nav>
</header>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeInTheDocument();
    const navigation = canvas.getByRole('navigation', { name: 'Main navigation' });
    await expect(within(navigation).getByRole('link', { name: 'Recent Arrivals' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});

/* ---------------------------------------------------------------
 * On a phone
 * --------------------------------------------------------------- */

/**
 * On a narrow screen the sections fold behind "Open the menu". The menu is a sheet sliding in from
 * the end edge, where the button is, holding the same navigation as rows, the current one marked;
 * picking one closes the menu.
 */
export const OnAPhone = meta.story({
  name: 'On a Phone (A11y)',
  render: () => (
    <div style={{ width: '22rem', maxWidth: '100%' }}>
      <SampleSiteHeader layout="narrow" />
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<header>
  <span className={styles.brand}>
    <Link asChild appearance="standalone" animated={false}>
      <NextLink href="/"><span className={styles['brand-mark']}><Icon size="sm">{DS_ICONS.home.icon}</Icon></span>Fit My Space</NextLink>
    </Link>
  </span>

  <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
    <SheetTrigger asChild>
      <Button variant="secondary" appearance="ghost" size="md" icon="menu" aria-label="Open the menu" />
    </SheetTrigger>
    <SheetContent side="end" size="sm" initialFocus="title" closeLabel="Close the menu">
      <SheetTitle>Menu</SheetTitle>
      <SheetBody>
        <nav aria-label="Main navigation">
          <List size="sm">
            {navigation.map((item) => (
              <ListItem key={item.href} icon={item.icon}>
                <Link asChild appearance="standalone" stretched aria-current={…}>
                  <NextLink href={item.href} onClick={() => setMenuOpen(false)}>{item.name}</NextLink>
                </Link>
              </ListItem>
            ))}
          </List>
        </nav>
      </SheetBody>
    </SheetContent>
  </Sheet>
</header>`,
      },
      story: { height: '480px' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Open the menu' })).toBeEnabled();
    await expect(within(document.body).queryByRole('dialog')).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * On a Phone (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const OnAPhoneInteraction = OnAPhone.extend({
  name: 'On a Phone (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    const menuButton = canvas.getByRole('button', { name: 'Open the menu' });
    await userEvent.click(menuButton);

    const menu = await page.findByRole('dialog', { name: 'Menu' });
    // The menu holds only links, which Radix never focuses first: the title takes the focus,
    // and Tab moves on to the first link.
    await expect(within(menu).getByRole('heading', { name: 'Menu' })).toHaveFocus();
    await userEvent.tab();
    await expect(within(menu).getByRole('link', { name: 'Recent Arrivals' })).toHaveFocus();
    await userEvent.click(within(menu).getByRole('link', { name: 'About Us' }));
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(menuButton).toHaveFocus();

    await userEvent.click(menuButton);
    const reopened = await page.findByRole('dialog', { name: 'Menu' });
    await expect(within(reopened).getByRole('link', { name: 'About Us' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});
