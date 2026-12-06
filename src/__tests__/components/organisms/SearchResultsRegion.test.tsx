import {
  cancelStatusFocus,
  requestStatusFocus,
  useResultsStatus,
} from '@/components/organisms/SearchResults/SearchResultsRegion';
import {
  SearchResultsErrorBoundary,
  SearchResultsRegion,
} from '@/components/organisms/SearchResults';
import { render, screen } from '@/__tests__/utils';

function Summary({ text }: { text: string }) {
  useResultsStatus(text);
  return null;
}

function FailingResults(): never {
  throw new Error('The search failed');
}

describe('SearchResultsRegion', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('says the products are loading, and marks the results busy, until something reports', () => {
    render(
      <SearchResultsRegion>
        <p>Placeholder cards</p>
      </SearchResultsRegion>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading products…');
    expect(screen.getByText('Placeholder cards').parentElement).toHaveAttribute(
      'aria-busy',
      'true',
    );
  });

  // A request a failure took back must not wait for the next summary: a later search would pull
  // the focus out of the search field.
  it('leaves the focus alone on the next summary once a request is taken back', () => {
    const { rerender } = render(
      <SearchResultsRegion>
        <input aria-label="Search" />
        <Summary text="Showing 1–12 of 20 products" />
      </SearchResultsRegion>,
    );

    requestStatusFocus();
    expect(cancelStatusFocus()).toBe(true);
    expect(cancelStatusFocus()).toBe(false);

    screen.getByRole('textbox', { name: 'Search' }).focus();
    rerender(
      <SearchResultsRegion>
        <input aria-label="Search" />
        <Summary text="Showing 1–3 of 3 products" />
      </SearchResultsRegion>,
    );

    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus();
  });

  // A live region inserted already filled is often not read, so the alert waits here empty.
  it('keeps the alert on the page with nothing to say, ready for a failure', () => {
    render(<SearchResultsRegion>{null}</SearchResultsRegion>);

    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('keeps the status line out of the busy subtree, so it is read while loading', () => {
    render(<SearchResultsRegion>{null}</SearchResultsRegion>);

    expect(screen.getByRole('status').closest('[aria-busy="true"]')).toBeNull();
  });

  it('shows what the results report, and is no longer busy', () => {
    render(
      <SearchResultsRegion>
        <Summary text="Showing 1–12 of 20 products" />
      </SearchResultsRegion>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Showing 1–12 of 20 products');
    expect(
      screen.getByRole('region', { name: 'Search results' }).querySelector('[aria-busy]'),
    ).toHaveAttribute('aria-busy', 'false');
  });

  // The keyed boundary remounts the results with each search: the status line must not go with them.
  it('keeps the same status line when the results remount', () => {
    const { rerender } = render(
      <SearchResultsRegion>
        <Summary key="first search" text="Showing 1–12 of 20 products" />
      </SearchResultsRegion>,
    );
    const statusLine = screen.getByRole('status');

    rerender(
      <SearchResultsRegion>
        <Summary key="second search" text="Showing 1–3 of 3 products" />
      </SearchResultsRegion>,
    );

    expect(screen.getByRole('status')).toBe(statusLine);
    expect(statusLine).toHaveTextContent('Showing 1–3 of 3 products');
  });

  it('goes back to loading when the results unmount', () => {
    const { rerender } = render(
      <SearchResultsRegion>
        <Summary text="Showing 1–12 of 20 products" />
      </SearchResultsRegion>,
    );

    rerender(<SearchResultsRegion>{null}</SearchResultsRegion>);

    expect(screen.getByRole('status')).toHaveTextContent('Loading products…');
  });

  it('empties the status line when the search fails, leaving the news to the alert', () => {
    // React logs the error the boundary catches.
    jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <SearchResultsRegion>
        <SearchResultsErrorBoundary>
          <FailingResults />
        </SearchResultsErrorBoundary>
      </SearchResultsRegion>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent("We couldn't load the products");
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
