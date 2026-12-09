import { render, screen, within } from '@/__tests__/utils';
import AboutPage from '@/app/about/page';

/* === STRUCTURE === */

describe('About page — structure', () => {
  it('has one h1, then the section headings at level 2', () => {
    render(<AboutPage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'About FitMySpace' })).toBeVisible();
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Our Mission', 'Key Features', 'Technology Stack']);
  });

  it('lists the six features, each under a level-3 heading', () => {
    render(<AboutPage />);

    const features = screen.getByRole('list', { name: 'Key Features' });
    const items = within(features).getAllByRole('listitem');

    expect(items).toHaveLength(6);
    for (const item of items) {
      expect(within(item).getByRole('heading', { level: 3 })).toBeVisible();
    }
  });

  it('lists the technology stack, named by its heading', () => {
    render(<AboutPage />);

    const stack = screen.getByRole('list', { name: 'Technology Stack' });

    expect(within(stack).getAllByRole('listitem')).toHaveLength(6);
    expect(within(stack).getByText('TanStack Query')).toBeVisible();
  });

  it('keeps the feature icons out of the accessibility tree', () => {
    render(<AboutPage />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('marks the breadcrumb step for this page as the current one', () => {
    render(<AboutPage />);

    const breadcrumb = screen.getByRole('navigation', { name: /breadcrumb/i });

    expect(within(breadcrumb).getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
