import { FilterBar } from '@/components/organisms/FilterBar';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/__tests__/utils';
import { mockStores } from '@/mocks/data';
import { Room } from '@/types';

// Mock useSearch hook
const mockHandleRoomFilter = jest.fn();
const mockHandleStoreFilter = jest.fn();
let mockCurrentStore: string | null = '1';

jest.mock('@/hooks/useSearch', () => ({
  useSearch: () => ({
    currentRoom: Room.KITCHEN,
    currentStore: mockCurrentStore,
    handleRoomFilter: mockHandleRoomFilter,
    handleStoreFilter: mockHandleStoreFilter,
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
    mockHandleRoomFilter.mockClear();
    mockHandleStoreFilter.mockClear();
    mockCurrentStore = '1';
  });

  it('renders filter group with aria-label', () => {
    render(<FilterBar stores={mockStores} />);
    expect(screen.getByRole('group', { name: 'Filter results' })).toBeInTheDocument();
  });

  it('renders room filter buttons', () => {
    render(<FilterBar stores={mockStores} />);
    expect(screen.getByRole('button', { name: 'Kitchen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pantry' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bathroom' })).toBeInTheDocument();
  });

  it('marks current room as pressed', () => {
    render(<FilterBar stores={mockStores} />);
    const kitchenButton = screen.getByRole('button', { name: 'Kitchen' });
    expect(kitchenButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders store filter dropdown', () => {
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

  it('sends the chosen store to the URL handler', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('combobox', { name: 'Filter by store' }));
    await user.click(screen.getByRole('option', { name: 'IKEA' }));

    expect(mockHandleStoreFilter).toHaveBeenCalledWith(
      mockStores.find((store) => store.name === 'IKEA')?.id,
    );
  });

  it('sends "all" when All Stores is chosen, which clears the store from the URL', async () => {
    const user = userEvent.setup();
    render(<FilterBar stores={mockStores} />);

    await user.click(screen.getByRole('combobox', { name: 'Filter by store' }));
    await user.click(screen.getByRole('option', { name: 'All Stores' }));

    expect(mockHandleStoreFilter).toHaveBeenCalledWith('all');
  });
});
