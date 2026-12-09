'use client';

import { createContext, useContext, useMemo, useTransition, type ReactNode } from 'react';

interface SearchPendingValue {
  /** True while a search navigation is in flight, from the click until the new results commit. */
  isPending: boolean;
  /** Runs a search navigation inside the shared transition, so the results mark themselves busy. */
  startSearch: (action: () => void) => void;
}

// Outside the provider nothing is pending and a navigation runs at once, so a component stays
// testable on its own.
const SearchPendingContext = createContext<SearchPendingValue>({
  isPending: false,
  startSearch: (action) => action(),
});

/**
 * The search page's shared "a search is loading" state. Every trigger — the search field, the
 * filters, the page links and "Go to page N" — runs its navigation inside the same transition, so
 * the results area can mark itself busy and say it is updating from the click on, while React
 * holds the old products on screen until the new ones arrive.
 */
export function SearchPendingProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();
  const value = useMemo(
    () => ({ isPending, startSearch: startTransition }),
    [isPending, startTransition],
  );

  return <SearchPendingContext value={value}>{children}</SearchPendingContext>;
}

/** The pending search state: `isPending` marks the results busy, `startSearch` navigates in the shared transition. */
export function useSearchPending(): SearchPendingValue {
  return useContext(SearchPendingContext);
}
