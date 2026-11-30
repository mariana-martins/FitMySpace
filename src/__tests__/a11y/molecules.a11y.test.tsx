/**
 * Accessibility (a11y) tests for molecule components
 */

import { axe, toHaveNoViolations } from 'jest-axe';
import { render } from '@/__tests__/utils';

expect.extend(toHaveNoViolations);

import { SkeletonCard } from '@/components/molecules/SkeletonCard';
import { SearchInput } from '@/components/molecules/SearchInput';

describe('Molecules Accessibility', () => {
  describe('SearchInput', () => {
    it('should have no accessibility violations', async () => {
      const { container } = render(
        <SearchInput
          label="Search products"
          placeholder="Enter search term..."
          onSearch={jest.fn()}
        />,
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have no violations with value', async () => {
      const { container } = render(
        <SearchInput label="Search" value="organizer" onSearch={jest.fn()} />,
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('SkeletonCard', () => {
    it('should have no accessibility violations', async () => {
      const { container } = render(<SkeletonCard />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});
