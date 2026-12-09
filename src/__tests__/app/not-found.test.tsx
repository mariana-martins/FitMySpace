import { render, screen } from '@/__tests__/utils';
import NotFound from '@/app/not-found';

// The Page Errors pattern's Not Found; axe runs on it in pages.a11y.test.tsx.
describe('NotFound Page', () => {
  it('says what happened in the one heading, in plain words', () => {
    render(<NotFound />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'We could not find that page' }),
    ).toBeInTheDocument();
  });

  it('says why it may have happened and what to do', () => {
    render(<NotFound />);
    expect(screen.getByText(/the link may be old/i)).toBeInTheDocument();
  });

  it('offers a search as the way on, and the home page', () => {
    render(<NotFound />);
    expect(screen.getByRole('link', { name: 'Search for storage' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  });

  it('renders the search link styled as a button, without nesting a button inside it', () => {
    render(<NotFound />);
    const link = screen.getByRole('link', { name: 'Search for storage' });

    expect(link.querySelector('button')).not.toBeInTheDocument();
    expect(link.closest('button')).not.toBeInTheDocument();
    expect(link).toHaveClass('button', 'fill-primary');
  });
});
