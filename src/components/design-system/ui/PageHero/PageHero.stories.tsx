import { SearchField } from '../SearchField';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';
import { Button } from '../Button';
import { PageHero } from './';

const meta = preview.meta({
  title: 'Design System/Components/Display/PageHero',
  component: PageHero,
  tags: ['autodocs'],
  args: {
    title: 'Recent Arrivals',
    description: 'Discover the latest home organization products we have curated just for you.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'The `PageHero` component opens a page: its one level 1 heading, a line that says what the page is for, and, when the page has one, the first thing to do there, such as a search field.\n\n' +
          '### Best Practices\n' +
          "- **One per page, at the top:** the title is always the page's `h1`. Below the top level, put the `Breadcrumb` above it.\n" +
          '- **Say what the page is for:** keep the `description` to one or two sentences; longer copy belongs in a section of its own.\n' +
          '- **An icon only when it adds something:** a clock for what is new, nothing on a page whose title says it all. It is decorative and hidden from screen readers.\n' +
          '- **Lead to one thing:** the children are the first step on the page, a search field or a button or two, not a menu.\n\n' +
          '### Key Features\n' +
          '- **Display type** — the title uses the display scale, the line under it the large body text in the quiet colour.\n' +
          '- **Readable** — the column keeps to `semantic.size.prose` and centres in any container; a search field at full width is as wide as the text.\n' +
          '- **Server-rendered** — no client hooks.\n\n' +
          '### Patterns\n' +
          '- [Page Layout](?path=/docs/design-system-patterns-pages-page-layout--docs) — the frame every page shares, and when its `h1` is a hero.\n' +
          '- [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — a hero that leads to the search, then the filters and the results.',
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

export const Default = meta.story({
  args: {
    title: 'Recent Arrivals',
    description: 'Discover the latest home organization products we have curated just for you.',
    icon: 'clock',
  },
  argTypes: {
    title: {
      control: 'text',
      description: "The page's title, rendered as its `h1`.",
    },
    description: {
      control: 'text',
      description: 'One or two sentences on what the page is for.',
    },
    icon: {
      control: { type: 'select' },
      options: [undefined, 'clock', 'sparkles', 'home'],
      description: 'A registered icon above the title, decorative. None by default.',
    },
    children: {
      control: false,
      description: 'The first thing to do on the page, such as a search field or actions.',
    },
  },
  render: (args) => (
    <div style={{ width: '100%' }}>
      <PageHero {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Use the controls below to experiment with all possible combinations of props.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Recent Arrivals' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * With icons
 * --------------------------------------------------------------- */

export const WithIcon = meta.story({
  name: 'With Icons',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '64px', width: '100%' }}>
      <PageHero
        title="Recent Arrivals"
        icon="clock"
        description="Discover the latest home organization products we have curated just for you."
      />
      <PageHero
        title="About FitMySpace"
        description="A search engine that helps you find the right storage for every room, across stores."
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'With an icon when it adds a cue (a clock for what is new), without one when the title says it all. The icon is decorative; the title carries the meaning.',
      },
      source: {
        code: `<PageHero title="Recent Arrivals" icon="clock" description="…" />
<PageHero title="About FitMySpace" description="…" />`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(2);
  },
});

/* ---------------------------------------------------------------
 * With a search field
 * --------------------------------------------------------------- */

export const WithSearch = meta.story({
  name: 'With a Search Field',
  render: () => (
    <div style={{ width: '100%' }}>
      <PageHero
        title="Everything in its place."
        description="Find the perfect organizing solutions for your home."
      >
        <div style={{ inlineSize: '100%' }}>
          <SearchField
            label="Search products"
            placeholder="Search for home organization products..."
            name="query"
          />
        </div>
      </PageHero>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A search page's hero leads to the search. Give the field `inline-size: 100%` and it spans the column, as wide as the text above it.",
      },
      source: {
        code: `<PageHero title="Everything in its place." description="…">
  <SearchField className={styles.search} label="Search products" name="query" />
</PageHero>

/* .search { inline-size: 100%; } */`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('search', { name: 'Search products' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * With actions
 * --------------------------------------------------------------- */

export const WithActions = meta.story({
  render: () => (
    <div style={{ width: '100%' }}>
      <PageHero
        title="Your saved spaces"
        icon="ruler"
        description="Measure a space once and see only the products that fit it."
      >
        <Button variant="primary" size="md">
          Add a space
        </Button>
        <Button variant="secondary" appearance="outline" size="md">
          How to measure
        </Button>
      </PageHero>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Buttons keep their own width and centre in a row under the text, the main action first.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add a space' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Long text
 * --------------------------------------------------------------- */

export const LongText = meta.story({
  render: () => (
    <div style={{ width: '100%' }}>
      <PageHero
        title="Storage for small kitchens, narrow hallways and awkward corners"
        description="Every product here is under thirty centimetres deep, so it fits the spaces most homes have left over: beside the fridge, under the stairs, behind the door. Filter by room to narrow it down."
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'A long title and description wrap inside the readable column, centred, instead of running across the page.',
      },
    },
  },
});
