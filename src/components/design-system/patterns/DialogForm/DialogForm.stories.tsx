import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '../../ui/Dialog';
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '../../ui/Toast';
import { expect, waitFor, within } from 'storybook/test';
import { TextField } from '../../ui/TextField';
import { List, ListItem } from '../../ui/List';
import { Heading } from '../../ui/Typography';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { formText } from '../../docs';

/* ---------------------------------------------------------------
 * Dialog form (pattern)
 *
 * Its description is in DialogForm.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Tasks/Dialog Form',
  parameters: {
    docs: {
      story: { height: '420px' },
    },
  },
});

const NAME_MISSING = 'Enter a name for the room, such as Study.';

function AddRoomDialog() {
  const [rooms, setRooms] = useState(['Bathroom', 'Bedroom']);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const [addedRoom, setAddedRoom] = useState('');
  const justSaved = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  function handleOpenChange(isOpen: boolean) {
    setDialogOpen(isOpen);
    if (isOpen) setNameError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const roomName = formText(new FormData(event.currentTarget), 'room-name').trim();
    if (!roomName) {
      setNameError(NAME_MISSING);
      nameInputRef.current?.focus();
      return;
    }
    setRooms((currentRooms) => [...currentRooms, roomName]);
    setAddedRoom(roomName);
    justSaved.current = true;
    setDialogOpen(false);
  }

  /* Runs once the dialog is gone and focus is back on the trigger: the page is no longer
     hidden from assistive technology, so the toast can be heard. */
  function handleCloseAutoFocus() {
    if (!justSaved.current) return;
    justSaved.current = false;
    setToastOpen(true);
  }

  return (
    <ToastProvider>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-lg)',
          width: '24rem',
          maxWidth: '100%',
        }}
      >
        <Heading level={2} size="sm" style={{ margin: 0 }}>
          Your rooms
        </Heading>
        <List size="sm" aria-label="Your rooms">
          {rooms.map((room) => (
            <ListItem key={room} icon="home">
              {room}
            </ListItem>
          ))}
        </List>

        <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button variant="primary" appearance="fill" size="md" style={{ alignSelf: 'start' }}>
              Add room
            </Button>
          </DialogTrigger>

          <DialogContent initialFocus="first" onCloseAutoFocus={handleCloseAutoFocus}>
            <DialogTitle>Add a room</DialogTitle>
            <DialogDescription>Name it after how you use it, not after its size.</DialogDescription>

            <form noValidate onSubmit={handleSubmit}>
              <DialogBody>
                <TextField
                  ref={nameInputRef}
                  label="Room name"
                  name="room-name"
                  hint="Up to 40 characters."
                  maxLength={40}
                  required
                  {...(nameError ? { invalid: true, error: nameError } : { invalid: false })}
                />
              </DialogBody>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary" appearance="outline" size="md">
                    Cancel
                  </Button>
                </DialogClose>
                <Button variant="primary" appearance="fill" size="md" type="submit">
                  Save room
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <ToastViewport />

      <Toast open={toastOpen} onOpenChange={setToastOpen} variant="success">
        <ToastTitle>Room added</ToastTitle>
        <ToastDescription>{addedRoom} is now in your list of rooms.</ToastDescription>
        <ToastClose />
      </Toast>
    </ToastProvider>
  );
}

/* ---------------------------------------------------------------
 * Dialog form
 * --------------------------------------------------------------- */

/**
 * Press "Add room" and save with the field empty to see the error inside the dialog. Then name the
 * room and save: the dialog closes, the focus returns to "Add room", the room joins the list, and
 * the toast slides in.
 */
export const DialogForm = meta.story({
  name: 'Dialog Form (A11y)',
  render: AddRoomDialog,
  parameters: {
    docs: {
      source: {
        code: `const justSaved = useRef(false);

function handleSubmit(event) {
  event.preventDefault();
  if (!roomName) {
    setNameError('Enter a name for the room, such as Study.');
    nameInputRef.current?.focus();
    return;
  }
  saveRoom.mutate(roomName, {
    onSuccess: () => {
      justSaved.current = true;
      setDialogOpen(false);
    },
  });
}

<Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
  <DialogTrigger asChild>
    <Button variant="primary" appearance="fill" size="md">Add room</Button>
  </DialogTrigger>

  <DialogContent
    initialFocus="first"
    onCloseAutoFocus={() => {
      // The dialog is gone and focus is back: now the toast can be heard.
      if (justSaved.current) showToast({ variant: 'success', title: 'Room added' });
      justSaved.current = false;
    }}
  >
    <DialogTitle>Add a room</DialogTitle>
    <form noValidate onSubmit={handleSubmit}>
      <DialogBody>
        <TextField
          ref={nameInputRef}
          label="Room name"
          name="room-name"
          required
          {...(nameError ? { invalid: true, error: nameError } : { invalid: false })}
        />
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary" appearance="outline" size="md">Cancel</Button>
        </DialogClose>
        <Button variant="primary" appearance="fill" size="md" type="submit">Save room</Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add room' })).toBeEnabled();
    await expect(within(document.body).queryByRole('dialog')).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Dialog Form (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const DialogFormInteraction = DialogForm.extend({
  name: 'Dialog Form (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Add room' });
    await userEvent.click(trigger);

    const field = await page.findByRole('textbox', { name: 'Room name' });
    await expect(field).toHaveFocus();
    await userEvent.click(page.getByRole('button', { name: 'Save room' }));
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveFocus();
    await expect(page.getByRole('dialog')).toBeInTheDocument();

    await userEvent.type(field, 'Study{Enter}');
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByText('Study')).toBeInTheDocument();
    await expect(await page.findByText('Room added')).toBeInTheDocument();
  },
});
