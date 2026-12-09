import { useSuspenseQuery } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/__tests__/utils';
import ErrorPage from '@/app/error';
import { Suspense } from 'react';

describe('Error Page', () => {
  const mockRetry = jest.fn();

  // Create error object that matches expected shape
  const createMockError = (message: string) => {
    const error = Object.assign(new globalThis.Error(message), { digest: undefined });
    return error as Error & { digest?: string };
  };

  beforeEach(() => {
    mockRetry.mockClear();
    // Suppress console.error for cleaner test output
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('says what happened in the one heading', () => {
    render(<ErrorPage error={createMockError('Test error')} retry={mockRetry} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Something went wrong on our side' }),
    ).toBeInTheDocument();
  });

  it('does not show the error message, which may hold internal details', () => {
    render(<ErrorPage error={createMockError('Custom error message')} retry={mockRetry} />);
    expect(screen.queryByText('Custom error message')).not.toBeInTheDocument();
  });

  it("shows a server error's digest as the reference for support", () => {
    const error = Object.assign(createMockError('Test error'), { digest: '7F3K-21' });
    render(<ErrorPage error={error} retry={mockRetry} />);
    expect(screen.getByText('Reference for support: 7F3K-21')).toBeInTheDocument();
  });

  it('shows no reference when the error has no digest', () => {
    render(<ErrorPage error={createMockError('Test error')} retry={mockRetry} />);
    expect(screen.queryByText(/reference for support/i)).not.toBeInTheDocument();
  });

  it('offers to try again, or to go to the home page', () => {
    render(<ErrorPage error={createMockError('Test error')} retry={mockRetry} />);
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  });

  it('calls retry when try again is clicked', async () => {
    const user = userEvent.setup();
    render(<ErrorPage error={createMockError('Test error')} retry={mockRetry} />);

    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('logs error to console on mount', () => {
    const mockError = createMockError('Test error');
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorPage error={mockError} retry={mockRetry} />);

    expect(consoleSpy).toHaveBeenCalledWith(mockError);
  });

  describe('recovering from a failed suspense query', () => {
    let shouldRequestFail: boolean;
    const fetchProducts = jest.fn(async () => {
      if (shouldRequestFail) throw new globalThis.Error('Request failed');
      return 'Loaded products';
    });

    function ProductsConsumer() {
      const { data } = useSuspenseQuery({ queryKey: ['flaky-products'], queryFn: fetchProducts });
      return <p>{data}</p>;
    }

    // Stands in for the error boundary Next.js wraps around each route segment
    function SimulatedSegment() {
      return (
        <ErrorBoundary
          fallbackRender={({ error, resetErrorBoundary }) => (
            <ErrorPage error={error as Error} retry={resetErrorBoundary} />
          )}
        >
          <Suspense fallback={<p>Loading</p>}>
            <ProductsConsumer />
          </Suspense>
        </ErrorBoundary>
      );
    }

    beforeEach(() => {
      fetchProducts.mockClear();
    });

    it('fetches again instead of rethrowing the cached error', async () => {
      shouldRequestFail = true;
      const user = userEvent.setup();
      render(<SimulatedSegment />);

      expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();

      shouldRequestFail = false;
      await user.click(screen.getByRole('button', { name: /try again/i }));

      expect(await screen.findByText('Loaded products')).toBeInTheDocument();
      expect(fetchProducts).toHaveBeenCalledTimes(2);
    });
  });
});
