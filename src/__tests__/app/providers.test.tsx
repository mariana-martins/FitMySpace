import { useSuspenseQuery } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Providers } from '@/app/providers';
import { Suspense } from 'react';

expect.extend(toHaveNoViolations);

describe('Providers', () => {
  it('renders children correctly', () => {
    render(
      <Providers>
        <div data-testid="child">Child Content</div>
      </Providers>,
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
    expect(screen.getByText('Child Content')).toBeInTheDocument();
  });

  it('wraps children without errors', () => {
    const { container } = render(
      <Providers>
        <span>Test</span>
      </Providers>,
    );
    expect(container).toContainHTML('Test');
  });
});

describe('ErrorFallback (via Providers)', () => {
  // Stands in for a failing Navbar or Footer: the providers' boundary sits above the whole frame.
  const ThrowError = (): never => {
    throw new Error('Test error');
  };

  function renderFailure() {
    return render(
      <Providers>
        <ThrowError />
      </Providers>,
    );
  }

  beforeEach(() => {
    // Quiet React's log of the error the boundary catches
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows the frame-failed page, its message in an alert with the one heading', () => {
    renderFailure();

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Something went wrong' }),
    );
  });

  it('does not show the error message, which may hold internal details', () => {
    renderFailure();

    expect(screen.queryByText('Test error')).not.toBeInTheDocument();
  });

  it('offers to try again, or to start over from the home page', () => {
    renderFailure();

    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderFailure();

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('ErrorFallback recovery (via Providers)', () => {
  let shouldRequestFail: boolean;
  const fetchProducts = jest.fn(async () => {
    if (shouldRequestFail) throw new Error('Request failed');
    return 'Loaded products';
  });

  function ProductsConsumer() {
    // retry: false keeps the test fast; the app default retries once before failing
    const { data } = useSuspenseQuery({
      queryKey: ['providers-flaky-products'],
      queryFn: fetchProducts,
      retry: false,
    });
    return <p>{data}</p>;
  }

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches failed queries again when try again is clicked', async () => {
    shouldRequestFail = true;
    const user = userEvent.setup();
    render(
      <Providers>
        <Suspense fallback={<p>Loading</p>}>
          <ProductsConsumer />
        </Suspense>
      </Providers>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();

    shouldRequestFail = false;
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findByText('Loaded products')).toBeInTheDocument();
  });
});
