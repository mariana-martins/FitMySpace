import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './';
import { expect, waitFor, within } from 'storybook/test';
import type { UserEventObject } from 'storybook/test';
import preview from '#.storybook/preview';
import { Caption } from '../Typography';
import { Button } from '../Button';

import type { TooltipContentProps } from './';
import type { IconName } from '../Icon';

const meta = preview.meta({
  title: 'Design System/Components/Overlays/Tooltip',
  component: TooltipContent,
  subcomponents: { TooltipProvider, Tooltip, TooltipTrigger },
  tags: ['autodocs'],
  args: {
    side: 'top',
    align: 'center',
  },
});

/** The bubble is portalled to the end of <body>, outside the story's own node. */
function page() {
  return within(document.body);
}

/** Opens the bubble with the pointer, checks it, then leaves: the bubble goes with the pointer. */
async function openAndLeave(userEvent: UserEventObject, triggerName: string, tipText: string) {
  const trigger = page().getByRole('button', { name: triggerName });

  await userEvent.hover(trigger);
  const tip = await page().findByRole('tooltip');
  await waitFor(() => expect(tip).toHaveTextContent(tipText), { timeout: 3000 });
  await expect(trigger).toHaveAttribute('aria-describedby', tip.getAttribute('id'));

  await userEvent.unhover(trigger);
  await waitFor(() => expect(page().queryByRole('tooltip')).not.toBeInTheDocument());
}

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

function ClearFiltersTooltip(contentProps: TooltipContentProps) {
  return (
    <div style={{ padding: '96px 32px', display: 'flex', justifyContent: 'center' }}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              appearance="outline"
              size="md"
              icon="rotate-ccw"
              aria-label="Clear filters"
            />
          </TooltipTrigger>
          <TooltipContent {...contentProps}>Clears every filter in this search.</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

export const Default = meta.story({
  args: {
    side: 'top',
    align: 'center',
  },
  argTypes: {
    side: {
      control: { type: 'select' },
      options: ['top', 'right', 'bottom', 'left'],
      description:
        'Preferred side of the control. Radix flips it when the bubble would leave the screen.',
    },
    align: {
      control: { type: 'select' },
      options: ['start', 'center', 'end'],
      description: 'Alignment along that side.',
    },
    children: {
      control: false,
      description: 'The thought. Text only, one sentence.',
    },
    sideOffset: {
      control: false,
      description: 'Gap between the control and the bubble. Defaults to 12px, the arrow included.',
    },
  },
  render: (args) => <ClearFiltersTooltip {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          'Use the controls below to experiment with all possible combinations of props. The bubble is hidden: hover the button, or press Tab to reach it with the keyboard. The first tooltip of a group waits 700ms; the ones after it appear at once.',
      },
      source: {
        code: `<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="secondary" appearance="outline" icon="rotate-ccw" aria-label="Clear filters" />
    </TooltipTrigger>
    <TooltipContent side="top" align="center">Clears every filter in this search.</TooltipContent>
  </Tooltip>
</TooltipProvider>`,
      },
    },
  },
  play: async () => {
    await expect(page().getByRole('button', { name: 'Clear filters' })).toBeEnabled();
    await expect(page().queryByRole('tooltip')).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Default: interaction (test only)
 * --------------------------------------------------------------- */

export const DefaultInteraction = Default.extend({
  name: 'Default: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ userEvent }) => {
    await openAndLeave(userEvent, 'Clear filters', 'Clears every filter in this search.');
  },
});

/* ---------------------------------------------------------------
 * All sides
 * --------------------------------------------------------------- */

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

export const AllSides = meta.story({
  render: () => (
    <div style={{ padding: '120px 96px', display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
      <TooltipProvider>
        {SIDES.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button variant="secondary" appearance="outline" size="md">
                {side}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>
              The bubble sits on the {side} of the control, and flips when the edge of the screen is
              closer than the bubble needs.
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Four sides, one arrow that always points at the control. Ask for the side the content around the control leaves free; Radix takes care of the case where that side runs out of room.',
      },
      source: {
        code: `<Tooltip>
  <TooltipTrigger asChild>…</TooltipTrigger>
  <TooltipContent side="bottom">…</TooltipContent>
</Tooltip>`,
      },
    },
  },
});

/* ---------------------------------------------------------------
 * On an icon-only button
 * --------------------------------------------------------------- */

const TOOLBAR: { icon: IconName; label: string; tip: string }[] = [
  { icon: 'search', label: 'Search', tip: 'Searches product names and rooms.' },
  { icon: 'filter', label: 'Filters', tip: 'Opens the filters for this search.' },
  {
    icon: 'sliders-horizontal',
    label: 'Sort',
    tip: 'Sorts by how well the item fits the room you picked.',
  },
];

export const OnIconButton = meta.story({
  name: 'On an Icon-only Button',
  render: () => (
    <div style={{ padding: '96px 32px' }}>
      <TooltipProvider>
        <div
          role="group"
          aria-label="Search tools"
          style={{ display: 'flex', gap: '8px', inlineSize: 'fit-content' }}
        >
          {TOOLBAR.map(({ icon, label, tip }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  appearance="ghost"
                  size="md"
                  icon={icon}
                  aria-label={label}
                />
              </TooltipTrigger>
              <TooltipContent>{tip}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The button is named by `aria-label` — that name is what a screen reader reads, and what a keyboard user reaches with Tab. The tooltip then adds what the button does, which the icon alone cannot say. Nothing depends on the bubble being open: close it and every control is still named.',
      },
      source: {
        code: `<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="secondary" appearance="ghost" size="md" icon="filter" aria-label="Filters" />
  </TooltipTrigger>
  <TooltipContent>Opens the filters for this search.</TooltipContent>
</Tooltip>`,
      },
    },
  },
  play: async () => {
    await expect(page().getByRole('button', { name: 'Filters' })).toBeEnabled();
    await expect(page().queryByRole('tooltip')).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * On an Icon-only Button: interaction (test only)
 * --------------------------------------------------------------- */

export const OnIconButtonInteraction = OnIconButton.extend({
  name: 'On an Icon-only Button: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ userEvent }) => {
    await openAndLeave(userEvent, 'Filters', 'Opens the filters for this search.');
  },
});

/* ---------------------------------------------------------------
 * Long text
 * --------------------------------------------------------------- */

export const LongText = meta.story({
  name: 'Long Text (It Wraps at 240px)',
  render: () => (
    <div style={{ padding: '120px 32px', display: 'flex', justifyContent: 'center' }}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary" appearance="outline" size="md">
              Why this fits
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Sizes are measured with the doors open and the drawers pulled out, so nothing is blocked
            when everything is in use.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The bubble never grows past 240px, so the lines stay short enough to read in one glance. An explanation that needs more than that is not a tooltip: it goes in the page, or in a dialog.',
      },
    },
  },
  play: async () => {
    await expect(page().getByRole('button', { name: 'Why this fits' })).toBeEnabled();
    await expect(page().queryByRole('tooltip')).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Long Text (It Wraps at 240px): interaction (test only)
 * --------------------------------------------------------------- */

export const LongTextInteraction = LongText.extend({
  name: 'Long Text (It Wraps at 240px): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ userEvent }) => {
    await openAndLeave(userEvent, 'Why this fits', 'Sizes are measured with the doors open');
  },
});

/* ---------------------------------------------------------------
 * A disabled control (recipe)
 * --------------------------------------------------------------- */

export const DisabledControl = meta.story({
  name: 'A Disabled Control (No Tooltip)',
  render: () => (
    <div style={{ padding: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
      <Button variant="secondary" appearance="outline" size="md" disabled>
        Share room
      </Button>
      <Caption>Sharing opens once the room has an item in it.</Caption>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'A disabled control takes no pointer events, so a tooltip on it would never open — the reason would stay hidden from everyone, which is the opposite of why you wrote it. The reason goes next to the button instead, where it is read the first time. The same rule holds for anything that only looks disabled: if it can be hovered or focused, it can carry a tooltip.',
      },
      source: {
        code: `<Button variant="secondary" appearance="outline" size="md" disabled>
  Share room
</Button>

{/* The reason is in the page, not in a bubble. */}
<Caption>Sharing opens once the room has an item in it.</Caption>`,
      },
    },
  },
  play: async () => {
    await expect(page().getByRole('button', { name: 'Share room' })).toBeDisabled();
    await expect(page().getByText('Sharing opens once the room has an item in it.')).toBeVisible();
    await expect(page().queryByRole('tooltip')).not.toBeInTheDocument();
  },
});
