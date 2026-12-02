/**
 * Accessibility (a11y) tests using jest-axe
 *
 * These tests verify that components meet WCAG accessibility standards.
 * Components are tested in isolation with representative props.
 */

import { axe, toHaveNoViolations } from 'jest-axe';
import { render } from '@/__tests__/utils';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Import components
import { Input } from '@/components/atoms/Input';

describe('Atoms Accessibility', () => {
  describe('Input', () => {
    it('should have no accessibility violations with aria-label', async () => {
      const { container } = render(<Input aria-label="Enter your name" placeholder="Name" />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have no violations with associated label', async () => {
      const { container } = render(
        <div>
          <label htmlFor="email-input">Email</label>
          <Input id="email-input" type="email" />
        </div>,
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have no violations in invalid state', async () => {
      const { container } = render(
        <div>
          <label htmlFor="invalid-input">Required Field</label>
          <Input id="invalid-input" aria-invalid="true" aria-describedby="error-msg" />
          <span id="error-msg">This field is required</span>
        </div>,
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});
