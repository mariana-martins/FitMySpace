import { definePreview } from '@storybook/nextjs-vite';
import type { CSSProperties } from 'react';

/* Design System tokens (CSS custom properties) */
import '../src/components/design-system/tokens/tokens.css';

/* App global base styles */
import '../src/app/globals.css';

/* DM Sans, the same next/font files the app loads (docs/adr/0002) */
import storybookAddonPseudoStates from 'storybook-addon-pseudo-states';
import addonDocs from '@storybook/addon-docs';
import addonA11y from '@storybook/addon-a11y';
import { dmSans } from '../src/app/fonts';

// On <html>, not on a decorator's wrapper: overlays portal to <body> and must see the variable too.
document.documentElement.classList.add(dmSans.variable);

/*
 * Every story sits in the middle of its canvas, on both axes. The decorator centres it
 * rather than `layout: 'centered'`, because Storybook's centred layout shrinks the root to
 * its content, and a story that should fill the width (a product grid) would collapse to
 * one column. Here the box spans the canvas: a narrow story is centred in it, and a story
 * that asks for `width: 100%` gets the whole width. On its own page (story view) the box is
 * as tall as the window, minus the canvas padding; on a docs page it follows its content.
 * Pages that fill the frame (Introduction, Foundation, Patterns overview) set
 * `layout: 'fullscreen'` and are left alone.
 */
const STORY_CANVAS_PADDING = '2rem';

function centredCanvasStyle(viewMode: string): CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: viewMode === 'story' ? `calc(100vh - ${STORY_CANVAS_PADDING})` : undefined,
  };
}

export default definePreview({
  decorators: [
    (Story, context) => {
      const fillsTheFrame = context.parameters.layout === 'fullscreen';

      return (
        <div
          style={{
            color: 'var(--ds-semantic-colour-text-default-base)',
            ...(fillsTheFrame ? {} : centredCanvasStyle(context.viewMode)),
          }}
        >
          <Story />
        </div>
      );
    },
  ],

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'error',
    },

    docs: {
      // The patterns' MDX docs pages list their stories with `<Stories />`, which keeps the
      // `!autodocs` ones when the file has no `autodocs` tag (and an attached MDX page forbids it).
      // The test-only copies are also `!dev`, so this keeps them off every docs page.
      stories: { filter: (story: { tags?: string[] }) => story.tags?.includes('dev') ?? true },
    },
  },
  addons: [addonA11y(), addonDocs(), storybookAddonPseudoStates()],
});
