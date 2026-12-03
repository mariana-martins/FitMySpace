import { SearchBar } from '@/components/organisms/SearchBar';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/__tests__/utils';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

const mockHandleSearch = jest.fn();
let mockCurrentQuery = 'test query';

jest.mock('@/hooks/useSearch', () => ({
  useSearch: () => ({
    currentQuery: mockCurrentQuery,
    handleSearch: mockHandleSearch,
  }),
}));

function searchbox() {
  return screen.getByRole('searchbox', { name: 'Search products' });
}

describe('SearchBar', () => {
  beforeEach(() => {
    mockHandleSearch.mockClear();
    mockCurrentQuery = 'test query';
  });

  /* === RENDERING === */

  it('is a search landmark named by its visible label', () => {
    render(<SearchBar />);

    expect(screen.getByRole('search', { name: 'Search products' })).toBeInTheDocument();
    expect(screen.getByText('Search products')).toBeVisible();
  });

  it('shows the query from the URL', () => {
    render(<SearchBar />);
    expect(searchbox()).toHaveValue('test query');
  });

  it('has the placeholder and the URL parameter as the field name', () => {
    render(<SearchBar />);

    expect(searchbox()).toHaveAttribute('placeholder', 'Search for home organization products...');
    expect(searchbox()).toHaveAttribute('name', 'query');
  });

  it('passes className and other props to its container', () => {
    render(<SearchBar className="custom-class" data-testid="search-bar" />);
    expect(screen.getByTestId('search-bar')).toHaveClass('custom-class');
  });

  /* === SEARCHING === */

  it('searches for the trimmed text when the Search button is pressed', async () => {
    const user = userEvent.setup();
    render(<SearchBar />);

    await user.clear(searchbox());
    await user.type(searchbox(), '  basket  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(mockHandleSearch).toHaveBeenLastCalledWith('basket');
  });

  it('searches on Enter', async () => {
    const user = userEvent.setup();
    mockCurrentQuery = '';
    render(<SearchBar />);

    await user.type(searchbox(), 'shelf{Enter}');

    expect(mockHandleSearch).toHaveBeenCalledTimes(1);
    expect(mockHandleSearch).toHaveBeenCalledWith('shelf');
  });

  /* === CLEARING === */

  it('Clear empties the field, shows every product once and keeps the focus in the field', async () => {
    const user = userEvent.setup();
    render(<SearchBar />);

    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(searchbox()).toHaveValue('');
    expect(searchbox()).toHaveFocus();
    expect(mockHandleSearch).toHaveBeenCalledTimes(1);
    expect(mockHandleSearch).toHaveBeenCalledWith('');
  });

  it('emptying the field by hand shows every product again', async () => {
    const user = userEvent.setup();
    render(<SearchBar />);

    await user.clear(searchbox());

    expect(mockHandleSearch).toHaveBeenCalledTimes(1);
    expect(mockHandleSearch).toHaveBeenCalledWith('');
  });

  it('does not search when the field empties with no query in the URL', async () => {
    const user = userEvent.setup();
    mockCurrentQuery = '';
    render(<SearchBar />);

    await user.type(searchbox(), 'a');
    await user.clear(searchbox());

    expect(mockHandleSearch).not.toHaveBeenCalled();
  });

  /* === URL CHANGES === */

  it('follows the URL when it changes without the field, such as Back', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SearchBar />);
    await user.type(searchbox(), ' draft');

    mockCurrentQuery = 'pantry';
    rerender(<SearchBar />);

    expect(searchbox()).toHaveValue('pantry');
  });

  it('keeps what is being typed while the URL stays the same', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SearchBar />);
    await user.type(searchbox(), ' draft');

    rerender(<SearchBar />);

    expect(searchbox()).toHaveValue('test query draft');
  });

  /* === ACCESSIBILITY === */

  it('has no axe violations, with and without a query', async () => {
    const { container, rerender } = render(<SearchBar />);
    expect(await axe(container)).toHaveNoViolations();

    mockCurrentQuery = '';
    rerender(<SearchBar />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
