import { expect, within } from 'storybook/test';
import preview from '#.storybook/preview';
import { Caption } from './';

const meta = preview.meta({
  title: 'Design System/Components/Typography/Caption',
  component: Caption,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "The `Caption` component is designed for small, supplementary information that provides extra context without competing for the user's primary attention.\n\n" +
          'By default, it renders as an inline `<span>` so it can easily sit inside or alongside other text elements (like timestamps or tiny metadata). If you need it to behave as a standalone block of text, you can use the `as="p"` prop. It naturally adopts a subtle colour to enforce proper visual hierarchy.\n\n' +
          'The values behind the caption style (font size, weight, line height, letter spacing) are on the [Foundation / Typography](?path=/story/design-system-foundation-typography--type-scale) page.',
      },
    },
  },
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const caption = canvas.getByText('Last updated 3 hours ago');
    await expect(caption.tagName).toBe('SPAN');
  },
});
