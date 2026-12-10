import { Room } from '@/types';

/** Products per page on search results. Shared by server prefetch and client query keys. */
export const ITEMS_PER_PAGE = 12;

/** Products on the Recent Arrivals page. Its loading state shows as many placeholders. */
export const RECENT_PRODUCTS_COUNT = 8;

/**
 * How long a search keeps the old products on screen before it swaps them for placeholder cards.
 * Most searches answer sooner, so they go straight from the old products to the new ones.
 */
export const RESULTS_PLACEHOLDER_DELAY_MS = 400;

export const ROOM_LABELS: Record<Room, string> = {
  [Room.KITCHEN]: 'Kitchen',
  [Room.PANTRY]: 'Pantry',
  [Room.BATHROOM]: 'Bathroom',
  [Room.CLOSET]: 'Closet',
  [Room.OFFICE]: 'Office',
  [Room.LIVING_ROOM]: 'Living Room',
  [Room.BEDROOM]: 'Bedroom',
  [Room.GARAGE]: 'Garage',
  [Room.LAUNDRY]: 'Laundry',
};
