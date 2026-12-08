import { render, screen } from '@/__tests__/utils';
import RootLayout from '@/app/layout';

// Mock the navbar, footer and providers to isolate the frame. The SkipLink stays real: it is a
// plain link with no behaviour of its own, and its own suite covers it.
jest.mock('@/components/organisms/Navbar', () => ({
  Navbar: () => <nav data-testid="navbar">Navbar</nav>,
}));

jest.mock('@/components/organisms/Footer', () => ({
  Footer: () => <footer data-testid="footer">Footer</footer>,
}));

jest.mock('@/app/providers', () => ({
  Providers: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

/*
 * The root layout renders the document's own <html>, which lands inside React Testing Library's
 * container <div>, and React logs that nesting with console.error: an artifact of testing a
 * document root, which Next.js renders itself. Hide that one message; every other error surfaces.
 */
const realConsoleError = console.error;
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    const [message] = args;
    // React formats it with placeholders: 'In HTML, %s cannot be a child of <%s>…'
    if (typeof message === 'string' && message.includes('cannot be a child of')) return;
    realConsoleError(...args);
  };
});
afterAll(() => {
  console.error = realConsoleError;
});

function renderLayout() {
  render(
    <RootLayout>
      <div data-testid="content">Page Content</div>
    </RootLayout>,
  );
}

/*
 * What the frame does — its order and the skip link's target — is checked here; how it looks
 * (the sticky header, the full-height column) lives in its CSS Module, and the keyboard and phone
 * journeys walk it in a real browser.
 */
describe('RootLayout — the page frame', () => {
  it('renders the page inside the one main, which the skip link can focus', () => {
    renderLayout();

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
    expect(main).toHaveAttribute('tabindex', '-1');
    expect(main).toContainElement(screen.getByTestId('content'));
  });

  it('points the skip link at the main content', () => {
    renderLayout();

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });

  it('orders the frame: the skip link, the header with the navigation, main, the footer', () => {
    renderLayout();

    const main = screen.getByRole('main');
    const header = screen.getByRole('banner');
    expect(header).toContainElement(screen.getByTestId('navbar'));
    expect(Array.from(main.parentElement?.children ?? [])).toEqual([
      screen.getByRole('link', { name: 'Skip to content' }),
      header,
      main,
      screen.getByTestId('footer'),
    ]);
  });
});
