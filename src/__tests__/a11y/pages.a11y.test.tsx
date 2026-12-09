/**
 * Accessibility (a11y) tests for app pages
 */

import { axe, toHaveNoViolations } from 'jest-axe';
import { render } from '@/__tests__/utils';

expect.extend(toHaveNoViolations);

import AboutPage from '@/app/about/page';
import NotFound from '@/app/not-found';
import ErrorPage from '@/app/error';

describe('App Pages Accessibility', () => {
  describe('About Page', () => {
    it('should have no accessibility violations', async () => {
      const { container } = render(<AboutPage />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('NotFound Page', () => {
    it('should have no accessibility violations', async () => {
      const { container } = render(<NotFound />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Error Page', () => {
    const mockError = Object.assign(new globalThis.Error('Something went wrong'), {
      digest: undefined,
    });
    const mockRetry = jest.fn();

    beforeEach(() => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should have no accessibility violations', async () => {
      const { container } = render(<ErrorPage error={mockError} retry={mockRetry} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});
