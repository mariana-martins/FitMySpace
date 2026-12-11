import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../ui/AlertDialog';
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '../../ui/Toast';
import { expect, waitFor, within } from 'storybook/test';
import { Heading, Text } from '../../ui/Typography';
import type { FormEvent, ReactNode } from 'react';
import { EmptyState } from '../../ui/EmptyState';
import { TextField } from '../../ui/TextField';
import { List, ListItem } from '../../ui/List';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { Alert } from '../../ui/Alert';
import { formText } from '../../docs';
import { useState } from 'react';

/* ---------------------------------------------------------------
 * Choosing feedback (pattern)
 *
 * Its description is in ChoosingFeedback.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Guides/Choosing Feedback',
});

/** The frame of each situation: what is going on, then the screen it happens on. */
function Situation({ context, children }: { context: string; children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-lg)',
        width: '30rem',
        maxWidth: '100%',
      }}
    >
      <Text as="p" size="sm" style={{ margin: 0 }}>
        {context}
      </Text>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------
 * A value is wrong: field error
 * --------------------------------------------------------------- */

function WrongValue() {
  const [widthError, setWidthError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const width = Number(formText(new FormData(event.currentTarget), 'width'));
    setWidthError(width > 0 ? null : 'Enter a width above 0 cm.');
  }

  return (
    <Situation context="Someone measures their bathroom niche and types 0 for the width.">
      <form
        noValidate
        aria-label="Bathroom niche"
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 'var(--ds-semantic-spacing-gap-lg)',
        }}
      >
        <TextField
          name="width"
          label="Width"
          unit="cm"
          defaultValue="0"
          inputMode="decimal"
          {...(widthError ? { invalid: true, error: widthError } : { invalid: false })}
        />
        <Button variant="primary" appearance="fill" size="md" type="submit">
          Save the space
        </Button>
      </form>
    </Situation>
  );
}

/**
 * Press "Save the space". **Use a field error:** the message appears under the width, says how to
 * fix it, and is read when the field is reached. **Not a toast:** it would slide away from the
 * bottom corner before the reader found the field. **Not an alert at the top:** it would send them
 * searching for which field it meant.
 */
export const FieldError = meta.story({
  name: 'A Value Is Wrong: Field Error',
  render: WrongValue,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Width' })).not.toHaveAttribute(
      'aria-invalid',
    );
  },
});

export const FieldErrorInteraction = FieldError.extend({
  name: 'A Value Is Wrong: Field Error: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save the space' }));
    await expect(canvas.getByRole('textbox', { name: 'Width' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(canvas.getByText('Enter a width above 0 cm.')).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Something to know here: alert
 * --------------------------------------------------------------- */

/**
 * **Use an alert, in place:** it sits next to the thing it is about and stays as long as it is
 * true. **Not a toast:** the warning matters at the moment of buying, not for a few seconds after
 * the page opens. **Not a dialog:** nothing has to be decided yet, so nothing should stop the
 * reader.
 */
export const InlineAlert = meta.story({
  name: 'Something to Know Here: Alert',
  render: () => (
    <Situation context="A wardrobe is sold only for pickup, and it is too deep for most lifts.">
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-md)',
        }}
      >
        <Heading level={3} size="md" style={{ margin: 0 }}>
          Two-door oak wardrobe
        </Heading>
        <Alert variant="warning" title="Pickup only">
          At 98 cm deep it does not fit most lifts. Check the stairs before you buy.
        </Alert>
        <div>
          <Button variant="primary" appearance="fill" size="md">
            View at IKEA
          </Button>
        </div>
      </div>
    </Situation>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Pickup only');
  },
});

/* ---------------------------------------------------------------
 * An action finished: toast
 * --------------------------------------------------------------- */

function FinishedAction() {
  const [saved, setSaved] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <ToastProvider>
      <Situation context="Someone saves a room they just measured. The room list shows it at once.">
        <List appearance="outline" aria-label="Your rooms">
          <ListItem
            icon="bath"
            description={saved ? 'Saved' : '240 × 180 cm, not saved yet'}
            trailing={
              <Button
                variant="primary"
                appearance="fill"
                size="sm"
                disabled={saved}
                onClick={() => {
                  setSaved(true);
                  setToastOpen(true);
                }}
              >
                Save the room
              </Button>
            }
          >
            Bathroom
          </ListItem>
        </List>
      </Situation>

      <ToastViewport />
      <Toast open={toastOpen} onOpenChange={setToastOpen} variant="success">
        <ToastTitle>Room saved</ToastTitle>
        <ToastDescription>Bathroom is now in your list of rooms.</ToastDescription>
        <ToastClose />
      </Toast>
    </ToastProvider>
  );
}

/**
 * Press "Save the room". **Use a toast:** the row already says "Saved", so the toast only
 * confirms, out of the way, and is announced politely. **Not an alert:** it would stay on the page
 * long after the news is old. **Not a dialog:** an "OK" to press for something that went right is
 * a step for nothing. When a form stays on screen and nothing else shows the save, the answer
 * flips: an `Alert` (`success`) under its submit button, as in Form Validation.
 */
export const FinishedToast = meta.story({
  name: 'An Action Finished: Toast',
  render: FinishedAction,
  parameters: {
    docs: {
      story: { height: '320px' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Save the room' })).toBeEnabled();
  },
});

export const FinishedToastInteraction = FinishedToast.extend({
  name: 'An Action Finished: Toast: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save the room' }));
    await expect(canvas.getByText('Saved')).toBeVisible();
    await expect(await within(document.body).findByText('Room saved')).toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Nothing found: empty state
 * --------------------------------------------------------------- */

/**
 * **Use an empty state:** in the place of the results, it says what to try and offers one way
 * forward. **Not an error alert:** nothing broke, and a red box would say otherwise. **Not a
 * toast:** the empty grid would stay, with nothing to explain it.
 */
export const NothingFound = meta.story({
  name: 'Nothing Found: Empty State',
  render: () => (
    <Situation context="A search for “sofa” on a storage site finds nothing.">
      <EmptyState
        title="No products for “sofa”"
        headingLevel={3}
        description="Try a broader word, such as basket or shelf."
      >
        <Button variant="primary" appearance="fill" size="md">
          Show all products
        </Button>
      </EmptyState>
    </Situation>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'No products for “sofa”' })).toBeVisible();
  },
});

/* ---------------------------------------------------------------
 * Cannot be undone: alert dialog
 * --------------------------------------------------------------- */

/**
 * Press "Delete room". **Use an alert dialog:** the loss cannot be reversed, so it is worth one
 * question that cannot be walked away from — the focus starts on the safe answer, and clicking
 * outside does not dismiss it. **Not a plain `Dialog`:** a `Dialog` closes on its scrim, and a
 * reader who clicks past it never answered the question. **Not a toast with Undo:** there is no
 * Undo for twelve products gone with their room (when there is, see Remove with Undo). **Not an
 * alert:** a warning on the page does not stop the click that matters.
 */
export const CannotBeUndone = meta.story({
  name: 'Cannot Be Undone: Alert Dialog',
  render: () => (
    <Situation context="Deleting a room also removes the 12 products saved in it.">
      <AlertDialog>
        <List appearance="outline" aria-label="Your rooms">
          <ListItem
            icon="bed"
            description="12 saved products"
            trailing={
              <AlertDialogTrigger asChild>
                <Button variant="error" appearance="fill" size="sm">
                  Delete room
                </Button>
              </AlertDialogTrigger>
            }
          >
            Bedroom
          </ListItem>
        </List>
        <AlertDialogContent size="sm">
          <AlertDialogTitle>Delete “Bedroom”?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the 12 products saved in it. You cannot undo this.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="secondary" appearance="outline" size="md">
                Keep room
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="error" appearance="fill" size="md">
                Delete room
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Situation>
  ),
  parameters: {
    docs: {
      story: { height: '360px' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Delete room' })).toBeEnabled();
    await expect(within(document.body).queryByRole('alertdialog')).not.toBeInTheDocument();
  },
});

export const CannotBeUndoneInteraction = CannotBeUndone.extend({
  name: 'Cannot Be Undone: Alert Dialog: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Delete room' }));
    await expect(await page.findByRole('alertdialog')).toBeInTheDocument();
    await expect(page.getByRole('button', { name: 'Keep room' })).toHaveFocus();
    await userEvent.click(page.getByRole('button', { name: 'Keep room' }));
    await waitFor(() => expect(page.queryByRole('alertdialog')).not.toBeInTheDocument());
  },
});
