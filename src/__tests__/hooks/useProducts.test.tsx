import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { productKeys, useCachedSearchState } from '@/hooks/useProducts';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Room, type SearchParams } from '@/types';
import { type ReactNode } from 'react';

describe('productKeys', () => {
  describe('all', () => {
    it('returns base key', () => {
      expect(productKeys.all).toEqual(['products']);
    });
  });

  describe('lists', () => {
    it('returns list base key', () => {
      expect(productKeys.lists()).toEqual(['products', 'list']);
    });
  });

  describe('list', () => {
    it('includes filters in key', () => {
      const filters = { query: 'test', room: Room.KITCHEN };
      expect(productKeys.list(filters)).toEqual(['products', 'list', filters]);
    });

    it('creates unique keys for different filters', () => {
      const filters1 = { query: 'test1' };
      const filters2 = { query: 'test2' };
      expect(productKeys.list(filters1)).not.toEqual(productKeys.list(filters2));
    });
  });

  describe('details', () => {
    it('returns detail base key', () => {
      expect(productKeys.details()).toEqual(['products', 'detail']);
    });
  });

  describe('detail', () => {
    it('includes product ID in key', () => {
      expect(productKeys.detail('123')).toEqual(['products', 'detail', '123']);
    });
  });

  describe('recent', () => {
    it('includes limit in key', () => {
      expect(productKeys.recent(8)).toEqual(['products', 'recent', 8]);
    });
  });
});

describe('useCachedSearchState', () => {
  const kitchen = { room: Room.KITCHEN, page: 1, limit: 12 };
  const kitchenResults = { products: [], total: 4, page: 1, limit: 12 };

  function renderWithClient(filters: SearchParams) {
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const hook = renderHook(() => useCachedSearchState(filters), { wrapper });
    return { ...hook, queryClient };
  }

  it('makes no request and leaves the cache as it was', () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { result, queryClient } = renderWithClient(kitchen);

    expect(result.current).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
    // A query added here would be hydrated late and fetched again by SearchResults.
    expect(
      queryClient.getQueryCache().find({ queryKey: productKeys.list(kitchen) }),
    ).toBeUndefined();
    fetchSpy.mockRestore();
  });

  it('follows the results another component puts in the cache', async () => {
    const { result, queryClient } = renderWithClient(kitchen);

    await act(async () => {
      queryClient.setQueryData(productKeys.list(kitchen), kitchenResults);
    });

    await waitFor(() => expect(result.current?.data?.total).toBe(4));
    expect(result.current?.status).toBe('success');
  });
});
