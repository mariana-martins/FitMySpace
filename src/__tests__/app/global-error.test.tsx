import userEvent from '@testing-library/user-event';
import { render, screen } from '@/__tests__/utils';
import { axe, toHaveNoViolations } from 'jest-axe';
import GlobalError from '@/app/global-error';

expect.extend(toHaveNoViolations);

const mockRetry = jest.fn();

function renderGlobalError() {
  return render(<GlobalError error={new Error('The layout failed')} retry={mockRetry} />);
}

describe('GlobalError — when the root layout fails', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Quiet the page's own log of the error, and React's note that <html> sits inside the test's
    // container <div>, as the error page's suite does
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('says what happened in an alert with the one heading', () => {
    renderGlobalError();

    const alert = screen.getByRole('alert');
    expect(alert).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Something went wrong' }),
    );
  });

  it('does not show the error message, which may hold internal details', () => {
    renderGlobalError();

    expect(screen.queryByText('The layout failed')).not.toBeInTheDocument();
  });

  it('tries again with the retry Next.js passes', async () => {
    const user = userEvent.setup();
    renderGlobalError();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('offers a fresh start from the home page', () => {
    renderGlobalError();

    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  });

  it('has no axe violations', async () => {
    const { container } = renderGlobalError();

    expect(await axe(container)).toHaveNoViolations();
  });
});
