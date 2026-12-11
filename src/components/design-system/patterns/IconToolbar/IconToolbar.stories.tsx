import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../ui/Tooltip';
import { expect, within } from 'storybook/test';
import type { IconName } from '../../ui/Icon';
import type { KeyboardEvent } from 'react';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';

/* ---------------------------------------------------------------
 * Icon toolbar (pattern)
 *
 * Its description is in IconToolbar.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Icon Toolbar',
});

interface Tool {
  label: string;
  tip: string;
  icon: IconName;
  toggle?: boolean;
}

const TOOLS: Tool[] = [
  { label: 'Filters', tip: 'Filters: rooms, stores and price', icon: 'sliders-horizontal' },
  { label: 'Sort', tip: 'Sort: relevance or price', icon: 'arrow-up-down' },
  {
    label: 'Show only what fits',
    tip: 'Show only what fits your saved spaces',
    icon: 'ruler',
    toggle: true,
  },
  { label: 'Reset', tip: 'Reset: clear every filter', icon: 'rotate-ccw' },
];

function ResultsToolbar() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [onlyWhatFits, setOnlyWhatFits] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function moveTo(index: number) {
    const next = (index + TOOLS.length) % TOOLS.length;
    setActiveIndex(next);
    buttons.current[next]?.focus();
  }

  /* The W3C toolbar keys: arrows move and wrap, Home and End jump to the ends. */
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowRight: activeIndex + 1,
      ArrowLeft: activeIndex - 1,
      Home: 0,
      End: TOOLS.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    moveTo(moves[event.key]);
  }

  return (
    <TooltipProvider>
      <div
        role="toolbar"
        aria-label="Results tools"
        onKeyDown={handleKeyDown}
        style={{
          display: 'flex',
          gap: 'var(--ds-semantic-spacing-gap-sm)',
          inlineSize: 'fit-content',
        }}
      >
        {TOOLS.map((tool, index) => (
          <Tooltip key={tool.label}>
            <TooltipTrigger asChild>
              <Button
                ref={(button) => {
                  buttons.current[index] = button;
                }}
                variant="secondary"
                appearance={tool.toggle && onlyWhatFits ? 'fill' : 'ghost'}
                size="md"
                icon={tool.icon}
                aria-label={tool.label}
                aria-pressed={tool.toggle ? onlyWhatFits : undefined}
                tabIndex={index === activeIndex ? 0 : -1}
                onFocus={() => setActiveIndex(index)}
                onClick={tool.toggle ? () => setOnlyWhatFits((isOn) => !isOn) : undefined}
              />
            </TooltipTrigger>
            <TooltipContent>{tool.tip}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

/* ---------------------------------------------------------------
 * Icon toolbar
 * --------------------------------------------------------------- */

/**
 * Tab into the toolbar, then use the arrow keys: each button shows its tooltip as it takes the
 * focus, and Tab leaves the row in one step. The ruler is a toggle.
 */
export const IconToolbar = meta.story({
  name: 'Icon Toolbar (A11y)',
  render: ResultsToolbar,
  parameters: {
    docs: {
      source: {
        code: `<div role="toolbar" aria-label="Results tools" onKeyDown={moveWithArrows}>
  {tools.map((tool, index) => (
    <Tooltip key={tool.label}>
      <TooltipTrigger asChild>
        <Button
          variant="secondary"
          appearance="ghost"
          size="md"
          icon={tool.icon}
          aria-label={tool.label}
          aria-pressed={tool.toggle ? isOn : undefined}
          tabIndex={index === activeIndex ? 0 : -1}
          onFocus={() => setActiveIndex(index)}
        />
      </TooltipTrigger>
      <TooltipContent>{tool.tip}</TooltipContent>
    </Tooltip>
  ))}
</div>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Results tools' });
    const buttons = within(toolbar).getAllByRole('button');
    await expect(buttons).toHaveLength(4);
    // One tab stop for the whole row.
    await expect(buttons.filter((button) => button.tabIndex === 0)).toHaveLength(1);
  },
});

/* ---------------------------------------------------------------
 * Icon Toolbar (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const IconToolbarInteraction = IconToolbar.extend({
  name: 'Icon Toolbar (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Filters' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    const fits = canvas.getByRole('button', { name: 'Show only what fits' });
    await expect(fits).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(fits).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: 'Reset' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Filters' })).toHaveFocus();
    await expect(canvas.getByRole('button', { name: 'Reset' })).toHaveAttribute('tabindex', '-1');
  },
});
