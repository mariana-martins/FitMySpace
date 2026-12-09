import { Button, EmptyState, Link } from '@/components/design-system';
import NextLink from 'next/link';

/**
 * The Page Errors pattern's Not Found, inside the frame: an old link or a product that has gone.
 * The way on is a search, because people came for a kind of product, not that exact page.
 */
export default function NotFound() {
  return (
    <EmptyState
      title="We could not find that page"
      headingLevel={1}
      icon="search-x"
      description="The link may be old, or the product is no longer sold. Search for something like it."
    >
      <Button asChild variant="primary" appearance="fill" size="md" icon="search">
        <NextLink href="/">Search for storage</NextLink>
      </Button>
      <Link asChild appearance="standalone" size="md">
        <NextLink href="/">Go to the home page</NextLink>
      </Link>
    </EmptyState>
  );
}
