import { act, render, screen, waitFor, within } from '@/__tests__/utils';
import { parseSearchFilters } from '@/lib/parseSearchFilters';
import { FilterBar } from '@/components/organisms/FilterBar';
import { type ProductSearchResponse, Room } from '@/types';
import userEvent from '@testing-library/user-event';
import { growScreen } from '@/__tests__/screenSize';
import { productKeys } from '@/lib/query-keys';
import { mockStores } from '@/mocks/data';

// Mock useSearch hook
const mockSetFilters = jest.fn();
let mockCurrentRoom: Room | null = Room.KITCHEN;
let mockCurrentStore: string | null = '1';

/** The URL the mocked filters stand for, which the sheet reads to find the page's results. */
function mockSearchParams() {
  const params = new URLSearchParams();
  if (mockCurrentRoom) params.set('room', mockCurrentRoom);
  if (mockCurrentStore) params.set('store', mockCurrentStore);
  return params;
}

jest.mock('@/hooks/useSearch', () => ({
  useSearch: () => ({
    currentRoom: mockCurrentRoom,
    currentStore: mockCurrentStore,
    setFilters: mockSetFilters,
    searchParams: mockSearchParams(),
  }),
}));

// jsdom lacks the pointer-capture and scrolling APIs Radix Select calls.
beforeAll(() => {
  Element.prototype.hasPointerCapture = jest.fn().mockReturnValue(false);
  Element.prototype.setPointerCapture = jest.fn();
  Element.prototype.releasePointerCapture = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
});

describe('FilterBar', () => {
  beforeEach(() => {
    mockSetFilters.mockClear();
    mockCurrentRoom = Room.KITCHEN;
    mockCurrentStore = '1';
  });

  it('renders the room chips in a group named by its label', () => {
    render(<FilterBar stores={mockStores} />);

    const group = screen.getByRole('group', { name: 'Filter by room' });
    expect(within(group).getByRole('button', { name: 'Kitchen' })).toBeInTheDocument();
    expect(within(group).getByRole('button', { name: 'Pantry' })).toBeInTheDocument();
    expect(within(group).getByRole('button', { name: 'Bathroom' })).toBeInTheDocument();
  });

  it('draws a decorative icon on each room chip, hidden from screen readers', () => {
    render(<FilterBar stores={mockStores} />);

    const pantryIcon = screen
      .getByRole('button', { name: 'Pantry' })
      .querySelector('.lucide-wheat');
    expect(pantryIcon?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(
      screen.getByRole('button', { name: 'Laundry' }).querySelector('.lucide-washing-machine'),
    ).toBeInTheDocument();
  });

  it('marks the current room as pressed', () => {
    render(<FilterBar stores={mockStores} />);

    expect(screen.getByRole('button', { name: 'Kitchen' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Pantry' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('sends the room, with the store in use, when a chip is clicked', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('button', { name: 'Pantry' }));
    expect(mockSetFilters).toHaveBeenCalledWith({ room: Room.PANTRY, store: '1' });
  });

  it('clears the room when its chip is clicked again', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('button', { name: 'Kitchen' }));
    expect(mockSetFilters).toHaveBeenCalledWith({ room: null, store: '1' });
  });

  it('renders the store filter dropdown', () => {
    render(<FilterBar stores={mockStores} />);
    expect(screen.getByRole('combobox', { name: 'Filter by store' })).toBeInTheDocument();
  });

  it('displays selected store in dropdown', () => {
    render(<FilterBar stores={mockStores} />);
    // The Container Store is id '1' in mock data
    expect(screen.getByRole('combobox')).toHaveTextContent('The Container Store');
  });

  it('shows All Stores as the chosen option while no store is in the URL', async () => {
    const user = userEvent.setup();
    mockCurrentStore = null;
    render(<FilterBar stores={mockStores} />);

    const storeFilter = screen.getByRole('combobox', { name: 'Filter by store' });
    expect(storeFilter).toHaveTextContent('All Stores');
    // A chosen value, not the placeholder prompt.
    expect(storeFilter).not.toHaveAttribute('data-placeholder');

    await user.click(storeFilter);
    expect(screen.getByRole('option', { name: 'All Stores' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('sends the chosen store, with the room in use', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('combobox', { name: 'Filter by store' }));
    await user.click(screen.getByRole('option', { name: 'IKEA' }));

    expect(mockSetFilters).toHaveBeenCalledWith({
      room: Room.KITCHEN,
      store: mockStores.find((store) => store.name === 'IKEA')?.id,
    });
  });

  it('clears the store when All Stores is chosen', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('combobox', { name: 'Filter by store' }));
    await user.click(screen.getByRole('option', { name: 'All Stores' }));

    expect(mockSetFilters).toHaveBeenCalledWith({ room: Room.KITCHEN, store: null });
  });

  it('names the phone trigger after the filters in use', () => {
    render(<FilterBar stores={mockStores} />);

    expect(screen.getByRole('button', { name: 'Filters (2)' })).toBeInTheDocument();
  });

  it('names the phone trigger "Filters" while no filter is in use', () => {
    mockCurrentRoom = null;
    mockCurrentStore = null;
    render(<FilterBar stores={mockStores} />);

    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
  });

  it('opens the phone sheet with the same controls', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('button', { name: 'Filters (2)' }));

    const sheet = await screen.findByRole('dialog', { name: 'Filters' });
    expect(within(sheet).getByRole('group', { name: 'Filter by room' })).toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Kitchen' })).toBeInTheDocument();
    expect(within(sheet).getByRole('combobox', { name: 'Filter by store' })).toBeInTheDocument();
  });

  it('counts in the sheet the products the filters leave, from the results the page loads', async () => {
    const user = userEvent.setup();
    const { queryClient } = render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('button', { name: 'Filters (2)' }));
    const status = within(await screen.findByRole('dialog', { name: 'Filters' })).getByRole(
      'status',
    );
    expect(status).toHaveTextContent('Loading products…');

    const results: ProductSearchResponse = { products: [], total: 4, page: 1, limit: 12 };
    const filters = parseSearchFilters({ room: 'kitchen', store: '1' });
    await act(async () => {
      queryClient.setQueryData(productKeys.list(filters), results);
    });

    // The cache tells its observers on the next tick.
    await waitFor(() => expect(status).toHaveTextContent('4 products'));
  });

  it('says "No products" in the sheet when the filters leave none', async () => {
    const user = userEvent.setup();
    const { queryClient } = render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('button', { name: 'Filters (2)' }));
    const sheet = await screen.findByRole('dialog', { name: 'Filters' });

    const results: ProductSearchResponse = { products: [], total: 0, page: 1, limit: 12 };
    const filters = parseSearchFilters({ room: 'kitchen', store: '1' });
    await act(async () => {
      queryClient.setQueryData(productKeys.list(filters), results);
    });

    await waitFor(() => expect(within(sheet).getByRole('status')).toHaveTextContent('No products'));
  });

  // A tablet turned on its side: the row of filters shows, so the sheet would be a second copy.
  it('closes the sheet when the screen grows into the wide layout', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('button', { name: 'Filters (2)' }));
    expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeInTheDocument();

    act(growScreen);

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument(),
    );
  });

  it('closes the sheet with "Show products" and gives the focus back to the trigger', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    const trigger = screen.getByRole('button', { name: 'Filters (2)' });
    await user.click(trigger);
    const sheet = await screen.findByRole('dialog', { name: 'Filters' });

    await user.click(within(sheet).getByRole('button', { name: 'Show products' }));

    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
