import { act, render, screen, waitFor, within } from '@/__tests__/utils';
import { Navbar } from '@/components/organisms/Navbar';
import userEvent from '@testing-library/user-event';
import { growScreen } from '@/__tests__/screenSize';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), prefetch: jest.fn() }),
}));

describe('Navbar', () => {
  beforeEach(() => {
    mockPathname = '/';
  });

  it('renders navigation with correct aria-label', () => {
    render(<Navbar />);
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  });

  it('renders brand link', () => {
    render(<Navbar />);
    const brandLink = screen.getByRole('link', { name: 'Fit My Space Home' });
    expect(brandLink).toBeInTheDocument();
    expect(brandLink).toHaveAttribute('href', '/');
  });

  it('renders brand text', () => {
    render(<Navbar />);
    expect(screen.getByText('Fit My Space')).toBeInTheDocument();
  });

  it('renders desktop navigation links (hidden on mobile)', () => {
    render(<Navbar />);
    expect(screen.getByRole('link', { name: 'Recent Arrivals' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About Us' })).toBeInTheDocument();
  });

  it('Recent Arrivals links to /recent', () => {
    render(<Navbar />);
    expect(screen.getByRole('link', { name: 'Recent Arrivals' })).toHaveAttribute(
      'href',
      '/recent',
    );
  });

  it('About Us links to /about', () => {
    render(<Navbar />);
    expect(screen.getByRole('link', { name: 'About Us' })).toHaveAttribute('href', '/about');
  });

  it('marks the link to the current page with aria-current, and only that one', () => {
    mockPathname = '/about';
    render(<Navbar />);

    expect(screen.getByRole('link', { name: 'About Us' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Recent Arrivals' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('marks no link as current on a page outside the navigation', () => {
    render(<Navbar />);

    for (const name of ['Recent Arrivals', 'About Us']) {
      expect(screen.getByRole('link', { name })).not.toHaveAttribute('aria-current');
    }
  });

  // Mobile menu tests use userEvent: it fires pointerdown/mousedown before click like a real tap,
  // which is what made the old close button reopen the menu
  it('renders the menu button collapsed and linked to the menu', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const menuButton = screen.getByRole('button', { name: 'Open the menu' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton);

    const mobileMenu = screen.getByRole('dialog', { name: 'Menu' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(menuButton).toHaveAttribute('aria-controls', mobileMenu.id);
  });

  it('closes the mobile menu with the close button', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    await user.click(screen.getByRole('button', { name: 'Close the menu' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open the menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('closes the mobile menu on Escape and returns focus to the menu button', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const menuButton = screen.getByRole('button', { name: 'Open the menu' });
    await user.click(menuButton);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
  });

  it('closes the mobile menu when a link is clicked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    const mobileMenu = screen.getByRole('dialog', { name: 'Menu' });
    await user.click(within(mobileMenu).getByRole('link', { name: 'About Us' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  // The menu holds only links, which the sheet never focuses first: the title takes the focus.
  it('puts the focus on the menu title when it opens', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    const mobileMenu = screen.getByRole('dialog', { name: 'Menu' });

    await waitFor(() =>
      expect(within(mobileMenu).getByRole('heading', { name: 'Menu' })).toHaveFocus(),
    );
  });

  it('returns the focus to the menu button when a link is picked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const menuButton = screen.getByRole('button', { name: 'Open the menu' });
    await user.click(menuButton);
    await user.click(
      within(screen.getByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'About Us' }),
    );

    await waitFor(() => expect(menuButton).toHaveFocus());
  });

  it('marks the current page in the menu too', async () => {
    mockPathname = '/recent';
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    const mobileMenu = screen.getByRole('dialog', { name: 'Menu' });

    expect(within(mobileMenu).getByRole('link', { name: 'Recent Arrivals' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(mobileMenu).getByRole('link', { name: 'About Us' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  // A tablet turned on its side: the menu button hides, so an open menu would stay over the
  // wide layout with nowhere to return the focus to.
  it('closes the menu when the screen grows into the wide layout', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();

    act(growScreen);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getAllByRole('navigation', { name: 'Main navigation' })).toHaveLength(1);
  });

  it('keeps keyboard focus inside the open mobile menu', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    const mobileMenu = screen.getByRole('dialog', { name: 'Menu' });

    for (let tabPress = 0; tabPress < 6; tabPress++) {
      await user.tab();
      expect(mobileMenu).toContainElement(document.activeElement as HTMLElement);
    }
  });
});
