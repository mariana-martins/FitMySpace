import preview from '#.storybook/preview';
import { figmaDesign } from '../../docs';
import { expect } from 'storybook/test';
import { Label, Caption } from './';

const meta = preview.meta({
  title: 'Design System/Components/Typography/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: { design: figmaDesign('38:345') },
});

export const Default = meta.story({
  args: {
    children: 'Field Label',
    size: 'md',
  },
  argTypes: {
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Typography scale variant.',
    },
  },
  play: async ({ canvas }) => {
    const label = canvas.getByText('Field Label');
    await expect(label.tagName).toBe('SPAN');
  },
});

export const AllSizes = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <Label size="lg">Label Large — 1rem / 500</Label>
      <Label size="md">Label Medium — 0.875rem / 500</Label>
      <Label size="sm">Label Small — 0.75rem / 500</Label>
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Label size="lg">Label Large</Label>\n<Label size="md">Label Medium</Label>\n<Label size="sm">Label Small</Label>`,
      },
    },
  },
});

export const FormExample = meta.story({
  name: 'Form Example (A11y)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <Label as="label" htmlFor="email-demo" size="md">
        Email Address
      </Label>
      <input
        id="email-demo"
        type="email"
        placeholder="you@example.com"
        aria-describedby="email-hint"
        style={{
          padding: '0.5rem 0.75rem',
          border: '1px solid var(--ds-semantic-colour-border-default-base)',
          borderRadius: 'var(--ds-semantic-radii-interactive-sm)',
          font: 'var(--ds-semantic-typography-body-md-shorthand)',
        }}
      />
      <Caption id="email-hint">We will never share your email with anyone.</Caption>
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Label as="label" htmlFor="email-input">Email Address</Label>\n<input id="email-input" type="email" />`,
      },
    },
  },
  play: async ({ canvas }) => {
    const label = canvas.getByText('Email Address');
    await expect(label.tagName).toBe('LABEL');
    await expect(label).toHaveAttribute('for', 'email-demo');

    const input = canvas.getByLabelText('Email Address');
    await expect(input).toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Form Example (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const FormExampleInteraction = FormExample.extend({
  name: 'Form Example (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const label = canvas.getByText('Email Address');
    await expect(label.tagName).toBe('LABEL');
    await expect(label).toHaveAttribute('for', 'email-demo');

    const input = canvas.getByLabelText('Email Address');
    await expect(input).toBeInTheDocument();
    await userEvent.click(label);
    await expect(input).toHaveFocus();
  },
});
