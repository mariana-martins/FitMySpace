import preview from '#.storybook/preview';
import { expect } from 'storybook/test';
import { SearchField } from './';

const meta = preview.meta({
  title: 'Design System/Components/Forms/SearchField',
  component: SearchField,
  tags: ['autodocs'],
  args: {
    label: 'Search products',
    placeholder: 'Shelves, baskets, drawer organisers…',
    size: 'md',
  },
});

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

export const Default = meta.story({
  args: {
    label: 'Search products',
    hint: 'Search by product, room or store.',
    placeholder: 'Shelves, baskets, drawer organisers…',
    size: 'md',
    invalid: false,
    disabled: false,
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label. It also names the search landmark.',
    },
    hint: {
      control: 'text',
      description: 'Help text below the field, linked with `aria-describedby`.',
    },
    placeholder: {
      control: 'text',
      description: 'Examples of what to type. Never a replacement for the label.',
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md', 'lg'],
      description: 'Height of the field and the Search button: 40, 48 or 56px. Defaults to `md`.',
    },
    invalid: {
      control: 'boolean',
      description:
        'Marks the query invalid. Requires a descriptive `error` message (enforced by TypeScript).',
    },
    error: {
      control: 'text',
      description: 'Error message, required when `invalid` is `true`. Say how to fix the query.',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the field and both buttons.',
    },
  },
  render: (args) => (
    <div style={{ width: '36rem', maxWidth: '100%' }}>
      <SearchField {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Use the controls below to experiment with all possible combinations of props. Type to see the Clear button appear.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('search', { name: 'Search products' })).toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Default: interaction (test only)
 * --------------------------------------------------------------- */

export const DefaultInteraction = Default.extend({
  name: 'Default: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('search', { name: 'Search products' })).toBeInTheDocument();
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search products' }), 'basket');
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * All sizes
 * --------------------------------------------------------------- */

export const AllSizes = meta.story({
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        width: '36rem',
        maxWidth: '100%',
      }}
    >
      <SearchField size="lg" label="Large" defaultValue="bamboo" />
      <SearchField size="md" label="Medium" defaultValue="bamboo" />
      <SearchField size="sm" label="Small" defaultValue="bamboo" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`lg` (56px) for a hero search on the home page, `md` (48px, default) for a results page, and `sm` (40px) for a search inside a panel or filter bar. The Search button always matches the field height.',
      },
      source: {
        code: `<SearchField size="lg" label="Search products" />`,
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Error
 * --------------------------------------------------------------- */

export const WithError = meta.story({
  name: 'Error State',
  render: () => (
    <div style={{ width: '36rem', maxWidth: '100%' }}>
      <SearchField
        label="Search products"
        hint="Search by product, room or store."
        defaultValue="a"
        invalid
        error="Enter at least 2 characters to search."
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Use the error only for a query people can fix, such as one that is too short. When `invalid` is `true`, TypeScript requires an `error` message. The field takes the error border and halo, and screen readers read the hint first, then the error. Nothing found or a failed request is not a field error: show it in the results area.',
      },
      source: {
        code: `<SearchField\n  label="Search products"\n  invalid\n  error="Enter at least 2 characters to search."\n/>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('searchbox', { name: 'Search products' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(
      'Search by product, room or store. Error: Enter at least 2 characters to search.',
    );
  },
});

/* ---------------------------------------------------------------
 * Interactive Pseudo States
 * --------------------------------------------------------------- */

export const PseudoStates = meta.story({
  name: 'Interactive Pseudo States',
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        width: '36rem',
        maxWidth: '100%',
      }}
    >
      <SearchField label="Empty" />
      <SearchField label="With text" defaultValue="oak shelf" />
      <SearchField label="Focus" defaultValue="oak shelf" className="pseudo-focus-within" />
      <SearchField label="Disabled" defaultValue="oak shelf" disabled />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates the states with the `storybook-addon-pseudo-states` plugin:\n\n' +
          '- **Empty** — no Clear button.\n' +
          '- **With text** — the Clear button appears at the end of the field.\n' +
          '- **Focus** — the field takes the `Input` focus style: a 2px sage edge and a pale halo.\n' +
          '- **Disabled** — the field and both buttons are dimmed, and the Clear button is hidden.',
      },
    },
    pseudo: {
      focusWithin: ['.pseudo-focus-within [role="presentation"]'],
    },
  },
});
