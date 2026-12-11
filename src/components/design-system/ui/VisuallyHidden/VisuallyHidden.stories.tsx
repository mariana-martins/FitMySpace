import { VisuallyHidden } from './VisuallyHidden.docs';
import preview from '#.storybook/preview';
import { TextField } from '../TextField';
import { expect } from 'storybook/test';
import { Caption } from '../Typography';
import type { ReactNode } from 'react';
import { Button } from '../Button';
import { Link } from '../Link';

/* ---------------------------------------------------------------
 * VisuallyHidden (documentation only)
 *
 * The design system does not wrap this one: components and apps use
 * Radix's `VisuallyHidden` from `@radix-ui/react-visually-hidden`
 * directly. This page explains when and how; its description lives
 * in the JSDoc of `VisuallyHidden.docs.tsx`.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Components/Utilities/VisuallyHidden',
  component: VisuallyHidden,
  tags: ['autodocs'],
});

/** What is seen above, what a screen reader hears below. */
function SeenAndHeard({ heard, children }: { heard: string; children: ReactNode }) {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}
    >
      {children}
      <Caption>A screen reader hears: {heard}</Caption>
    </div>
  );
}

/* ---------------------------------------------------------------
 * Default: a name that needs its row
 * --------------------------------------------------------------- */

/**
 * A "Remove" button in a list row. Sighted people see which row it is in; a screen reader listing
 * the buttons would hear "Remove, Remove, Remove" without the hidden name. The visible word stays
 * first.
 */
export const Default = meta.story({
  render: () => (
    <SeenAndHeard heard="“Remove Oak wall shelf, button”">
      <Button variant="secondary" appearance="outline" size="sm">
        Remove<VisuallyHidden> Oak wall shelf</VisuallyHidden>
      </Button>
    </SeenAndHeard>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Button variant="secondary" appearance="outline" size="sm">
  Remove<VisuallyHidden> {product.name}</VisuallyHidden>
</Button>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Remove Oak wall shelf' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * A prefix the colour gives
 * --------------------------------------------------------------- */

/**
 * The red text and the icon say "this is an error" to the eye. `TextField` adds a hidden "Error: "
 * before the message, so the field's description says it in words.
 */
export const ErrorPrefix = meta.story({
  name: 'A Prefix the Colour Gives',
  render: () => (
    <SeenAndHeard heard="“Width, edit text, invalid entry, Error: Enter a width above 0 cm.”">
      <div style={{ width: '20rem', maxWidth: '100%' }}>
        <TextField
          label="Width"
          unit="cm"
          defaultValue="0"
          invalid
          error="Enter a width above 0 cm."
        />
      </div>
    </SeenAndHeard>
  ),
  parameters: {
    docs: {
      source: {
        code: `<span id={errorId}>
  <VisuallyHidden>Error: </VisuallyHidden>
  {error}
</span>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Width' })).toHaveAccessibleDescription(
      /Error: Enter a width above 0 cm\./,
    );
  },
});

/* ---------------------------------------------------------------
 * What the arrow means
 * --------------------------------------------------------------- */

/**
 * The arrow tells the eye the link leaves the site. `Link` with `opensInNewTab` hides the arrow
 * from screen readers and says " (opens in a new tab)" instead.
 */
export const NewTab = meta.story({
  name: 'What the Arrow Means',
  render: () => (
    <SeenAndHeard heard="“View at IKEA (opens in a new tab), link”">
      <Link href="#ikea" opensInNewTab>
        View at IKEA
      </Link>
    </SeenAndHeard>
  ),
  parameters: {
    docs: {
      source: {
        code: `<ArrowIcon aria-hidden="true" />
<VisuallyHidden> (opens in a new tab)</VisuallyHidden>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'View at IKEA (opens in a new tab)' }),
    ).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * A status nobody needs to see
 * --------------------------------------------------------------- */

/**
 * Grey placeholders tell the eye that products are coming. A hidden status region tells the screen
 * reader, and is updated when they arrive ("16 products"). It stays on the page between messages,
 * so each change is read.
 */
export const LiveStatus = meta.story({
  name: 'A Status Nobody Needs to See',
  render: () => (
    <SeenAndHeard heard="“Loading products…”, read as soon as it changes">
      <div style={{ display: 'flex', gap: '0.5rem' }} aria-hidden="true">
        {['first', 'second', 'third'].map((placeholder) => (
          <span
            key={placeholder}
            style={{
              inlineSize: '64px',
              blockSize: '64px',
              borderRadius: 'var(--ds-semantic-radii-surface-md)',
              backgroundColor: 'var(--ds-semantic-colour-background-default-hover)',
            }}
          />
        ))}
      </div>
      <VisuallyHidden role="status">Loading products…</VisuallyHidden>
    </SeenAndHeard>
  ),
  parameters: {
    docs: {
      source: {
        code: `<VisuallyHidden role="status">{isPending ? 'Loading products…' : \`\${count} products\`}</VisuallyHidden>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading products…');
  },
});
