'use client';

import {
  cancelStatusFocus,
  requestStatusFocus,
  useResultsError,
  useResultsStatus,
} from './SearchResultsRegion';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Button } from '@/components/design-system';
import { useEffect, useRef } from 'react';

const ERROR_TITLE = "We couldn't load the products";
const ERROR_DESCRIPTION =
  'Something went wrong on our side. Your search and filters are still here, so you can try again.';

/**
 * The failed state of the Results States pattern: the message goes to the alert the region keeps
 * mounted above the results, so it is read, and this fallback is only the way back.
 * `role="alert"` holds text and never a control, so the button stays outside it.
 */
function SearchResultsErrorFallback({ resetErrorBoundary }: FallbackProps) {
  // The alert carries the news; a leftover "Loading products…" would contradict it.
  useResultsStatus('');
  useResultsError(ERROR_TITLE, ERROR_DESCRIPTION);
  const retryRef = useRef<HTMLButtonElement>(null);

  // An action that asked for the status line failed instead ("Try again" again, a way out of the
  // empty state): its button is gone, so the focus comes to this one, and the request goes.
  useEffect(() => {
    if (cancelStatusFocus()) retryRef.current?.focus();
  }, []);

  // This button disappears with the failure, so the focus goes to the status line above the results.
  function retry() {
    requestStatusFocus();
    resetErrorBoundary();
  }

  return (
    <Button ref={retryRef} variant="error" appearance="outline" size="sm" onClick={retry}>
      Try again
    </Button>
  );
}

/**
 * Keeps a failed search inside the results area, so the search bar and filters stay usable.
 * "Try again" also clears the failed query, or useSuspenseQuery would rethrow the cached error.
 * Renders inside `SearchResultsRegion`, which carries the alert this fallback writes to.
 */
export function SearchResultsErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset: resetFailedQueries }) => (
        <ErrorBoundary FallbackComponent={SearchResultsErrorFallback} onReset={resetFailedQueries}>
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
