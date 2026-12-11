import { SAMPLE_PRODUCTS, SampleProductGrid } from '../../docs';
import { Heading, Text } from '../../ui/Typography';
import { useEffect, useRef, useState } from 'react';
import { EmptyState } from '../../ui/EmptyState';
import { expect, waitFor } from 'storybook/test';
import { Skeleton } from '../../ui/Skeleton';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { Alert } from '../../ui/Alert';
import { Card } from '../../ui/Card';

/* ---------------------------------------------------------------
 * Results states (pattern)
 *
 * Its description is in ResultsStates.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Tasks/Results States',
});

type ResultsState = 'loading' | 'products' | 'empty' | 'error';

const LOADING_TIME_MS = 600;
const PLACEHOLDER_CARDS = ['first', 'second', 'third', 'fourth'];

const STATUS_TEXT: Record<ResultsState, string> = {
  loading: 'Loading products…',
  products: `${SAMPLE_PRODUCTS.length} products`,
  empty: 'No products match these filters',
  error: '',
};

function LoadingCards() {
  return (
    <ul
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateColumns:
          'repeat(auto-fill, minmax(var(--ds-semantic-size-card-grid-column), 1fr))',
        gap: 'var(--ds-semantic-spacing-gap-xl)',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      }}
    >
      {PLACEHOLDER_CARDS.map((placeholder) => (
        <Card key={placeholder} asChild padding="sm">
          <li>
            <Skeleton shape="rectangle" style={{ aspectRatio: '1' }} />
            <Skeleton size="sm" width="60%" />
            <Skeleton size="md" width="85%" />
            <Skeleton size="sm" width="30%" />
          </li>
        </Card>
      ))}
    </ul>
  );
}

function ResultsArea({ initialState }: { initialState: ResultsState }) {
  const [state, setState] = useState<ResultsState>(initialState);
  const headingRef = useRef<HTMLHeadingElement>(null);

  /* "Try again" fakes a request that succeeds after a short wait. */
  useEffect(() => {
    if (state !== 'loading' || initialState === 'loading') return;
    const timer = setTimeout(() => setState('products'), LOADING_TIME_MS);
    return () => clearTimeout(timer);
  }, [state, initialState]);

  function moveTo(nextState: ResultsState) {
    setState(nextState);
    // The pressed button is about to disappear: start again from the top of the results.
    headingRef.current?.focus();
  }

  return (
    <section
      aria-labelledby="results-heading"
      aria-busy={state === 'loading'}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-lg)',
        width: '100%',
      }}
    >
      <Heading
        ref={headingRef}
        id="results-heading"
        tabIndex={-1}
        level={2}
        size="sm"
        style={{ margin: 0 }}
      >
        Storage products
      </Heading>
      <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
        {STATUS_TEXT[state]}
      </Text>

      {state === 'loading' && <LoadingCards />}

      {state === 'products' && <SampleProductGrid products={SAMPLE_PRODUCTS} />}

      {state === 'empty' && (
        <EmptyState
          title="Nothing fits these filters"
          headingLevel={3}
          icon="sliders-horizontal"
          description="Try fewer rooms, or a larger size for your space."
        >
          <Button
            variant="secondary"
            appearance="outline"
            size="md"
            onClick={() => moveTo('products')}
          >
            Clear filters
          </Button>
        </EmptyState>
      )}

      {/* Mounted from the start with nothing to say: a live region inserted already filled is
          often not read. Out of the flow while empty, so it takes no space in this column. */}
      <Alert
        variant="error"
        live="assertive"
        headingLevel={3}
        title={state === 'error' ? 'We could not load the products' : undefined}
        style={{ position: state === 'error' ? 'static' : 'absolute' }}
      >
        {state === 'error' ? 'Check your connection, then try again. Your filters are kept.' : ''}
      </Alert>

      {/* role="alert" holds text, never a control: the way on sits under it, not inside it. */}
      {state === 'error' && (
        <Button variant="error" appearance="outline" size="sm" onClick={() => moveTo('loading')}>
          Try again
        </Button>
      )}
    </section>
  );
}

const sourceCode = `<section aria-labelledby="results-heading" aria-busy={isPending}>
  <Heading ref={headingRef} id="results-heading" tabIndex={-1} level={2} size="sm">
    Storage products
  </Heading>
  <Text as="p" size="sm" role="status">{statusText}</Text>

  {isPending && <LoadingCards />}
  {isSuccess && products.length > 0 && <ProductGrid products={products} />}
  {isSuccess && products.length === 0 && (
    <EmptyState title="Nothing fits these filters" headingLevel={3} icon="sliders-horizontal">
      <Button variant="secondary" appearance="outline" size="md" onClick={clearFilters}>
        Clear filters
      </Button>
    </EmptyState>
  )}
  {/* On the page from the start, empty until it has something to say. */}
  <Alert
    variant="error" live="assertive" headingLevel={3}
    title={isError ? 'We could not load the products' : undefined}>
    {isError ? 'Check your connection, then try again.' : ''}
  </Alert>
  {isError && <Button variant="error" appearance="outline" size="sm" onClick={retry}>Try again</Button>}
</section>`;

/* ---------------------------------------------------------------
 * Loading
 * --------------------------------------------------------------- */

/**
 * Placeholders the shape of the product cards, so nothing jumps when the products arrive. The
 * section is `aria-busy` and the status line says "Loading products…"; the skeletons themselves
 * are silent.
 */
export const Loading = meta.story({
  name: 'Loading (A11y)',
  render: () => <ResultsArea initialState="loading" />,
  parameters: {
    docs: {
      source: { code: sourceCode },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Storage products' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading products…');
  },
});

/* ---------------------------------------------------------------
 * Products
 * --------------------------------------------------------------- */

/**
 * The products, and the status line that counts them.
 */
export const Products = meta.story({
  name: 'Products (A11y)',
  render: () => <ResultsArea initialState="products" />,
  parameters: {
    docs: {
      source: { code: sourceCode },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(16);
  },
});

/* ---------------------------------------------------------------
 * No products
 * --------------------------------------------------------------- */

/**
 * Nothing matched, which is not an error: the empty state says what to change and offers one way
 * out. "Clear filters" brings the products back and moves the focus to the heading.
 */
export const NoProducts = meta.story({
  name: 'No Products (A11y)',
  render: () => <ResultsArea initialState="empty" />,
  parameters: {
    docs: {
      source: { code: sourceCode },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Nothing fits these filters' })).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('No products match these filters');
  },
});

/* ---------------------------------------------------------------
 * Failed
 * --------------------------------------------------------------- */

/**
 * The request failed. The alert interrupts and says what to do; the "Try again" button sits under
 * it, never inside, because `role="alert"` holds text only. Press "Try again": the placeholders
 * come back, then the products, with the focus on the heading.
 */
export const Failed = meta.story({
  name: 'Failed (A11y)',
  render: () => <ResultsArea initialState="error" />,
  parameters: {
    docs: {
      source: { code: sourceCode },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('We could not load the products');
    await expect(canvas.getByRole('button', { name: 'Try again' })).toBeEnabled();
  },
});

/* ---------------------------------------------------------------
 * Failed (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const FailedInteraction = Failed.extend({
  name: 'Failed (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(canvas.getByRole('heading', { name: 'Storage products' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading products…');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('16 products'));
    // The alert stays on the page: it is the live region, so it goes back to empty, not away.
    await expect(canvas.getByRole('alert')).toBeEmptyDOMElement();
  },
});

/* ---------------------------------------------------------------
 * No Products (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const NoProductsInteraction = NoProducts.extend({
  name: 'No Products (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await expect(canvas.getByRole('heading', { name: 'Storage products' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products');
  },
});
