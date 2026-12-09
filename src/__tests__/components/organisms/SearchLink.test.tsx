import { SearchPendingProvider, useSearchPending } from '@/hooks/useSearchPending';
import { SearchLink } from '@/components/organisms/SearchLink';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/__tests__/utils';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, prefetch: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

/*
 * Under Jest `next/link` is the Pages Router link, which never calls `onNavigate` without a router.
 * This stand-in calls it for a click the way the App Router link does for a plain click; jsdom has
 * no navigation of its own. The real link is walked by the filter journey.
 */
jest.mock('next/link', () => ({
  __esModule: true,
  default: function LinkStandIn({
    href,
    children,
    onNavigate,
  }: {
    href: string;
    children: React.ReactNode;
    onNavigate?: (event: { preventDefault: () => void }) => void;
  }) {
    function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
      event.preventDefault();
      onNavigate?.({ preventDefault: () => {} });
    }
    return (
      <a href={href} onClick={handleClick}>
        {children}
      </a>
    );
  },
}));

// Reads the shared state the way the results do, so a test can see whether a search is pending.
function PendingProbe() {
  const { isPending } = useSearchPending();
  return <p>{isPending ? 'pending' : 'idle'}</p>;
}

describe('SearchLink', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  /* === RENDERING === */
  describe('SearchLink — rendering', () => {
    it('renders a link to the search page', () => {
      render(<SearchLink href="/?room=kitchen">Kitchen</SearchLink>);
      expect(screen.getByRole('link', { name: 'Kitchen' })).toHaveAttribute(
        'href',
        '/?room=kitchen',
      );
    });
  });

  /* === NAVIGATION === */
  describe('SearchLink — navigation', () => {
    it('navigates through the router, scrolling to the top as a link does', async () => {
      const user = userEvent.setup();
      render(
        <SearchPendingProvider>
          <SearchLink href="/?room=kitchen">Kitchen</SearchLink>
          <PendingProbe />
        </SearchPendingProvider>,
      );

      await user.click(screen.getByRole('link', { name: 'Kitchen' }));

      expect(mockPush).toHaveBeenCalledWith('/?room=kitchen', { scroll: true });
      // The mocked router resolves at once, so the transition is over by the time the click is.
      expect(screen.getByText('idle')).toBeInTheDocument();
    });

    it('keeps replace and scroll when they are set', async () => {
      const user = userEvent.setup();
      render(
        <SearchLink href="/" replace scroll={false}>
          All products
        </SearchLink>,
      );

      await user.click(screen.getByRole('link', { name: 'All products' }));

      expect(mockReplace).toHaveBeenCalledWith('/', { scroll: false });
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
