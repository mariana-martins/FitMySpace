import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { createRef } from 'react';
import { PageHero } from './';

expect.extend(toHaveNoViolations);

/* ===============================================================
 * CONTENT
 * =============================================================== */

describe('PageHero — content', () => {
  it("renders the title as the page's level 1 heading", () => {
    render(<PageHero title="Recent Arrivals" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Recent Arrivals' })).toBeVisible();
  });

  it('renders the description and the children', () => {
    render(
      <PageHero title="Recent Arrivals" description="The latest products we have found.">
        <button type="button">Browse rooms</button>
      </PageHero>,
    );
    expect(screen.getByText('The latest products we have found.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse rooms' })).toBeInTheDocument();
  });

  it('draws no icon unless one is given', () => {
    const { container } = render(<PageHero title="About FitMySpace" />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('hides the icon from assistive technology', () => {
    const { container } = render(<PageHero title="Recent Arrivals" icon="clock" />);
    const icon = container.querySelector('svg');
    expect(icon).toHaveClass('lucide-clock');
    expect(icon?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('passes native props and the class name to the wrapper', () => {
    render(<PageHero title="Recent Arrivals" data-testid="hero" className="custom" />);
    expect(screen.getByTestId('hero')).toHaveClass('custom');
  });

  it('forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<PageHero ref={ref} title="Recent Arrivals" data-testid="hero" />);
    expect(ref.current).toBe(screen.getByTestId('hero'));
  });
});

/* ===============================================================
 * ACCESSIBILITY
 * =============================================================== */

describe('PageHero — accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(
      <PageHero title="Recent Arrivals" description="The latest products." icon="clock">
        <button type="button">Browse rooms</button>
      </PageHero>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
