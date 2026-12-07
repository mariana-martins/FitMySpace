import { SAMPLE_NAVIGATION, SampleFooter, SampleSiteHeader } from './';
import { render, screen, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

/* ===============================================================
 * HEADER
 * =============================================================== */

describe('SampleSiteHeader — layouts', () => {
  it('shows the main navigation in a row on a wide screen, the first page current', () => {
    render(<SampleSiteHeader layout="wide" />);
    const navigation = within(screen.getByRole('banner')).getByRole('navigation', {
      name: 'Main navigation',
    });

    expect(within(navigation).getAllByRole('link')).toHaveLength(SAMPLE_NAVIGATION.length);
    expect(within(navigation).getByRole('link', { name: 'Recent Arrivals' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('folds the navigation behind a menu button on a narrow screen', () => {
    render(<SampleSiteHeader layout="narrow" />);

    expect(screen.getByRole('button', { name: 'Open the menu' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<SampleSiteHeader layout="wide" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ===============================================================
 * FOOTER
 * =============================================================== */

describe('SampleFooter — sitemap', () => {
  it('names each group of links by its heading', () => {
    render(<SampleFooter />);

    expect(within(screen.getByRole('contentinfo')).getAllByRole('navigation')).toHaveLength(2);
    expect(screen.getByRole('navigation', { name: 'Shop by room' })).toBeInTheDocument();
  });

  it('repeats the brand and lists every room', () => {
    render(<SampleFooter />);

    expect(screen.getByRole('link', { name: 'Fit My Space' })).toBeInTheDocument();
    const rooms = screen.getByRole('navigation', { name: 'Shop by room' });
    expect(within(rooms).getAllByRole('link')).toHaveLength(9);
  });

  it.each(['wide', 'narrow'] as const)('has no axe violations in the %s layout', async (layout) => {
    const { container } = render(<SampleFooter layout={layout} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
