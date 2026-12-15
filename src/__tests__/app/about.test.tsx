import { render, screen, within } from '@/__tests__/utils';
import { axe, toHaveNoViolations } from 'jest-axe';
import AboutPage from '@/app/about/page';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

expect.extend(toHaveNoViolations);

const DESIGN_SYSTEM = join(process.cwd(), 'src/components/design-system');

/** The components are what the entry point exports: one `./ui/` line each. */
function countComponents(): number {
  const entryPoint = readFileSync(join(DESIGN_SYSTEM, 'index.ts'), 'utf8');
  return entryPoint.match(/^export \* from '\.\/ui\//gm)?.length ?? 0;
}

function countPatterns(): number {
  const manifest = JSON.parse(readFileSync(join(DESIGN_SYSTEM, 'manifest.json'), 'utf8')) as {
    patterns: unknown[];
  };
  return manifest.patterns.length;
}

/** The figure drawn for a term of the design system's numbers. */
function statFor(term: string): string | null | undefined {
  const chapter = screen.getByRole('region', { name: 'Design System' });
  return within(chapter).getByText(term).closest('div')?.querySelector('dd')?.textContent;
}

/* === STRUCTURE === */

describe('About page — structure', () => {
  it('has one h1, then the section headings at level 2', () => {
    render(<AboutPage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'About FitMySpace' })).toBeVisible();
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual([
      'Key Features',
      'Design System',
      'Product Images',
      'Technology Stack',
      'Find What Fits',
    ]);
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

  it('says the site is a portfolio project, in a neutral voice', () => {
    render(<AboutPage />);

    expect(screen.getByText(/A portfolio project/)).toBeVisible();
    expect(screen.queryByText(/\b(I|my|me)\b/)).not.toBeInTheDocument();
  });

  it('links the design system chapter to the public Storybook', () => {
    render(<AboutPage />);

    const chapter = screen.getByRole('region', { name: 'Design System' });

    // `opensInNewTab` appends a visually hidden "(opens in a new tab)" to the accessible name.
    expect(within(chapter).getByRole('link', { name: /Browse the Storybook/ })).toHaveAttribute(
      'href',
      'https://mariana-martins.github.io/FitMySpace/',
    );
  });

  it('counts the components and patterns the design system really has', () => {
    render(<AboutPage />);

    expect(statFor('Components')).toBe(String(countComponents()));
    expect(statFor('Patterns')).toBe(String(countPatterns()));
  });

  it('names the model and the local runtime behind the images, with captioned samples', () => {
    render(<AboutPage />);

    const chapter = screen.getByRole('region', { name: 'Product Images' });
    const samples = within(chapter).getByRole('list', { name: 'Sample images' });

    expect(within(chapter).getByText(/FLUX\.2 \[klein\] 4B — mflux 4-bit quantized/)).toBeVisible();
    expect(within(chapter).getByText(/MLX-Serve/)).toBeVisible();
    expect(within(chapter).getByText(/Claude Code/)).toBeVisible();
    expect(within(samples).getAllByRole('figure')).toHaveLength(4);
    expect(within(samples).getByText('Rainbow Drawer Dividers')).toBeVisible();
  });

  it('lists the technology stack as terms and their roles', () => {
    render(<AboutPage />);

    const chapter = screen.getByRole('region', { name: 'Technology Stack' });

    expect(within(chapter).getAllByRole('term')).toHaveLength(6);
    expect(within(chapter).getByText('TanStack Query')).toBeVisible();
  });

  it('closes with the way back into the product', () => {
    render(<AboutPage />);

    const closing = screen.getByRole('region', { name: 'Find What Fits' });

    expect(within(closing).getByRole('link', { name: 'Start searching' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(within(closing).getByRole('link', { name: 'See Recent Arrivals' })).toHaveAttribute(
      'href',
      '/recent',
    );
  });

  it('keeps the icons and the captioned samples out of the accessibility tree as images', () => {
    render(<AboutPage />);

    // The samples' `alt=""` gives them the presentation role: their captions name them.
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

  it('has no axe violations', async () => {
    const { container } = render(<AboutPage />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
