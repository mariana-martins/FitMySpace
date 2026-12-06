import { useRouter, useSearchParams } from 'next/navigation';
import { RoomSchema } from '@/lib/schemas';
import { Room } from '@/types';

/**
 * Custom hook for managing search and filter state in the URL.
 * Handles updating query parameters for search text, room filters, and store filters.
 * Automatically resets pagination to page 1 when filters change.
 */
export function useSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  /**
   * Sets URL search parameters (null removes one) and pushes the new URL.
   * Resets to page 1 on any filter change (page 1 is implicit, matching usePagination).
   * Keeps the scroll position so the filters stay in view while results update.
   */
  const updateParams = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    params.delete('page');
    const queryString = params.toString();
    router.push(queryString ? `/?${queryString}` : '/', { scroll: false });
  };

  /**
   * Updates the search query parameter.
   * @param query - The search text
   */
  const handleSearch = (query: string) => {
    updateParams({ query: query || null });
  };

  /**
   * Sets the room and store filters together. The caller passes both, from the choice the person
   * last made, so a change made before the previous one reached the URL does not undo it.
   * @param filters - The room and the store id to filter by; null clears one
   */
  const setFilters = ({ room, store }: { room: Room | null; store: string | null }) => {
    updateParams({ room, store });
  };

  /**
   * Clears the search and both filters in one navigation, so the whole catalogue comes back.
   * The empty state's way out: the person does not have to find each control again.
   */
  const clearSearchAndFilters = () => {
    updateParams({ query: null, room: null, store: null });
  };

  const currentQuery = searchParams.get('query') || '';
  const parsedRoom = RoomSchema.safeParse(searchParams.get('room'));
  const currentRoom: Room | null = parsedRoom.success ? parsedRoom.data : null;
  const currentStore = searchParams.get('store');

  return {
    handleSearch,
    setFilters,
    clearSearchAndFilters,
    currentQuery,
    currentRoom,
    currentStore,
    searchParams,
  };
}
