import { Caption, Text } from '../Typography';
import { formatTokenLabel } from '../../docs';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';
import { DS_ICONS, Icon } from './';
import { Button } from '../Button';
import { Badge } from '../Badge';
import { Link } from '../Link';

import type { IconName, IconSize } from './';

/* ---------------------------------------------------------------
 * Icon
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Components/Display/Icon',
  component: Icon,
  tags: ['autodocs'],
  args: {
    size: 'md',
    label: '',
  },
});

const ICON_NAMES = Object.keys(DS_ICONS) as IconName[];

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

export const Default = meta.story({
  args: {
    size: 'md',
    label: '',
  },
  argTypes: {
    size: {
      control: { type: 'select' },
      options: ['xs', 'sm', 'md', 'lg'],
      description:
        'The box size, from `component.icon.size.*`. Leave it out to take `md`, or write `--icon-size` in your own class to keep a component token.',
    },
    label: {
      control: { type: 'text' },
      description:
        'The name, for when the icon is the only thing that says it. Empty keeps the icon hidden from assistive technology, which is right beside text.',
    },
    children: {
      control: false,
      description: 'The icon to draw, taken from the registry.',
    },
  },
  render: (args) => (
    <div style={{ padding: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
      <Icon {...args}>{DS_ICONS['map-pin'].icon}</Icon>
      <Text size="sm">Room · Rua do Alecrim, 12</Text>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Use the controls below to experiment with all possible combinations of props. The icon sits next to the words it belongs to, so it is hidden by default: type a `label` to see the box become one named image instead.',
      },
      source: {
        code: `<Icon size="md">{DS_ICONS['map-pin'].icon}</Icon>
<Text size="sm">Room · Rua do Alecrim, 12</Text>`,
      },
    },
  },
  play: async ({ canvas }) => {
    // Resting state: the icon is drawn, and the text next to it is the only name.
    await expect(canvas.getByText('Room · Rua do Alecrim, 12')).toBeVisible();
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * All sizes
 * --------------------------------------------------------------- */

const SIZES = ['xs', 'sm', 'md', 'lg'] as const;

const SIZE_PIXELS: Record<IconSize, number> = { xs: 12, sm: 16, md: 20, lg: 24 };

export const AllSizes = meta.story({
  render: () => (
    <div style={{ padding: '32px', display: 'flex', alignItems: 'flex-end', gap: '32px' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Icon size={size}>{DS_ICONS.ruler.icon}</Icon>
          <Caption>
            {size} · {SIZE_PIXELS[size]}px
          </Caption>
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Four boxes on the icon scale, each one the size of the text it is meant to sit beside: `xs` with a caption, `sm` with small body text or a label, `md` with body text and a `md` control, `lg` with a heading. The box is square and the SVG fills it, so the number is both the width and the height.',
      },
      source: {
        code: `<Icon size="xs">…</Icon>
<Icon size="sm">…</Icon>
<Icon size="md">…</Icon>
<Icon size="lg">…</Icon>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('xs · 12px')).toBeVisible();
    await expect(canvas.getByText('lg · 24px')).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Used in the design system (the registry)
 * --------------------------------------------------------------- */

export const UsedInTheDesignSystem = meta.story({
  render: () => (
    <div style={{ padding: '32px' }}>
      <Text size="sm" as="span" style={{ display: 'block', marginBlockEnd: '24px' }}>
        Every icon the design system ships, read from the same registry the components draw from.
        Under each name is who draws it: a component that uses it on its own, or only the stories,
        where it is example content you can still pick by name.
      </Text>
      <Caption as="p" style={{ display: 'block', marginBlockEnd: '24px' }}>
        None of these marks were drawn here: they are reused from{' '}
        <Link href="https://lucide.dev" opensInNewTab>
          Lucide
        </Link>
        , under the ISC licence.
      </Caption>
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'grid',
          width: '100%',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '24px',
        }}
      >
        {ICON_NAMES.map((name) => (
          <li key={name} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <Icon size="md">{DS_ICONS[name].icon}</Icon>
            <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <Text size="sm" as="span">
                {formatTokenLabel(name.split('-'))}
              </Text>
              <Caption>{DS_ICONS[name].usedIn}</Caption>
            </span>
          </li>
        ))}
      </ul>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'This list is not written out: the story renders `DS_ICONS`, so a new icon added for a component shows up here on its own, and an icon nobody draws any more would have to be deleted from the registry to leave. It is also the whole set a component may be given by name — an icon outside it is a type error.',
      },
      source: {
        code: `const ICON_NAMES = Object.keys(DS_ICONS) as IconName[];

{ICON_NAMES.map((name) => (
  <li key={name}>
    <Icon size="md">{DS_ICONS[name].icon}</Icon>
    <Text size="sm" as="span">{formatTokenLabel(name.split('-'))}</Text>
    <Caption>{DS_ICONS[name].usedIn}</Caption>
  </li>
))}`,
      },
    },
  },
  play: async ({ canvas }) => {
    // The gallery draws exactly the registry: one box per entry, no hand-written list.
    await expect(canvas.getAllByRole('listitem')).toHaveLength(ICON_NAMES.length);
    await expect(canvas.getByText('Triangle Alert')).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Hidden or named (recipe)
 * --------------------------------------------------------------- */

export const HiddenOrNamed = meta.story({
  render: () => (
    <div style={{ padding: '32px', display: 'flex', gap: '48px', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Caption>Hidden: the words already say it</Caption>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Button variant="secondary" appearance="outline" size="md" icon="arrow-up-right">
            Open the listing
          </Button>
          <Badge variant="success" appearance="soft" size="md" icon="circle-check">
            Fits the room
          </Badge>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Caption>Named: the icon is all there is</Caption>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <Icon label="The room has a bath">{DS_ICONS.bath.icon}</Icon>
          <Icon label="The room has a bed">{DS_ICONS.bed.icon}</Icon>
          <Icon label="The room has a kitchen">{DS_ICONS['cooking-pot'].icon}</Icon>
        </div>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The same kind of mark, read two ways. On the left the icon sits inside a control or beside a word, so it stays out of the accessibility tree — a reader hears "Open the listing", never "arrow up right". On the right the three icons are the whole row: with nothing to read, they are named, and each becomes a single image with a name of its own. A screen reader hears "The room has a bath, image", not the paths inside.',
      },
      source: {
        code: `{/* Hidden: the text carries it. */}
<Button icon="arrow-up-right">Open the listing</Button>

{/* Named: there is nothing else to read. */}
<Icon label="The room has a bath">{DS_ICONS.bath.icon}</Icon>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Open the listing' })).toBeVisible();
    await expect(canvas.getByText('Fits the room')).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'The room has a bath' })).toBeVisible();

    // The named row holds exactly three images: the icons on the left stay hidden.
    await expect(canvas.getAllByRole('img')).toHaveLength(3);
  },
});

/* ---------------------------------------------------------------
 * Beside text (recipe)
 * --------------------------------------------------------------- */

export const BesideText = meta.story({
  render: () => (
    <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Icon size="xs">{DS_ICONS.clock.icon}</Icon>
        <Caption>Updated 2 hours ago</Caption>
      </span>
      <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Icon size="sm">{DS_ICONS.store.icon}</Icon>
        <Text size="sm">Casa Verde · São Paulo</Text>
      </span>
      <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Icon size="md">{DS_ICONS['map-pin'].icon}</Icon>
        <Text size="md">Rua do Alecrim, 12</Text>
      </span>
      <span style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <Icon size="lg">{DS_ICONS.home.icon}</Icon>
        <Text size="lg">Living room</Text>
      </span>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The size ladder read against the text it pairs with. An icon that is smaller than its words looks like a mistake and one that is larger looks like the heading; matching the text role is what makes the pair read as one thing. Colour follows the same rule — each icon here is stroked in the colour of the text beside it, never its own.',
      },
      source: {
        code: `<Icon size="xs">{DS_ICONS.clock.icon}</Icon>
<Caption>Updated 2 hours ago</Caption>

<Icon size="md">{DS_ICONS['map-pin'].icon}</Icon>
<Text size="md">Rua do Alecrim, 12</Text>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Updated 2 hours ago')).toBeVisible();
    await expect(canvas.getByText('Living room')).toBeVisible();
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument();
  },
});
