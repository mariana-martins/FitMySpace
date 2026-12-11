import { Caption, Text } from '../../ui/Typography';
import { EmptyState } from '../../ui/EmptyState';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { expect } from 'storybook/test';
import { Link } from '../../ui/Link';
import { useState } from 'react';

/* ---------------------------------------------------------------
 * Page errors (pattern)
 *
 * Its description is in PageErrors.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Pages/Page Errors',
});

/* ---------------------------------------------------------------
 * Not found
 * --------------------------------------------------------------- */

/**
 * An old link or a product that has gone. The way on is a search, because people came for a kind
 * of product, not that exact page.
 */
export const NotFound = meta.story({
  name: 'Not Found (A11y)',
  render: () => (
    <EmptyState
      title="We could not find that page"
      headingLevel={1}
      icon="search-x"
      description="The link may be old, or the product is no longer sold. Search for something like it."
    >
      <Button asChild variant="primary" appearance="fill" size="md" icon="search">
        <a href="#search">Search for storage</a>
      </Button>
      <Link href="#home" appearance="standalone" size="md">
        Go to the home page
      </Link>
    </EmptyState>
  ),
  parameters: {
    docs: {
      source: {
        code: `// src/app/not-found.tsx — served with a 404 status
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
</EmptyState>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'We could not find that page',
    );
    await expect(canvas.getByRole('link', { name: 'Search for storage' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Something went wrong
 * --------------------------------------------------------------- */

const ERROR_REFERENCE = '7F3K-21';

function SomethingWentWrong() {
  const [attempts, setAttempts] = useState(0);

  return (
    <EmptyState
      title="Something went wrong on our side"
      headingLevel={1}
      icon="circle-alert"
      description="Your saved spaces and products are safe. Try again, or come back in a few minutes."
    >
      <Button
        variant="primary"
        appearance="fill"
        size="md"
        onClick={() => setAttempts(attempts + 1)}
      >
        Try again
      </Button>
      <Link href="#home" appearance="standalone" size="md">
        Go to the home page
      </Link>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--ds-semantic-spacing-gap-xs)',
          flexBasis: '100%',
        }}
      >
        <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
          {attempts > 0 ? 'Still not working. Wait a few minutes before you try again.' : ''}
        </Text>
        <Caption>Reference for support: {ERROR_REFERENCE}</Caption>
      </div>
    </EmptyState>
  );
}

/**
 * The page broke. It reassures first (nothing is lost), then offers "Try again", which here fails
 * again on purpose to show the status line that answers it. The reference is for support, out of
 * the way.
 */
export const SomethingWentWrongPage = meta.story({
  name: 'Something Went Wrong (A11y)',
  render: SomethingWentWrong,
  parameters: {
    docs: {
      source: {
        code: `// src/app/error.tsx
<EmptyState
  title="Something went wrong on our side"
  headingLevel={1}
  icon="circle-alert"
  description="Your saved spaces and products are safe. Try again, or come back in a few minutes."
>
  <Button variant="primary" appearance="fill" size="md" onClick={handleTryAgain}>
    Try again
  </Button>
  <Link asChild appearance="standalone" size="md">
    <NextLink href="/">Go to the home page</NextLink>
  </Link>
  <Caption>Reference for support: {error.digest}</Caption>
</EmptyState>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Something went wrong on our side',
    );
    await expect(canvas.getByText(`Reference for support: ${ERROR_REFERENCE}`)).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Something Went Wrong (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const SomethingWentWrongInteraction = SomethingWentWrongPage.extend({
  name: 'Something Went Wrong (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const tryAgain = canvas.getByRole('button', { name: 'Try again' });
    await userEvent.click(tryAgain);
    await expect(canvas.getByRole('status')).toHaveTextContent('Still not working');
    await expect(tryAgain).toHaveFocus();
  },
});
