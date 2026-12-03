import { renderHook, act } from '@testing-library/react';
import { useSearch } from '@/hooks/useSearch';
import { Room } from '@/types';

// Mock Next.js navigation
const mockPush = jest.fn();
const mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useSearchParams: () => mockSearchParams,
}));

describe('useSearch', () => {
  beforeEach(() => {
    mockPush.mockClear();
    // Reset search params
    mockSearchParams.delete('query');
    mockSearchParams.delete('room');
    mockSearchParams.delete('store');
    mockSearchParams.delete('page');
  });

  describe('handleSearch', () => {
    it('updates query param and keeps scroll position', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.handleSearch('organizers');
      });

      expect(mockPush).toHaveBeenCalledWith('/?query=organizers', { scroll: false });
    });

    it('removes query param when empty string', () => {
      mockSearchParams.set('query', 'old-query');
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.handleSearch('');
      });

      expect(mockPush).toHaveBeenCalledWith('/', { scroll: false });
    });

    it('drops the current page so results restart from page 1', () => {
      mockSearchParams.set('page', '3');
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.handleSearch('bins');
      });

      expect(mockPush).toHaveBeenCalledWith('/?query=bins', { scroll: false });
    });
  });

  describe('setFilters', () => {
    it('sets the room and the store', () => {
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setFilters({ room: Room.KITCHEN, store: '1' });
      });

      expect(mockPush).toHaveBeenCalledWith('/?room=kitchen&store=1', { scroll: false });
    });

    it('clears a filter given null, keeping the query and dropping the page', () => {
      mockSearchParams.set('query', 'bins');
      mockSearchParams.set('room', Room.KITCHEN);
      mockSearchParams.set('store', '1');
      mockSearchParams.set('page', '3');
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setFilters({ room: null, store: '1' });
      });

      expect(mockPush).toHaveBeenCalledWith('/?query=bins&store=1', { scroll: false });
    });

    it('takes both filters from the caller, not from the URL', () => {
      // The URL still has the kitchen, but the caller already moved to the pantry.
      mockSearchParams.set('room', Room.KITCHEN);
      const { result } = renderHook(() => useSearch());

      act(() => {
        result.current.setFilters({ room: Room.PANTRY, store: '2' });
      });

      expect(mockPush).toHaveBeenCalledWith('/?room=pantry&store=2', { scroll: false });
    });
  });

  describe('current values', () => {
    it('returns currentQuery from search params', () => {
      mockSearchParams.set('query', 'test-query');
      const { result } = renderHook(() => useSearch());

      expect(result.current.currentQuery).toBe('test-query');
    });

    it('returns empty string for missing query', () => {
      const { result } = renderHook(() => useSearch());
      expect(result.current.currentQuery).toBe('');
    });

    it('returns currentRoom from search params', () => {
      mockSearchParams.set('room', Room.BATHROOM);
      const { result } = renderHook(() => useSearch());

      expect(result.current.currentRoom).toBe(Room.BATHROOM);
    });

    it('returns null for missing room', () => {
      const { result } = renderHook(() => useSearch());
      expect(result.current.currentRoom).toBeNull();
    });

    it('returns null for an unknown room', () => {
      mockSearchParams.set('room', 'spaceship');
      const { result } = renderHook(() => useSearch());

      expect(result.current.currentRoom).toBeNull();
    });

    it('returns currentStore from search params', () => {
      mockSearchParams.set('store', '2');
      const { result } = renderHook(() => useSearch());

      expect(result.current.currentStore).toBe('2');
    });

    it('returns null for missing store', () => {
      const { result } = renderHook(() => useSearch());
      expect(result.current.currentStore).toBeNull();
    });
  });
});
