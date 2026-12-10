import preview from '#.storybook/preview';
import { expect } from 'storybook/test';
import { Button } from '../Button';
import { EmptyState } from './';

const meta = preview.meta({
  title: 'Design System/Components/Display/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    title: 'No products found',
    description: 'Try fewer filters or a broader search, such as basket or shelf.',
    headingLevel: 2,
  },
});

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

export const Default = meta.story({
  args: {
    title: 'No products found',
    description: 'Try fewer filters or a broader search, such as basket or shelf.',
    headingLevel: 2,
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'What happened, as a heading.',
    },
    description: {
      control: 'text',
      description: 'What people can do next.',
    },
    headingLevel: {
      control: { type: 'select' },
      options: [2, 3, 4, 5, 6],
      description: 'Heading level of the title, to fit the page outline. Defaults to 2.',
    },
    icon: {
      control: false,
      description: 'A registered icon, decorative. Defaults to `search-x`.',
    },
    children: {
      control: false,
      description: 'Actions, such as a Button that clears the filters.',
    },
  },
  render: (args) => (
    <EmptyState {...args}>
      <Button variant="secondary" appearance="outline" size="md">
        Clear filters
      </Button>
    </EmptyState>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Use the controls below to experiment with all possible combinations of props.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'No products found' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Clear filters' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * With icons
 * --------------------------------------------------------------- */

export const WithIcon = meta.story({
  name: 'With Icons',
  render: () => (
    <div
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
      }}
    >
      <EmptyState
        title="Your list is empty"
        headingLevel={3}
        icon="package-open"
        description="Save products you like and they will wait for you here."
      />
      <EmptyState
        title="No matches for these filters"
        headingLevel={3}
        icon="sliders-horizontal"
        description="Remove a filter to see more products."
      >
        <Button variant="secondary" appearance="outline" size="sm">
          Clear filters
        </Button>
      </EmptyState>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Pick an icon that matches the situation: an open box for an empty list, sliders when filters hide everything. It stays decorative; the title carries the meaning.',
      },
      source: {
        code: `<EmptyState title="Your list is empty" icon="package-open" description="…" />`,
      },
    },
  },
});
