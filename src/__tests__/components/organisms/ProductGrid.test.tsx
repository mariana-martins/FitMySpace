import { ProductGrid } from '@/components/organisms/ProductGrid';
import { render, screen } from '@/__tests__/utils';
import { Room, type Product } from '@/types';

// Mock ProductCard to isolate ProductGrid testing. The real card is a <li> (a Card
// rendered as one), so the mock renders a <li> too, to keep the list structure true.
jest.mock('@/components/organisms/ProductCard', () => ({
  PRODUCT_IMAGE_RATIO: { initial: 'landscape', sm: 'square' },
  ProductCard: ({ product }: { product: Product }) => (
    <li data-testid={`product-card-${product.id}`}>{product.name}</li>
  ),
}));

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Product 1',
    description: 'Description 1',
    price: 19.99,
    currency: 'AUD',
    image: 'https://example.com/1.jpg',
    store: { id: '1', name: 'Store 1' },
    room: Room.KITCHEN,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Product 2',
    description: 'Description 2',
    price: 29.99,
    currency: 'AUD',
    image: 'https://example.com/2.jpg',
    store: { id: '2', name: 'Store 2' },
    room: Room.BATHROOM,
    createdAt: '2024-01-14T10:00:00Z',
    updatedAt: '2024-01-14T10:00:00Z',
  },
];

describe('ProductGrid', () => {
  it('renders products in a grid', () => {
    render(<ProductGrid products={mockProducts} />);
    expect(screen.getByTestId('product-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('product-card-2')).toBeInTheDocument();
  });

  it('has role="list" for accessibility', () => {
    render(<ProductGrid products={mockProducts} />);
    expect(screen.getByRole('list', { name: 'Product grid' })).toBeInTheDocument();
  });

  it('wraps each product in role="listitem"', () => {
    render(<ProductGrid products={mockProducts} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders EmptyState when products array is empty', () => {
    render(<ProductGrid products={[]} />);
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument();
  });

  it('renders EmptyState when products is undefined', () => {
    render(<ProductGrid />);
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument();
  });

  it('uses custom empty title', () => {
    render(<ProductGrid products={[]} emptyTitle="Custom empty title" />);
    expect(screen.getByText('Custom empty title')).toBeInTheDocument();
  });

  it('uses custom empty description', () => {
    render(<ProductGrid products={[]} emptyDescription="Custom description" />);
    expect(screen.getByText('Custom description')).toBeInTheDocument();
  });

  it("shows the empty state's way out under its text", () => {
    render(
      <ProductGrid
        products={[]}
        emptyAction={<button type="button">Clear search and filters</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Clear search and filters' })).toBeInTheDocument();
  });

  it('merges custom className', () => {
    render(<ProductGrid products={mockProducts} className="custom-class" />);
    expect(screen.getByRole('list')).toHaveClass('custom-class');
  });

  it('has responsive grid classes', () => {
    render(<ProductGrid products={mockProducts} />);
    const grid = screen.getByRole('list');
    expect(grid).toHaveClass('grid-cols-1');
    expect(grid).toHaveClass('sm:grid-cols-2');
    expect(grid).toHaveClass('lg:grid-cols-3');
    expect(grid).toHaveClass('xl:grid-cols-4');
  });

  it('announces the loading state with a status region', () => {
    render(<ProductGrid loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading products…');
  });

  // Inside a busy subtree a screen reader may hold the status back, so the announcing grid is not busy.
  it('keeps its own loading status out of a busy subtree', () => {
    render(<ProductGrid loading />);
    expect(screen.getByRole('status').closest('[aria-busy="true"]')).toBeNull();
  });

  it('renders placeholder cards hidden from assistive technology', () => {
    const { container } = render(<ProductGrid loading />);
    const grid = container.querySelector('ul');
    expect(grid).toHaveAttribute('aria-hidden', 'true');
    expect(grid?.children).toHaveLength(12);
  });

  it('leaves the announcement to a status line above it when announceLoading is false', () => {
    const { container } = render(<ProductGrid loading announceLoading={false} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.querySelector('ul')).toHaveAttribute('aria-hidden', 'true');
    // The search page's fallback is still a loading state: it is marked busy without announcing.
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it('renders as many placeholder cards as loadingCount asks for', () => {
    const { container } = render(<ProductGrid loading loadingCount={8} />);
    expect(container.querySelector('ul')?.children).toHaveLength(8);
  });
});
