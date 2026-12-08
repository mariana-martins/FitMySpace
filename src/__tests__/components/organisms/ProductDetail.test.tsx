import { ProductDetail } from '@/components/organisms/ProductDetail';
import { render, screen, within } from '@/__tests__/utils';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Product, Room } from '@/types';

expect.extend(toHaveNoViolations);

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A great test product',
  price: 99.99,
  currency: 'AUD',
  room: Room.LIVING_ROOM,
  store: {
    id: 'store-1',
    name: 'Test Store',
    logo: '/test-logo.png',
    url: 'https://test-store.com/product',
  },
  image: '/test-image.jpg',
  dimensions: {
    length: 5,
    width: 10,
    height: 20,
    unit: 'cm',
  },
  createdAt: '2023-01-01',
  updatedAt: '2023-01-01',
};

describe('ProductDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders product information correctly', () => {
    render(<ProductDetail product={mockProduct} />);

    expect(screen.getByRole('heading', { level: 1, name: mockProduct.name })).toBeInTheDocument();
    expect(screen.getByText(mockProduct.description)).toBeInTheDocument();
    expect(screen.getByText(/99.99/)).toBeInTheDocument();
    expect(screen.getByText('Test Store')).toBeInTheDocument();
  });

  it('renders "Buy at Store" button when store URL is present', () => {
    render(<ProductDetail product={mockProduct} />);

    const buyButton = screen.getByRole('link', { name: /Buy at Test Store/i });
    expect(buyButton).toBeInTheDocument();
    expect(buyButton).toHaveAttribute('href', mockProduct.store.url);
    expect(buyButton).toHaveAttribute('target', '_blank');
  });

  it('renders "Continue Shopping" button', () => {
    render(<ProductDetail product={mockProduct} />);

    const continueButton = screen.getByRole('link', { name: /Continue Shopping/i });
    expect(continueButton).toBeInTheDocument();
    expect(continueButton).toHaveAttribute('href', '/');
  });

  it('shows the room and the store as badges', () => {
    render(<ProductDetail product={mockProduct} />);

    expect(screen.getByText('Living Room')).toBeInTheDocument();
    expect(screen.getByText('Test Store')).toBeInTheDocument();
  });

  it('shows the picture as decoration, since the heading names the product', () => {
    const { container } = render(<ProductDetail product={mockProduct} />);

    expect(screen.queryByRole('img', { name: mockProduct.name })).not.toBeInTheDocument();
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('shows the description in the Details tab, which is open by default', () => {
    render(<ProductDetail product={mockProduct} />);

    expect(screen.getByRole('tablist', { name: 'Product information' })).toBeInTheDocument();
    expect(screen.getByRole('tabpanel', { name: 'Details' })).toHaveTextContent(
      mockProduct.description,
    );
  });

  it('lists the dimensions in the Measurements tab', async () => {
    const user = userEvent.setup();
    render(<ProductDetail product={mockProduct} />);

    await user.click(screen.getByRole('tab', { name: 'Measurements' }));

    const panel = screen.getByRole('tabpanel', { name: 'Measurements' });
    const terms = within(panel).getAllByRole('term');
    const values = within(panel).getAllByRole('definition');
    expect(terms.map((term) => term.textContent)).toEqual(['Length', 'Width', 'Height']);
    expect(values.map((value) => value.textContent)).toEqual(['5cm', '10cm', '20cm']);
  });

  it('lists only the dimensions the product has', async () => {
    const user = userEvent.setup();
    render(<ProductDetail product={{ ...mockProduct, dimensions: { height: 30, unit: 'in' } }} />);

    await user.click(screen.getByRole('tab', { name: 'Measurements' }));

    const panel = screen.getByRole('tabpanel', { name: 'Measurements' });
    expect(
      within(panel)
        .getAllByRole('term')
        .map((term) => term.textContent),
    ).toEqual(['Height']);
    expect(within(panel).getByRole('definition')).toHaveTextContent('30in');
  });

  it('shows the description without tabs when the product has no dimensions', () => {
    render(<ProductDetail product={{ ...mockProduct, dimensions: undefined }} />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByText(mockProduct.description)).toBeInTheDocument();
  });

  it('puts the actions above the tabs, so a taller panel never moves them', () => {
    render(<ProductDetail product={mockProduct} />);

    const buyLink = screen.getByRole('link', { name: /Buy at Test Store/i });
    const tabList = screen.getByRole('tablist', { name: 'Product information' });
    expect(buyLink.compareDocumentPosition(tabList)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('has no axe violations, with and without dimensions', async () => {
    const { container, rerender } = render(<ProductDetail product={mockProduct} />);
    expect(await axe(container)).toHaveNoViolations();

    rerender(<ProductDetail product={{ ...mockProduct, dimensions: undefined }} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows Home and the product as the current page in the breadcrumb', () => {
    render(<ProductDetail product={mockProduct} />);

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const [homeLink, currentLink] = within(breadcrumb).getAllByRole('link');

    expect(within(breadcrumb).getAllByRole('listitem')).toHaveLength(2);
    expect(homeLink).toHaveAccessibleName('Home');
    expect(homeLink).toHaveAttribute('href', '/');
    expect(homeLink).not.toHaveAttribute('aria-current');
    expect(currentLink).toHaveAccessibleName(mockProduct.name);
    expect(currentLink).toHaveAttribute('href', `/products/${mockProduct.id}`);
    expect(currentLink).toHaveAttribute('aria-current', 'page');
  });
});
