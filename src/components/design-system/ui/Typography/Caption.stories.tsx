import preview from '#.storybook/preview';
import { figmaDesign } from '../../docs';
import { expect } from 'storybook/test';
import { Caption } from './';

const meta = preview.meta({
  title: 'Design System/Components/Typography/Caption',
  component: Caption,
  tags: ['autodocs'],
  parameters: { design: figmaDesign('38:346') },
});

export const Default = meta.story({
  args: {
    children: 'Last updated 3 hours ago',
  },
  argTypes: {
    as: {
      control: { type: 'select' },
      options: ['span', 'p'],
      description: 'Rendered HTML element.',
    },
  },
  play: async ({ canvas }) => {
    const caption = canvas.getByText('Last updated 3 hours ago');
    await expect(caption.tagName).toBe('SPAN');
  },
});
