import preview from '#.storybook/preview';
import { figmaDesign } from '../../docs';
import { expect } from 'storybook/test';
import { Text } from './';

const meta = preview.meta({
  title: 'Design System/Components/Typography/Text',
  component: Text,
  tags: ['autodocs'],
  parameters: { design: figmaDesign('38:338') },
});

export const Default = meta.story({
  args: {
    children:
      'Organising your space should feel natural, not overwhelming. FitMySpace helps you find the right place for everything — one room at a time.',
    as: 'p',
    size: 'md',
  },
  argTypes: {
    as: {
      control: { type: 'select' },
      options: ['p', 'span'],
      description: 'Rendered HTML element.',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Typography scale variant.',
    },
  },
  play: async ({ canvas }) => {
    const text = canvas.getByText(/Organising your space/);
    await expect(text.tagName).toBe('P');
  },
});

export const AllSizes = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <Text size="lg">Body Large — 1.125rem / 400</Text>
      <Text size="md">Body Medium — 1rem / 400</Text>
      <Text size="sm">Body Small — 0.875rem / 400</Text>
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Text size="lg">Body Large</Text>\n<Text size="md">Body Medium</Text>\n<Text size="sm">Body Small</Text>`,
      },
    },
  },
});
