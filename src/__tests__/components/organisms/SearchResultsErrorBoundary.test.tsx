import { SearchResultsErrorBoundary } from '@/components/organisms/SearchResults';
import { render, screen, waitFor, within } from '@/__tests__/utils';
import { useSuspenseQuery } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';

describe('SearchResultsErrorBoundary', () => {
  let shouldRequestFail: boolean;
  const fetchProducts = jest.fn(async () => {
    if (shouldRequestFail) throw new Error('Request failed');
    return 'Loaded products';
  });

  function ProductsConsumer({ queryKey }: { queryKey: string[] }) {
    const { data } = useSuspenseQuery({ queryKey, queryFn: fetchProducts });
    return <p>{data}</p>;
  }

  // The boundary carries the alert itself, as on the page: it is above the results the fallback replaces.
  function renderSearchArea(resetKeys: unknown[] = ['first search']) {
    return render(
      <>
        <input aria-label="Search" />
        <SearchResultsErrorBoundary resetKeys={resetKeys}>
          <Suspense fallback={<p>Loading</p>}>
            <ProductsConsumer queryKey={['search-flaky']} />
          </Suspense>
        </SearchResultsErrorBoundary>
      </>,
    );
  }

  beforeEach(() => {
    fetchProducts.mockClear();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // The alert is on the page from the start, so a failed search is waited for by its message.
  async function waitForFailure(): Promise<HTMLElement> {
    await screen.findByText("We couldn't load the products");
    return screen.getByRole('alert');
  }

  it('renders the results when the query succeeds', async () => {
    shouldRequestFail = false;
    renderSearchArea();
    expect(await screen.findByText('Loaded products')).toBeInTheDocument();
  });

  // A live region inserted already filled is often not read, so the alert waits here empty.
  it('keeps the alert on the page with nothing to say, ready for a failure', () => {
    shouldRequestFail = false;
    renderSearchArea();

    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('shows the error inside the results area and keeps the rest of the page', async () => {
    shouldRequestFail = true;
    renderSearchArea();

    expect(await waitForFailure()).toHaveTextContent("We couldn't load the products");
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
  });

  it('fetches again when try again is clicked', async () => {
    shouldRequestFail = true;
    const user = userEvent.setup();
    renderSearchArea();
    await waitForFailure();

    shouldRequestFail = false;
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findByText('Loaded products')).toBeInTheDocument();
    expect(fetchProducts).toHaveBeenCalledTimes(2);
  });

  it('puts the focus on the new "Try again" when the retry fails again', async () => {
    shouldRequestFail = true;
    const user = userEvent.setup();
    renderSearchArea();
    await waitForFailure();

    await user.click(screen.getByRole('button', { name: /try again/i }));
    await waitFor(() => expect(fetchProducts).toHaveBeenCalledTimes(2));

    await waitFor(() => expect(screen.getByRole('button', { name: /try again/i })).toHaveFocus());
  });

  it('leaves the alert empty once the products come back, instead of taking it away', async () => {
    shouldRequestFail = true;
    const user = userEvent.setup();
    renderSearchArea();
    const alert = await waitForFailure();

    shouldRequestFail = false;
    await user.click(screen.getByRole('button', { name: /try again/i }));
    await screen.findByText('Loaded products');

    expect(screen.getByRole('alert')).toBe(alert);
    expect(alert).toBeEmptyDOMElement();
  });

  // role="alert" holds text, never a control: the way on sits under it.
  it('keeps the button outside the alert', async () => {
    shouldRequestFail = true;
    renderSearchArea();
    await waitForFailure();

    expect(within(screen.getByRole('alert')).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  // The reset key is the search: a new search under a failure resets the boundary, the way the
  // old `key` remount did, so the failed search does not hold the new one's results back.
  it('resets when the search changes under a failure', async () => {
    shouldRequestFail = true;
    const { rerender } = renderSearchArea(['first search']);
    await waitForFailure();

    shouldRequestFail = false;
    rerender(
      <>
        <input aria-label="Search" />
        <SearchResultsErrorBoundary resetKeys={['second search']}>
          <Suspense fallback={<p>Loading</p>}>
            <ProductsConsumer queryKey={['search-flaky']} />
          </Suspense>
        </SearchResultsErrorBoundary>
      </>,
    );

    expect(await screen.findByText('Loaded products')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });
});
