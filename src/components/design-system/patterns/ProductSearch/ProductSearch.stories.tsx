import { SearchField } from '../../ui/SearchField';
import { EmptyState } from '../../ui/EmptyState';
import { expect, within } from 'storybook/test';
import { List, ListItem } from '../../ui/List';
import { Combobox } from '../../ui/Combobox';
import { Text } from '../../ui/Typography';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';

import type { ComboboxOption } from '../../ui/Combobox';
import type { FormEvent } from 'react';

/* ---------------------------------------------------------------
 * Product search (pattern)
 *
 * Its description is in ProductSearch.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Tasks/Product Search',
});

const PRODUCTS = ['Bamboo shower caddy', 'Oak wall shelf', 'Linen storage basket', 'Wire basket'];

const MINIMUM_QUERY_LENGTH = 2;
const QUERY_TOO_SHORT = `Enter at least ${MINIMUM_QUERY_LENGTH} characters to search.`;

function countProducts(count: number) {
  return `${count} ${count === 1 ? 'product' : 'products'}`;
}

function ProductSearchRecipe() {
  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState('');
  const [queryError, setQueryError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showAllProducts = () => {
    setInputValue('');
    setQuery('');
    setQueryError(null);
  };

  const search = (submittedQuery: string) => {
    // An empty query is fine: it shows every product.
    if (submittedQuery.length > 0 && submittedQuery.length < MINIMUM_QUERY_LENGTH) {
      setQueryError(QUERY_TOO_SHORT);
      searchInputRef.current?.focus();
      return;
    }
    setQueryError(null);
    setQuery(submittedQuery);
  };
  const matches = PRODUCTS.filter((product) => product.toLowerCase().includes(query.toLowerCase()));

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-xl)',
        width: '36rem',
        maxWidth: '100%',
      }}
    >
      <SearchField
        ref={searchInputRef}
        label="Search products"
        value={inputValue}
        onValueChange={setInputValue}
        onSearch={search}
        onClear={showAllProducts}
        {...(queryError ? { invalid: true, error: queryError } : { invalid: false })}
      />
      <Text as="p" role="status" style={{ margin: 0 }}>
        {query ? `${countProducts(matches.length)} for “${query}”` : countProducts(PRODUCTS.length)}
      </Text>
      {matches.length > 0 ? (
        <List size="sm" aria-label="Products">
          {matches.map((product) => (
            <ListItem key={product}>{product}</ListItem>
          ))}
        </List>
      ) : (
        <EmptyState
          title={`No products for “${query}”`}
          headingLevel={3}
          description="Check the spelling or try a broader word, such as basket or shelf."
        >
          <Button variant="secondary" appearance="outline" size="md" onClick={showAllProducts}>
            Show all products
          </Button>
        </EmptyState>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------
 * Product search
 * --------------------------------------------------------------- */

/**
 * Try the three endings: search "wire" to find one product, "sofa" to find nothing, and "a" to see
 * the error. The line under the search box always says what happened, and screen readers read it
 * without moving the focus.
 */
export const ProductSearch = meta.story({
  name: 'Product Search (A11y)',
  render: ProductSearchRecipe,
  parameters: {
    docs: {
      source: {
        code: `<SearchField\n  ref={searchInputRef}\n  label="Search products"\n  defaultValue={searchParams.q}\n  onSearch={search}\n  onClear={() => router.push('/')}\n  {...(queryError ? { invalid: true, error: queryError } : { invalid: false })}\n/>\n<Text as="p" role="status">{resultsSummary}</Text>\n{products.length > 0 ? (\n  <ProductList products={products} />\n) : (\n  <EmptyState title={\`No products for “\${query}”\`} headingLevel={2} description="…">\n    <Button variant="secondary" appearance="outline" size="md" onClick={showAll}>\n      Show all products\n    </Button>\n  </EmptyState>\n)}`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox', { name: 'Search products' })).toBeInTheDocument();
    await expect(canvas.getByRole('status')).toHaveTextContent('4 products');
  },
});

/* ---------------------------------------------------------------
 * Product Search (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const ProductSearchInteraction = ProductSearch.extend({
  name: 'Product Search (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('searchbox', { name: 'Search products' });
    await userEvent.type(input, 'a{Enter}');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveFocus();
    await userEvent.clear(input);

    await userEvent.type(input, 'sofa{Enter}');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(canvas.getByRole('status')).toHaveTextContent('0 products for “sofa”');
    await expect(canvas.getByRole('heading', { name: 'No products for “sofa”' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Show all products' }));
    await expect(input).toHaveValue('');
    await expect(canvas.getByRole('status')).toHaveTextContent('4 products');

    await userEvent.type(input, 'oak{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(input).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('4 products');
  },
});

/* ---------------------------------------------------------------
 * With suggestions
 * --------------------------------------------------------------- */

const MAXIMUM_SUGGESTIONS = 5;

function suggestionsFor(text: string): ComboboxOption[] {
  const normalisedText = text.trim().toLowerCase();
  if (normalisedText.length < MINIMUM_QUERY_LENGTH) return [];
  return PRODUCTS.filter((product) => product.toLowerCase().includes(normalisedText))
    .slice(0, MAXIMUM_SUGGESTIONS)
    .map((product) => ({ value: product, label: product, icon: 'search' }));
}

function SuggestionsRecipe() {
  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState('');
  const matches = PRODUCTS.filter((product) => product.toLowerCase().includes(query.toLowerCase()));

  function searchFor(text: string) {
    setQuery(text.trim());
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchFor(inputValue);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-xl)',
        width: '36rem',
        maxWidth: '100%',
      }}
    >
      <form
        role="search"
        aria-label="Products"
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 'var(--ds-semantic-spacing-gap-md)',
        }}
      >
        <div style={{ flex: 1 }}>
          <Combobox
            label="Search products"
            iconStart="search"
            options={suggestionsFor(inputValue)}
            inputValue={inputValue}
            onInputValueChange={setInputValue}
            onOptionSelect={(option) => searchFor(option.label)}
          />
        </div>
        <Button type="submit" variant="primary" appearance="fill" size="md">
          Search
        </Button>
      </form>
      <Text as="p" role="status" style={{ margin: 0 }}>
        {query ? `${countProducts(matches.length)} for “${query}”` : countProducts(PRODUCTS.length)}
      </Text>
      {matches.length > 0 && (
        <List size="sm" aria-label="Products">
          {matches.map((product) => (
            <ListItem key={product}>{product}</ListItem>
          ))}
        </List>
      )}
    </div>
  );
}

/**
 * Type "bas": after two letters the field suggests the products that match. ArrowDown highlights
 * one without leaving the field, and Enter searches for it at once; Enter with nothing
 * highlighted, or the Search button, searches for what was typed. The suggestions come from the
 * app (here, a filter of the local list; in the app, a TanStack Query request debounced on the
 * typing).
 */
export const WithSuggestions = meta.story({
  name: 'With Suggestions (A11y)',
  render: SuggestionsRecipe,
  parameters: {
    docs: {
      source: {
        code: `<form role="search" aria-label="Products" onSubmit={searchForWhatWasTyped}>
  <Combobox
    label="Search products"
    iconStart="search"
    options={suggestions}
    inputValue={text}
    onInputValueChange={setText}
    onOptionSelect={(option) => router.push(\`/search?q=\${encodeURIComponent(option.label)}\`)}
  />
  <Button type="submit" variant="primary" appearance="fill" size="md">Search</Button>
</form>
<Text as="p" role="status">{resultsSummary}</Text>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('search', { name: 'Products' })).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: 'Search products' })).toHaveValue('');
  },
});

export const WithSuggestionsInteraction = WithSuggestions.extend({
  name: 'With Suggestions (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    const input = canvas.getByRole('combobox', { name: 'Search products' });

    await userEvent.type(input, 'bas');
    await expect(
      await page.findByRole('option', { name: 'Linen storage basket' }),
    ).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(input).toHaveValue('Wire basket');
    await expect(canvas.getByText('1 product for “Wire basket”')).toBeInTheDocument();

    await userEvent.clear(input);
    await userEvent.type(input, 'shelf{Enter}');
    await expect(canvas.getByText('1 product for “shelf”')).toBeInTheDocument();
  },
});
