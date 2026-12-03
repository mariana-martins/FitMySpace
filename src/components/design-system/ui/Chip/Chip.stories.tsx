import { expect, waitFor, within } from 'storybook/test';
import type { ComponentProps } from 'react';
import preview from '#.storybook/preview';

import { Label, Text } from '../Typography';
import type { IconName } from '../Icon';
import { Button } from '../Button';
import { useState } from 'react';
import { Chip } from './';

/** The box of a chip's check mark, which the CSS fades in while the chip is selected. */
function checkMarkOf(chip: HTMLElement): HTMLElement {
  const checkMark = chip.querySelector('.lucide-check')?.parentElement;
  if (!checkMark) throw new Error('The chip has no check mark');
  return checkMark;
}

/** The width of the slot that holds a chip's check mark: none while a chip without an icon is off. */
function checkSlotWidth(chip: HTMLElement): number {
  return checkMarkOf(chip).parentElement?.getBoundingClientRect().width ?? 0;
}

const meta = preview.meta({
  title: 'Design System/Components/Actions/Chip',
  component: Chip,
  tags: ['autodocs'],
  args: {
    children: 'Bathroom',
    selected: false,
    size: 'md',
  },
  parameters: {
    docs: {
      description: {
        component:
          'The `Chip` component is a toggle button for filters: a native `<button>` with `aria-pressed`, pill-shaped, that people switch on and off. Its state is controlled by the parent through `selected` and `onSelectedChange`.\n\n' +
          '### Best Practices\n' +
          '- **Filters, not actions:** Use chips to narrow a list ("Bathroom", "Under €50"). For a one-off action, use a Button; for a static label, use a Badge.\n' +
          '- **Name the group:** Wrap related chips in an element with `role="group"` and an `aria-labelledby` that points to a visible heading or label, so screen readers say what the chips filter.\n' +
          '- **Keep the text:** The label must not change between states ("Bathroom", never "Remove Bathroom"); screen readers announce "pressed" instead.\n' +
          '- **Inside forms:** For a choice that is submitted with a form, use a Checkbox or radio buttons instead.\n' +
          '- **Show the result:** Update the list right away and say how many items match, e.g. in a live region near the results.\n\n' +
          '### Key Features\n' +
          '- **Native toggle** — `<button type="button" aria-pressed>`: Enter and Space work, and screen readers announce the state.\n' +
          '- **Brand at rest, filled when on** — a chip rests on a pale brand tint, so a row of filters carries the brand; the selected one takes the full brand fill with white text.\n' +
          '- **Not colour alone** — a selected chip gains a check mark and a 2px darker edge, drawn with an inset shadow so the layout never shifts.\n' +
          '- **Motion** — the mark that leaves shrinks, turns and fades; then the check mark is drawn in, short stroke first, while the chip widens around it, so moving the selection from one chip to another reads as one motion. The text changes colour in one step, when the fill is half way, so it never fades into it. With reduced motion everything changes at once.\n' +
          '- **2 sizes** — `sm` (32px) and `md` (40px), the Button heights, so chips and buttons line up.\n' +
          '- **Decorative icon** — `icon` is hidden from screen readers and swaps for the check mark while selected.\n' +
          '- **High contrast** — a selected chip uses the system highlight colours in Windows High Contrast.\n\n' +
          '### Patterns\n' +
          '- [Filter Bar](?path=/docs/design-system-patterns-page-sections-filter-bar--docs) — room filters, a sort order and a count, inline or in a dialog on a phone.\n' +
          '- [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — the whole page: search, filters, one summary line, the products and the pages.',
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

/** Holds the state the parent would own, so clicking the chip toggles it. */
function ChipPlayground({ selected, onSelectedChange, ...chipProps }: ComponentProps<typeof Chip>) {
  const [isSelected, setIsSelected] = useState(selected);

  const handleSelectedChange = (nextSelected: boolean) => {
    setIsSelected(nextSelected);
    onSelectedChange?.(nextSelected);
  };

  return <Chip {...chipProps} selected={isSelected} onSelectedChange={handleSelectedChange} />;
}

export const Default = meta.story({
  args: {
    children: 'Bathroom',
    selected: false,
    size: 'md',
    disabled: false,
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'The visible text. It names the chip and stays the same in both states.',
    },
    selected: {
      control: 'boolean',
      description: 'Whether the chip is on. Sets `aria-pressed` and the selected style.',
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md'],
      description:
        'Chip size: 32px (`sm`) or 40px (`md`) tall, the Button heights. Defaults to `md`.',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the chip. Prefer hiding a filter that cannot apply.',
    },
    icon: {
      control: false,
      description: 'Decorative icon before the text. A check mark replaces it while selected.',
    },
    onSelectedChange: {
      description: 'Called with the next state when the chip is clicked.',
    },
  },
  // Keyed by the control, so changing `selected` in the panel starts the chip in that state.
  render: (args) => <ChipPlayground key={String(args.selected)} {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Use the controls below to experiment with all possible combinations of props.',
      },
    },
  },
  play: async ({ canvas }) => {
    const chip = canvas.getByRole('button', { name: 'Bathroom' });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
  },
});

/* ---------------------------------------------------------------
 * Default: interaction (test only)
 * --------------------------------------------------------------- */

export const DefaultInteraction = Default.extend({
  name: 'Default: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const chip = canvas.getByRole('button', { name: 'Bathroom' });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(chip);
  },
});

/* ---------------------------------------------------------------
 * All sizes
 * --------------------------------------------------------------- */

export const AllSizes = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Chip size="md" selected={false}>
          Medium
        </Chip>
        <Chip size="md" selected>
          Medium selected
        </Chip>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Chip size="sm" selected={false}>
          Small
        </Chip>
        <Chip size="sm" selected>
          Small selected
        </Chip>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Two sizes with the Button heights: `md` (40px) and `sm` (32px). Each is shown off and on: a chip rests on a pale brand tint, and the selected one adds a check mark, a full brand fill and a thicker edge.',
      },
      source: {
        code: `<Chip size="md" selected={false}>Medium</Chip>\n<Chip size="md" selected>Medium selected</Chip>\n<Chip size="sm" selected={false}>Small</Chip>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const resting = canvas.getByRole('button', { name: 'Medium' });
    const selected = canvas.getByRole('button', { name: 'Medium selected' });
    await expect(selected).toHaveAttribute('aria-pressed', 'true');

    // The check mark shows only on the selected chip; the resting one keeps no room for it.
    await expect(getComputedStyle(checkMarkOf(selected)).opacity).toBe('1');
    await expect(getComputedStyle(checkMarkOf(resting)).opacity).toBe('0');
    await expect(checkSlotWidth(resting)).toBe(0);
    await expect(checkSlotWidth(selected)).toBeGreaterThan(0);
  },
});

/* ---------------------------------------------------------------
 * With icons
 * --------------------------------------------------------------- */

export const WithIcon = meta.story({
  name: 'With Icons',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <Chip size="md" selected={false} icon="bath">
        Bathroom
      </Chip>
      <Chip size="md" selected icon="cooking-pot">
        Kitchen
      </Chip>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'An icon helps people scan a long row of filters. It is decorative and hidden from screen readers, and the check mark takes its place while the chip is selected (Kitchen).',
      },
      source: {
        code: `<Chip size="md" selected={false} icon="bath">Bathroom</Chip>`,
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Disabled
 * --------------------------------------------------------------- */

export const Disabled = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <Chip size="md" selected={false} disabled>
        Garage
      </Chip>
      <Chip size="md" selected disabled>
        Garden
      </Chip>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'A `disabled` chip cannot be focused or toggled. Prefer hiding a filter that matches nothing; when you keep it, explain nearby why it is unavailable.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Garage' })).toBeDisabled();
  },
});

/* ---------------------------------------------------------------
 * Interactive Pseudo States
 * --------------------------------------------------------------- */

export const PseudoStates = meta.story({
  name: 'Interactive Pseudo States',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {[false, true].map((isSelected) => (
        <div key={String(isSelected)} style={{ display: 'flex', gap: '0.5rem' }}>
          <Chip size="md" selected={isSelected}>
            Default
          </Chip>
          <Chip size="md" selected={isSelected} className="pseudo-hover">
            Hover
          </Chip>
          <Chip size="md" selected={isSelected} className="pseudo-active">
            Active
          </Chip>
          <Chip size="md" selected={isSelected} className="pseudo-focus-visible">
            Focus
          </Chip>
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates the interactive states, off (top) and on (bottom), using the `storybook-addon-pseudo-states` plugin. You can also use the toolbar above the canvas to toggle these states globally on any component.',
      },
    },
    pseudo: {
      hover: ['.pseudo-hover'],
      active: ['.pseudo-active'],
      focusVisible: ['.pseudo-focus-visible'],
    },
  },
});

/* ---------------------------------------------------------------
 * Room filter (recipe)
 * --------------------------------------------------------------- */

const ROOMS: { name: string; icon: IconName }[] = [
  { name: 'Bathroom', icon: 'bath' },
  { name: 'Bedroom', icon: 'bed' },
  { name: 'Kitchen', icon: 'cooking-pot' },
  { name: 'Living room', icon: 'sofa' },
];

const PRODUCT_COUNT_BY_ROOM: Record<string, number> = {
  Bathroom: 12,
  Bedroom: 18,
  Kitchen: 24,
  'Living room': 9,
};

function RoomFilter() {
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);

  const toggleRoom = (roomName: string) => (isSelected: boolean) => {
    setSelectedRooms((currentRooms) =>
      isSelected
        ? [...currentRooms, roomName]
        : currentRooms.filter((currentRoom) => currentRoom !== roomName),
    );
  };

  const matchingProducts = (
    selectedRooms.length ? selectedRooms : Object.keys(PRODUCT_COUNT_BY_ROOM)
  )
    .map((roomName) => PRODUCT_COUNT_BY_ROOM[roomName])
    .reduce((total, count) => total + count, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <Label id="room-filter-label" size="md">
        Filter by room
      </Label>
      <div
        role="group"
        aria-labelledby="room-filter-label"
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
      >
        {ROOMS.map((room) => (
          <Chip
            key={room.name}
            size="md"
            icon={room.icon}
            selected={selectedRooms.includes(room.name)}
            onSelectedChange={toggleRoom(room.name)}
          >
            {room.name}
          </Chip>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
          {matchingProducts} products
        </Text>
        {selectedRooms.length > 0 && (
          <Button
            variant="secondary"
            appearance="ghost"
            size="xs"
            onClick={() => setSelectedRooms([])}
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

export const RoomFilterExample = meta.story({
  name: 'Room Filter (A11y)',
  render: () => <RoomFilter />,
  parameters: {
    docs: {
      description: {
        story:
          'A recipe for a filter bar. `role="group"` with `aria-labelledby` names the chips "Filter by room", any number can be on, and a `role="status"` line announces the new product count after each change. In the app, keep the selected rooms in the URL and pass them in as `selected`.',
      },
      source: {
        code: `<Label id="room-filter-label" size="md">Filter by room</Label>\n<div role="group" aria-labelledby="room-filter-label">\n  {ROOMS.map((room) => (\n    <Chip\n      key={room.name}\n      size="md"\n      icon={room.icon}\n      selected={selectedRooms.includes(room.name)}\n      onSelectedChange={toggleRoom(room.name)}\n    >\n      {room.name}\n    </Chip>\n  ))}\n</div>\n<Text as="p" size="sm" role="status">{matchingProducts} products</Text>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Filter by room' })).toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Room Filter (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const RoomFilterExampleInteraction = RoomFilterExample.extend({
  name: 'Room Filter (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('group', { name: 'Filter by room' });
    await userEvent.click(within(group).getByRole('button', { name: 'Kitchen' }));
    await userEvent.click(within(group).getByRole('button', { name: 'Bathroom' }));
    await expect(within(group).getByRole('button', { name: 'Kitchen' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('36 products');
    const kitchen = within(group).getByRole('button', { name: 'Kitchen' });
    // The check mark fades in over the room's icon, and out again once the filters are cleared.
    await waitFor(() => expect(getComputedStyle(checkMarkOf(kitchen)).opacity).toBe('1'));

    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('63 products');
    await waitFor(() => expect(getComputedStyle(checkMarkOf(kitchen)).opacity).toBe('0'));
  },
});
