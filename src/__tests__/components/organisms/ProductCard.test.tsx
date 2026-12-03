import { ProductCard } from '@/components/organisms/ProductCard';
import { render, screen } from '@/__tests__/utils';
import { Room, type Product } from '@/types';

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: function MockImage({ alt, ...props }: { alt: string; [key: string]: unknown }) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} {...props} />;
  },
}));

const mockProduct: Product = {
  id: '1',
  name: 'Test Organizer',
  description: 'A great organizing solution for your home',
  price: 29.99,
  currency: 'AUD',
  image: 'https://example.com/image.jpg',
  store: { id: '1', name: 'Test Store', url: 'https://teststore.com' },
  room: Room.KITCHEN,
  dimensions: { length: 30, width: 20, height: 15, unit: 'cm' },
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: '2024-01-15T10:00:00Z',
};

describe('ProductCard', () => {
  it('renders the product name as the card link', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByRole('link', { name: 'Test Organizer' })).toBeInTheDocument();
  });

  it('renders the product description', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('A great organizing solution for your home')).toBeInTheDocument();
  });

  it('renders the formatted price', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('$29.99')).toBeInTheDocument();
  });

  it('renders the store name', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Test Store')).toBeInTheDocument();
  });

  it('renders the room label', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Kitchen')).toBeInTheDocument();
  });

  it('renders the product image as decorative, since the name is the link text', () => {
    const { container } = render(<ProductCard product={mockProduct} />);
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('alt', '');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is a list item, so the grid reads as a list', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByRole('listitem')).toBeInTheDocument();
  });

  it('links to the product detail page, named after the product', () => {
    render(<ProductCard product={mockProduct} />);
    const link = screen.getByRole('link', { name: 'Test Organizer' });
    expect(link).toHaveAttribute('href', '/products/1');
  });

  it('stretches the link over the whole card', () => {
    render(<ProductCard product={mockProduct} />);
    const link = screen.getByRole('link', { name: 'Test Organizer' });
    expect(link).toHaveAttribute('data-link-stretched', 'true');
  });

  it('keeps the price and labels out of the link name, so a screen reader reads them', () => {
    render(<ProductCard product={mockProduct} />);
    const link = screen.getByRole('link', { name: 'Test Organizer' });
    expect(link).toHaveAccessibleName('Test Organizer');
    expect(link).not.toHaveTextContent('$29.99');
  });

  it('renders the dimensions when available', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText(/30.*20.*15.*cm/i)).toBeInTheDocument();
  });

  it('does not render the dimensions when not available', () => {
    const productWithoutDimensions = { ...mockProduct, dimensions: undefined };
    render(<ProductCard product={productWithoutDimensions} />);
    expect(screen.queryByText(/cm/)).not.toBeInTheDocument();
  });
});
