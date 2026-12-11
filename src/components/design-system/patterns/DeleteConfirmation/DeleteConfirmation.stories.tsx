import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '../../ui/AlertDialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { expect, waitFor, within } from 'storybook/test';
import { Heading, Text } from '../../ui/Typography';
import { EmptyState } from '../../ui/EmptyState';
import { List, ListItem } from '../../ui/List';
import type { IconName } from '../../ui/Icon';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';

/* ---------------------------------------------------------------
 * Delete confirmation (pattern)
 *
 * Its description is in DeleteConfirmation.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Tasks/Delete Confirmation',
});

const ROOMS: { name: string; items: number; icon: IconName }[] = [
  { name: 'Bathroom', items: 4, icon: 'bath' },
  { name: 'Bedroom', items: 12, icon: 'bed' },
  { name: 'Kitchen', items: 7, icon: 'cooking-pot' },
];

function RoomList() {
  const [rooms, setRooms] = useState(ROOMS);
  // The room stays set while the dialog closes, so the title does not empty during its exit.
  const [roomToDelete, setRoomToDelete] = useState<(typeof ROOMS)[number] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [lastDeleted, setLastDeleted] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const deleteButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusAfterDelete = useRef<string | null>(null);

  function deleteRoom() {
    if (!roomToDelete) return;
    const index = rooms.findIndex((room) => room.name === roomToDelete.name);
    const remainingRooms = rooms.filter((room) => room.name !== roomToDelete.name);
    // The next room takes the place of the deleted one; at the end of the list, the previous one.
    const nextRoom = remainingRooms[index] ?? remainingRooms[index - 1];
    focusAfterDelete.current = nextRoom?.name ?? '';
    setRooms(remainingRooms);
    setLastDeleted(`${roomToDelete.name} deleted.`);
    setDialogOpen(false);
  }

  /* One dialog serves every Delete button, so there is no `AlertDialogTrigger` for Radix to
     return the focus to: this does it. Cancel goes back to the button that opened the dialog;
     after a delete that button is gone, so the focus goes to the next room, or the heading. */
  function handleCloseAutoFocus(event: Event) {
    event.preventDefault();
    const deletedTarget = focusAfterDelete.current;
    focusAfterDelete.current = null;
    if (deletedTarget === null) {
      if (roomToDelete) deleteButtons.current.get(roomToDelete.name)?.focus();
      return;
    }
    (deletedTarget ? deleteButtons.current.get(deletedTarget) : headingRef.current)?.focus();
  }

  return (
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
        Your rooms
      </Heading>

      {rooms.length > 0 ? (
        <List aria-label="Your rooms">
          {rooms.map((room) => (
            <ListItem
              key={room.name}
              icon={room.icon}
              description={`${room.items} saved items`}
              trailing={
                <Button
                  ref={(button) => {
                    if (button) deleteButtons.current.set(room.name, button);
                    else deleteButtons.current.delete(room.name);
                  }}
                  variant="error"
                  appearance="outline"
                  size="sm"
                  onClick={() => {
                    setRoomToDelete(room);
                    setDialogOpen(true);
                  }}
                >
                  Delete<VisuallyHidden> {room.name}</VisuallyHidden>
                </Button>
              }
            >
              {room.name}
            </ListItem>
          ))}
        </List>
      ) : (
        <EmptyState
          title="No rooms yet"
          headingLevel={3}
          description="Add a room to see only the products that fit it."
        />
      )}

      <Text as="p" size="sm" role="status" style={{ margin: 0, minBlockSize: '1lh' }}>
        {lastDeleted}
      </Text>

      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent size="sm" onCloseAutoFocus={handleCloseAutoFocus}>
          <AlertDialogTitle>Delete “{roomToDelete?.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes {roomToDelete?.items} saved items from the room. The items themselves stay
            in your list.
          </AlertDialogDescription>

          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="secondary" appearance="outline" size="md">
                Keep room
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="error" appearance="fill" size="md" onClick={deleteRoom}>
                Delete room
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ---------------------------------------------------------------
 * Delete confirmation
 * --------------------------------------------------------------- */

/**
 * Delete "Bedroom" with the keyboard: after the confirmation, the focus is on "Delete Kitchen",
 * the next room, and the status line says what went. Delete every room to reach the empty state,
 * with the focus on the heading.
 */
export const DeleteConfirmation = meta.story({
  name: 'Delete Confirmation (A11y)',
  render: RoomList,
  parameters: {
    docs: {
      source: {
        code: `<Button
  ref={registerDeleteButton(room.name)}
  variant="error"
  appearance="outline"
  size="sm"
  onClick={() => openConfirmation(room)}
>
  Delete<VisuallyHidden> {room.name}</VisuallyHidden>
</Button>

<AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
  <AlertDialogContent
    size="sm"
    onCloseAutoFocus={(event) => {
      // No AlertDialogTrigger to return to: focus the opener on Cancel, the next room after a delete.
      event.preventDefault();
      focusOpenerOrNextRoom();
    }}
  >
    <AlertDialogTitle>Delete “{roomToDelete.name}”?</AlertDialogTitle>
    <AlertDialogDescription>This removes {roomToDelete.items} saved items from the room.</AlertDialogDescription>
    <AlertDialogFooter>
      <AlertDialogCancel asChild>
        <Button variant="secondary" appearance="outline" size="md">Keep room</Button>
      </AlertDialogCancel>
      <AlertDialogAction asChild>
        <Button variant="error" appearance="fill" size="md" onClick={deleteRoom}>Delete room</Button>
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Delete Bedroom' })).toBeEnabled();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
});

/* ---------------------------------------------------------------
 * Delete Confirmation (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const DeleteConfirmationInteraction = DeleteConfirmation.extend({
  name: 'Delete Confirmation (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);

    // Cancel: the focus goes back to the button that opened the dialog.
    const deleteBedroom = canvas.getByRole('button', { name: 'Delete Bedroom' });
    await userEvent.click(deleteBedroom);
    await expect(await page.findByRole('alertdialog')).toBeInTheDocument();
    // The focus starts on the answer that changes nothing, not on the destructive one.
    await expect(page.getByRole('button', { name: 'Keep room' })).toHaveFocus();
    await userEvent.click(page.getByRole('button', { name: 'Keep room' }));
    await waitFor(() => expect(page.queryByRole('alertdialog')).not.toBeInTheDocument());
    await expect(deleteBedroom).toHaveFocus();

    // Delete: the focus moves to the next room's button.
    await userEvent.click(deleteBedroom);
    await userEvent.click(await page.findByRole('button', { name: 'Delete room' }));
    await waitFor(() => expect(page.queryByRole('alertdialog')).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: 'Delete Kitchen' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('Bedroom deleted.');

    // The last room: the focus moves back to the one before it.
    await userEvent.click(canvas.getByRole('button', { name: 'Delete Kitchen' }));
    await userEvent.click(await page.findByRole('button', { name: 'Delete room' }));
    await waitFor(() => expect(page.queryByRole('alertdialog')).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: 'Delete Bathroom' })).toHaveFocus();
  },
});
