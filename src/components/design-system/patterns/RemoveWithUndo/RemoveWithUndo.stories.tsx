import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '../../ui/Toast';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { expect, waitFor, within } from 'storybook/test';
import { EmptyState } from '../../ui/EmptyState';
import { List, ListItem } from '../../ui/List';
import { Heading } from '../../ui/Typography';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';

/* ---------------------------------------------------------------
 * Remove with undo (pattern)
 *
 * Its description is in RemoveWithUndo.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Tasks/Remove with Undo',
});

const SAVED_ITEMS = ['Bamboo shower caddy', 'Oak wall shelf', 'Linen storage box', 'Woven basket'];

interface Removal {
  item: string;
  index: number;
}

function SavedList() {
  const [items, setItems] = useState(SAVED_ITEMS);
  const [lastRemoval, setLastRemoval] = useState<Removal | null>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  /* The item whose Remove button takes the focus after the next render; '' is the heading. */
  const focusAfterRender = useRef<string | null>(null);

  function registerButton(item: string) {
    return (button: HTMLButtonElement | null) => {
      if (button) removeButtons.current.set(item, button);
      else removeButtons.current.delete(item);
      if (button && focusAfterRender.current === item) {
        focusAfterRender.current = null;
        button.focus();
      }
    };
  }

  function remove(item: string) {
    const index = items.indexOf(item);
    const remaining = items.filter((savedItem) => savedItem !== item);
    const next = remaining[index] ?? remaining[index - 1];
    setItems(remaining);
    setLastRemoval({ item, index });
    setToastOpen(true);
    if (next) {
      removeButtons.current.get(next)?.focus();
    } else {
      headingRef.current?.focus();
    }
  }

  function undo() {
    if (!lastRemoval) return;
    const { item, index } = lastRemoval;
    setItems((current) => [...current.slice(0, index), item, ...current.slice(index)]);
    // The button comes back on the next render; its ref callback takes the focus then.
    focusAfterRender.current = item;
    setLastRemoval(null);
  }

  return (
    <ToastProvider>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-lg)',
          width: '26rem',
          maxWidth: '100%',
        }}
      >
        <Heading ref={headingRef} tabIndex={-1} level={2} size="sm" style={{ margin: 0 }}>
          Your saved products
        </Heading>

        {items.length > 0 ? (
          <List aria-label="Saved products">
            {items.map((item) => (
              <ListItem
                key={item}
                trailing={
                  <Button
                    ref={registerButton(item)}
                    variant="secondary"
                    appearance="outline"
                    size="sm"
                    onClick={() => remove(item)}
                  >
                    Remove<VisuallyHidden> {item}</VisuallyHidden>
                  </Button>
                }
              >
                {item}
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState
            title="Nothing saved yet"
            headingLevel={3}
            icon="star"
            description="Press Save on a product to keep it here."
          />
        )}
      </div>

      <ToastViewport />

      {lastRemoval && (
        <Toast
          key={lastRemoval.item}
          open={toastOpen}
          onOpenChange={setToastOpen}
          variant="success"
          type="background"
        >
          <ToastTitle>Removed from your list</ToastTitle>
          <ToastDescription>{lastRemoval.item}</ToastDescription>
          <ToastAction
            altText={`Undo removing ${lastRemoval.item} from your saved list`}
            onClick={undo}
          >
            Undo
          </ToastAction>
          <ToastClose />
        </Toast>
      )}
    </ToastProvider>
  );
}

/* ---------------------------------------------------------------
 * Remove with undo
 * --------------------------------------------------------------- */

/**
 * Remove "Oak wall shelf": it goes at once, the focus moves to "Remove Linen storage box", and a
 * toast offers Undo. Press Undo: the shelf comes back in its place, with the focus on its button.
 */
export const RemoveWithUndo = meta.story({
  name: 'Remove with Undo (A11y)',
  render: SavedList,
  parameters: {
    docs: {
      source: {
        code: `function remove(item) {
  const next = itemAfter(item) ?? itemBefore(item);
  removeItem.mutate(item); // optimistic
  showToast({ item, index });
  next ? focusRemoveButton(next) : headingRef.current?.focus();
}

<ListItem
  trailing={
    <Button variant="secondary" appearance="outline" size="sm" onClick={() => remove(item)}>
      Remove<VisuallyHidden> {item}</VisuallyHidden>
    </Button>
  }
>
  {item}
</ListItem>

<Toast key={lastRemoval.item} open={toastOpen} onOpenChange={setToastOpen} variant="success" type="background">
  <ToastTitle>Removed from your list</ToastTitle>
  <ToastDescription>{lastRemoval.item}</ToastDescription>
  <ToastAction altText={\`Undo removing \${lastRemoval.item} from your saved list\`} onClick={undo}>
    Undo
  </ToastAction>
  <ToastClose />
</Toast>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Your saved products' })).toBeVisible();
    await expect(canvas.getAllByRole('button', { name: /^Remove / })).toHaveLength(4);
    await expect(canvas.getByRole('button', { name: 'Remove Oak wall shelf' })).toBeEnabled();
  },
});

/* ---------------------------------------------------------------
 * Remove with Undo (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const RemoveWithUndoInteraction = RemoveWithUndo.extend({
  name: 'Remove with Undo (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Oak wall shelf' }));
    // The toast repeats the name, so check the list itself: its Remove button is gone.
    await expect(
      canvas.queryByRole('button', { name: 'Remove Oak wall shelf' }),
    ).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Remove Linen storage box' })).toHaveFocus();

    await userEvent.click(await page.findByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Remove Oak wall shelf' })).toHaveFocus(),
    );
    const restored = canvas.getByRole('button', { name: 'Remove Oak wall shelf' });
    const savedList = restored.closest('ul');
    await expect(savedList?.children[1]).toHaveTextContent('Oak wall shelf');
  },
});
