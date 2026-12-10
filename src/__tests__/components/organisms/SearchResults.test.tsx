import { SearchResults, SearchResultsLoading } from '@/components/organisms/SearchResults';
import { type SearchParamsObject } from '@/hooks/usePagination';
import { act, render, screen, within } from '@/__tests__/utils';
import { RESULTS_PLACEHOLDER_DELAY_MS } from '@/lib/constants';
import { type ProductSearchResponse } from '@/types';
import userEvent from '@testing-library/user-event';
import { mockProducts } from '@/mocks/data';

// The page links are Next.js router links; the tests only need their href and their click.
jest.mock('next/link', () => ({
  __esModule: true,
  default: function MockLink({
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return <a {...props}>{children}</a>;
  },
}));

const mockPush = jest.fn();
// `useSearch` reads the URL and writes the next one; the helper below keeps the two in step.
let mockSearchParams = new URLSearchParams();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => '/',
  useSearchParams: () => mockSearchParams,
}));

let mockSearchResponse: ProductSearchResponse;
jest.mock('@/hooks/useProducts', () => ({
  useSuspenseSearchProducts: () => ({ data: mockSearchResponse }),
}));

// The shared transition cannot run in jsdom: a test sets `isPending` to stand for a search in flight.
let mockIsPending = false;
jest.mock('@/hooks/useSearchPending', () => ({
  useSearchPending: () => ({
    isPending: mockIsPending,
    startSearch: (action: () => void) => action(),
  }),
}));

function mockSearchResults({ total, page }: { total: number; page: number }) {
  const productsOnPage = page === 1 ? mockProducts.slice(0, Math.min(total, 12)) : [];
  mockSearchResponse = { products: productsOnPage, total, page, limit: 12 };
}

function toUrlSearchParams(searchParams: SearchParamsObject): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (typeof value === 'string') {
      params.set(key, value);
    }
  });
  return params;
}

/**
 * The element for these search params. `useSearch` reads the live URL, so the mock behind
 * `useSearchParams` is set to the same params here, once, outside the render.
 */
function resultsAt(searchParams: SearchParamsObject) {
  mockSearchParams = toUrlSearchParams(searchParams);
  return <SearchResults searchParams={searchParams} />;
}

describe('SearchResults', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockIsPending = false;
  });

  it('renders the products and pagination for a valid page', () => {
    mockSearchResults({ total: 20, page: 1 });
    render(resultsAt({}));

    expect(screen.getByRole('list', { name: 'Product grid' })).toBeInTheDocument();

    const pagination = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(pagination).getByRole('link', { name: 'Page 1' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(pagination).getByRole('link', { name: 'Page 2' })).toHaveAttribute(
      'href',
      '/?page=2',
    );
    expect(within(pagination).getByRole('link', { name: 'Previous page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('says which products are on screen', () => {
    mockSearchResults({ total: 20, page: 2 });
    render(resultsAt({ page: '2' }));

    expect(screen.getByText('Showing 13–20 of 20 products')).toBeInTheDocument();
  });

  // The status line is rendered with the results it describes, so the server HTML carries it:
  // the summary the results are in, not "Loading products…" above products already on screen.
  it('keeps the same status line across searches, saying what the results are', () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));
    const statusLine = screen.getByRole('status');

    mockSearchResults({ total: 3, page: 1 });
    rerender(resultsAt({ query: 'box' }));

    expect(screen.getByRole('status')).toBe(statusLine);
    expect(statusLine).toHaveTextContent('Showing 1–3 of 3 products');
  });

  // The router swaps the page in the real app; here a rerender with the new page stands in.
  it('moves focus to the summary of the new page when a page link is followed', async () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));

    const user = userEvent.setup();
    await user.click(
      within(screen.getByRole('navigation', { name: 'Pagination' })).getByRole('link', {
        name: 'Page 2',
      }),
    );
    // The link navigates in the shared transition instead of letting Next.js navigate natively.
    expect(mockPush).toHaveBeenCalledWith('/?page=2');

    mockSearchResults({ total: 20, page: 2 });
    rerender(resultsAt({ page: '2' }));

    expect(screen.getByText('Showing 13–20 of 20 products')).toHaveFocus();
  });

  it('leaves the focus alone after a click on the current page, even when a search follows', async () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));

    const user = userEvent.setup();
    await user.click(
      within(screen.getByRole('navigation', { name: 'Pagination' })).getByRole('link', {
        name: 'Page 1',
      }),
    );
    mockSearchResults({ total: 3, page: 1 });
    rerender(resultsAt({ query: 'box' }));

    expect(screen.getByText('Showing 1–3 of 3 products')).not.toHaveFocus();
  });

  it('leaves the focus alone when a page opens in a new tab', async () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));

    const user = userEvent.setup();
    await user.keyboard('{Control>}');
    await user.click(
      within(screen.getByRole('navigation', { name: 'Pagination' })).getByRole('link', {
        name: 'Page 2',
      }),
    );
    await user.keyboard('{/Control}');
    mockSearchResults({ total: 20, page: 2 });
    rerender(resultsAt({ page: '2' }));

    expect(screen.getByText('Showing 13–20 of 20 products')).not.toHaveFocus();
  });

  it('shows the regular empty state when nothing matches', () => {
    mockSearchResults({ total: 0, page: 1 });
    render(resultsAt({ query: 'spaceship' }));

    expect(
      screen.getByRole('heading', { level: 3, name: 'No products found for "spaceship"' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /go to page/i })).not.toBeInTheDocument();
  });

  it('keeps the status line when nothing matches, saying there are no products', () => {
    mockSearchResults({ total: 0, page: 1 });
    render(resultsAt({ query: 'spaceship' }));

    expect(screen.getByRole('status')).toHaveTextContent('No products');
  });

  it('offers one way out of the empty state that clears the search and the filters', async () => {
    mockSearchResults({ total: 0, page: 1 });
    const { rerender } = render(resultsAt({ query: 'spaceship', store: 'container-store' }));

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }));

    // `useSearch` keeps the scroll position, so the filters and the summary stay in view.
    expect(mockPush).toHaveBeenCalledWith('/', { scroll: false });

    // The button went away with the empty state, so the focus goes to the line that changed.
    mockSearchResults({ total: 20, page: 1 });
    rerender(resultsAt({}));

    expect(screen.getByText('Showing 1–12 of 20 products')).toHaveFocus();
  });

  it('speaks of the filters, and offers to clear them, when only filters are set', async () => {
    mockSearchResults({ total: 0, page: 1 });
    render(resultsAt({ room: 'garage', store: 'container-store' }));

    expect(
      screen.getByRole('heading', { level: 3, name: 'No products match these filters' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/start by searching/i)).not.toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(mockPush).toHaveBeenCalledWith('/', { scroll: false });
  });

  it('offers no way out when the whole catalogue is already showing', () => {
    mockSearchResults({ total: 0, page: 1 });
    render(resultsAt({}));

    expect(screen.queryByRole('button', { name: /^clear/i })).not.toBeInTheDocument();
  });

  // While a search is pending the results are busy and the status line says they are updating — the
  // transition's own state, which jsdom cannot run; the filter journey walks it in a browser. Here
  // the idle contract.
  it('marks the results area as not busy while the results are on screen', () => {
    mockSearchResults({ total: 20, page: 1 });
    render(resultsAt({}));

    const grid = screen.getByRole('list', { name: 'Product grid' });
    expect(grid.closest('[aria-busy]')).toHaveAttribute('aria-busy', 'false');
    // The status line stays out of the busy subtree, so it is still read while loading.
    expect(screen.getByRole('status').closest('[aria-busy]')).toBeNull();
  });

  describe('when the page is beyond the last page', () => {
    it('explains that the page does not exist', () => {
      mockSearchResults({ total: 20, page: 99 });
      render(resultsAt({ page: '99' }));

      expect(
        screen.getByRole('heading', { level: 3, name: "Page 99 doesn't exist" }),
      ).toBeInTheDocument();
      expect(screen.getByText('These results only go up to page 2.')).toBeInTheDocument();
      expect(screen.queryByRole('navigation', { name: /pagination/i })).not.toBeInTheDocument();
    });

    it('leaves the status line empty, so the empty-state heading carries the news', () => {
      mockSearchResults({ total: 20, page: 99 });
      render(resultsAt({ page: '99' }));

      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('navigates to the last page, keeping the other filters', async () => {
      mockSearchResults({ total: 20, page: 99 });
      const user = userEvent.setup();
      render(resultsAt({ query: 'box', page: '99' }));

      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));

      expect(mockPush).toHaveBeenCalledWith('/?query=box&page=2');
    });

    it('moves focus to the summary once the page it offers arrives', async () => {
      mockSearchResults({ total: 20, page: 99 });
      const { rerender } = render(resultsAt({ page: '99' }));

      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      mockSearchResults({ total: 20, page: 2 });
      rerender(resultsAt({ page: '2' }));

      expect(screen.getByText('Showing 13–20 of 20 products')).toHaveFocus();
    });
  });
});

describe('SearchResults — a search in flight', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockPush.mockClear();
    mockIsPending = false;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  /** The placeholder cards: hidden from assistive technology, so found by their list. */
  function placeholderCards() {
    return document.querySelectorAll('ul[aria-hidden="true"] > li');
  }

  /** The same results, now with a search in flight, rendered again as React would. */
  function startPendingSearch(rerender: (ui: React.ReactElement) => void, searchParams = {}) {
    mockIsPending = true;
    rerender(resultsAt(searchParams));
  }

  it('keeps the old products on screen, busy, while the search is quick', () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));

    startPendingSearch(rerender);
    act(() => jest.advanceTimersByTime(RESULTS_PLACEHOLDER_DELAY_MS - 1));

    expect(screen.getByRole('status')).toHaveTextContent('Updating results…');
    const grid = screen.getByRole('list', { name: 'Product grid' });
    expect(grid.closest('[aria-busy]')).toHaveAttribute('aria-busy', 'true');
    expect(placeholderCards()).toHaveLength(0);
  });

  it('swaps a slow search for as many placeholder cards, keeping the pages under them', () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));

    startPendingSearch(rerender);
    act(() => jest.advanceTimersByTime(RESULTS_PLACEHOLDER_DELAY_MS));

    expect(screen.queryByRole('list', { name: 'Product grid' })).not.toBeInTheDocument();
    expect(placeholderCards()).toHaveLength(12);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    // The status line says it once; the placeholders stay silent.
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('Updating results…');
  });

  it('brings the products back as soon as they arrive', () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));
    startPendingSearch(rerender);
    act(() => jest.advanceTimersByTime(RESULTS_PLACEHOLDER_DELAY_MS));

    mockIsPending = false;
    mockSearchResults({ total: 3, page: 1 });
    rerender(resultsAt({ query: 'box' }));

    expect(placeholderCards()).toHaveLength(0);
    expect(
      within(screen.getByRole('list', { name: 'Product grid' })).getAllByRole('listitem'),
    ).toHaveLength(3);
  });

  it('fills a full page of placeholders when the empty state is what it replaces', () => {
    mockSearchResults({ total: 0, page: 1 });
    const { rerender } = render(resultsAt({ query: 'nothing' }));

    startPendingSearch(rerender, { query: 'nothing' });
    act(() => jest.advanceTimersByTime(RESULTS_PLACEHOLDER_DELAY_MS));

    expect(placeholderCards()).toHaveLength(12);
  });

  it('gives the focus to the status line when the placeholders take the pressed button away', async () => {
    mockSearchResults({ total: 20, page: 99 });
    const { rerender } = render(resultsAt({ page: '99' }));

    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
    startPendingSearch(rerender, { page: '99' });
    act(() => jest.advanceTimersByTime(RESULTS_PLACEHOLDER_DELAY_MS));

    expect(screen.queryByRole('button', { name: 'Go to page 2' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Updating results…');
  });

  it('leaves the focus on the page link that was followed', async () => {
    mockSearchResults({ total: 20, page: 1 });
    const { rerender } = render(resultsAt({}));

    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole('link', { name: 'Page 2' }));
    startPendingSearch(rerender);
    act(() => jest.advanceTimersByTime(RESULTS_PLACEHOLDER_DELAY_MS));

    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveFocus();
  });
});

describe('SearchResultsLoading', () => {
  // The first load's fallback holds the line the results will fill, so nothing moves when they arrive.
  it('says the products are loading on the same status line, outside the busy grid', () => {
    const { container } = render(<SearchResultsLoading />);

    const statusLine = screen.getByRole('status');
    expect(statusLine).toHaveTextContent('Loading products…');
    expect(statusLine.closest('[aria-busy]')).toBeNull();
    expect(container.querySelector('[aria-busy="true"] ul')).toHaveAttribute('aria-hidden', 'true');
  });
});
