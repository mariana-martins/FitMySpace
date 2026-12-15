import { render, screen, within } from '@/__tests__/utils';
import { Footer } from '@/components/app/Footer';
import { ROOM_LABELS } from '@/lib/constants';

function getGroup(name: string) {
  return within(screen.getByRole('contentinfo')).getByRole('navigation', { name });
}

describe('Footer', () => {
  it('renders the content information landmark', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('repeats the brand as a link home, with the tagline', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'Fit My Space' })).toHaveAttribute('href', '/');
    expect(screen.getByText(/home organization products across multiple stores/i)).toBeVisible();
  });

  it('names each group of the sitemap by its heading', () => {
    render(<Footer />);
    const footer = screen.getByRole('contentinfo');

    expect(within(footer).getAllByRole('navigation')).toHaveLength(2);
    expect(within(footer).getAllByRole('heading', { level: 2 })).toHaveLength(2);
  });

  it('links every room to the search filtered by it', () => {
    render(<Footer />);
    const rooms = getGroup('Shop by room');

    expect(within(rooms).getAllByRole('link')).toHaveLength(Object.keys(ROOM_LABELS).length);
    expect(within(rooms).getByRole('link', { name: 'Living Room' })).toHaveAttribute(
      'href',
      '/?room=living-room',
    );
  });

  it('links to the pages the app has', () => {
    render(<Footer />);
    const discover = getGroup('Discover');

    expect(within(discover).getByRole('link', { name: 'All products' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(within(discover).getByRole('link', { name: 'Recent Arrivals' })).toHaveAttribute(
      'href',
      '/recent',
    );
    expect(within(discover).getByRole('link', { name: 'About Us' })).toHaveAttribute(
      'href',
      '/about',
    );
  });

  it('states the portfolio disclaimer above the copyright', () => {
    render(<Footer />);
    expect(screen.getByText(/portfolio project, not a real store/i)).toBeInTheDocument();
    expect(screen.getByText(/every product image is AI-generated/i)).toBeInTheDocument();
  });

  it('ends with the small print for this year', () => {
    render(<Footer />);
    expect(
      screen.getByText(
        `© ${new Date().getFullYear()} Fit My Space. A design and engineering showcase.`,
      ),
    ).toBeInTheDocument();
  });
});
