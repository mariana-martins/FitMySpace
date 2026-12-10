import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from './';
import { expect, within } from 'storybook/test';
import preview from '#.storybook/preview';

const DEFAULT_TRAIL = (
  <>
    <BreadcrumbItem>
      <BreadcrumbLink href="#home" home>
        Home
      </BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <BreadcrumbLink href="#rooms">Rooms</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <BreadcrumbLink href="#bathroom">Bathroom</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <BreadcrumbLink href="#bamboo-shower-caddy" aria-current="page">
        Bamboo shower caddy
      </BreadcrumbLink>
    </BreadcrumbItem>
  </>
);

const meta = preview.meta({
  title: 'Design System/Components/Navigation/Breadcrumb',
  component: Breadcrumb,
  subcomponents: { BreadcrumbItem, BreadcrumbLink },
  tags: ['autodocs'],
  args: {
    size: 'md',
    separator: 'chevron',
    children: DEFAULT_TRAIL,
  },
});

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

export const Default = meta.story({
  args: {
    size: 'md',
    separator: 'chevron',
  },
  argTypes: {
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md'],
      description: 'Type size and divider scale of the trail. Defaults to `md`.',
    },
    separator: {
      control: { type: 'inline-radio' },
      options: ['chevron', 'slash'],
      description: 'Decorative divider placed between items. Defaults to `chevron`.',
    },
    children: {
      control: false,
      description: 'Ordered `BreadcrumbItem` elements.',
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Use the controls below to experiment with all possible combinations of props.',
      },
      source: {
        code: `<Breadcrumb size="md" separator="chevron">\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/" home>Home</BreadcrumbLink>\n  </BreadcrumbItem>\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/rooms">Rooms</BreadcrumbLink>\n  </BreadcrumbItem>\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/rooms/bathroom" aria-current="page">\n      Bathroom\n    </BreadcrumbLink>\n  </BreadcrumbItem>\n</Breadcrumb>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(within(navigation).getAllByRole('listitem')).toHaveLength(4);
    await expect(
      within(navigation).getByRole('link', { name: 'Bamboo shower caddy' }),
    ).toHaveAttribute('aria-current', 'page');
  },
});

/* ---------------------------------------------------------------
 * All sizes
 * --------------------------------------------------------------- */

export const AllSizes = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Breadcrumb size="md" aria-label="Medium breadcrumb">
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" home>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#kitchen">Kitchen</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#drawer-organisers" aria-current="page">
            Drawer organisers
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb size="sm" aria-label="Small breadcrumb">
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" home>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#kitchen">Kitchen</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#drawer-organisers" aria-current="page">
            Drawer organisers
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`md` (14px, default) works above page headings; `sm` (12px) suits compact product headers and dense mobile layouts.',
      },
      source: {
        code: `<Breadcrumb size="sm">\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/" home>Home</BreadcrumbLink>\n  </BreadcrumbItem>\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/kitchen" aria-current="page">Kitchen</BreadcrumbLink>\n  </BreadcrumbItem>\n</Breadcrumb>`,
      },
    },
  },
});

/* ---------------------------------------------------------------
 * With icons
 * --------------------------------------------------------------- */

export const WithIcon = meta.story({
  name: 'With Icons',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Breadcrumb aria-label="Breadcrumb with a room icon">
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" home>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#bathroom" icon="bath">
            Bathroom
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#towel-racks" aria-current="page">
            Towel racks
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb aria-label="Breadcrumb with an icon-only home">
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" home aria-label="Home" />
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#bathroom">Bathroom</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#towel-racks" aria-current="page">
            Towel racks
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`home` adds the `home` icon before the first step; `icon` takes any name from the `DS_ICONS` registry, such as a room (`"bath"`), and wins over `home` when both are set. Icons are decorative and hidden from screen readers. For a compact trail, leave the Home link without text and give it `aria-label="Home"`, so it keeps an accessible name.',
      },
      source: {
        code: `<BreadcrumbLink href="/" home>Home</BreadcrumbLink>\n<BreadcrumbLink href="/rooms/bathroom" icon="bath">Bathroom</BreadcrumbLink>\n\n{/* Icon only */}\n<BreadcrumbLink href="/" home aria-label="Home" />`,
      },
    },
  },
  play: async ({ canvas }) => {
    const compactTrail = canvas.getByRole('navigation', {
      name: 'Breadcrumb with an icon-only home',
    });
    await expect(within(compactTrail).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '#home',
    );
  },
});

/* ---------------------------------------------------------------
 * Separators
 * --------------------------------------------------------------- */

export const Separators = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Breadcrumb separator="chevron" aria-label="Breadcrumb with chevron separator">
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" home>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#wardrobe">Wardrobe</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#linen-boxes" aria-current="page">
            Linen storage boxes
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb separator="slash" aria-label="Breadcrumb with slash separator">
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" home>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#wardrobe">Wardrobe</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#linen-boxes" aria-current="page">
            Linen storage boxes
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Choose between `chevron` (default) and `slash` (`/`). Both dividers are marked `aria-hidden="true"` so screen readers announce the hierarchy cleanly without reading punctuation.',
      },
      source: {
        code: `<Breadcrumb separator="slash">\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/" home>Home</BreadcrumbLink>\n  </BreadcrumbItem>\n  <BreadcrumbItem>\n    <BreadcrumbLink href="/wardrobe" aria-current="page">Wardrobe</BreadcrumbLink>\n  </BreadcrumbItem>\n</Breadcrumb>`,
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Interactive Pseudo States
 * --------------------------------------------------------------- */

export const PseudoStates = meta.story({
  name: 'Interactive Pseudo States',
  render: () => (
    <Breadcrumb>
      <BreadcrumbItem>
        <BreadcrumbLink href="#default">Default</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <BreadcrumbLink href="#hover" className="pseudo-hover">
          Hover
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <BreadcrumbLink href="#focus" className="pseudo-focus-visible">
          Focus
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <BreadcrumbLink href="#current" aria-current="page">
          Current page
        </BreadcrumbLink>
      </BreadcrumbItem>
    </Breadcrumb>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates interactive states with `storybook-addon-pseudo-states`:\n\n' +
          '- **Default** — ancestor links stay subtle charcoal so they do not compete with the page heading.\n' +
          '- **Hover** — turns sage and gains an underline.\n' +
          '- **Focus** — shows the shared sage focus ring and an underline.\n' +
          '- **Current page** — `aria-current="page"` uses darker default ink and medium weight.',
      },
    },
    pseudo: {
      hover: ['.pseudo-hover'],
      focusVisible: ['.pseudo-focus-visible'],
    },
  },
});
