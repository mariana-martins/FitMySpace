'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { requestStatusFocus, takeStatusFocusRequest } from './statusFocus';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Alert, Button } from '@/components/design-system';
import styles from './SearchResults.module.css';

const ERROR_TITLE = "We couldn't load the products";
const ERROR_DESCRIPTION =
  'Something went wrong on our side. Your search and filters are still here, so you can try again.';

interface ResultsError {
  title: string;
  description: string;
}

// null while no request has failed: the alert has nothing to say.
const ReportErrorContext = createContext<(error: ResultsError | null) => void>(() => {});

/**
 * Puts the failed request on the boundary's alert while the caller is mounted. The message goes
 * there and not inside the caller, because the caller is the fallback: it only exists once the
 * request already failed, and its own live region would arrive too late to be read.
 */
function useResultsError(title: string, description: string): void {
  const reportError = useContext(ReportErrorContext);

  useEffect(() => {
    reportError({ title, description });
    return () => reportError(null);
  }, [reportError, title, description]);
}

/**
 * The failed state of the Results States pattern: the message goes to the alert above the
 * results, so it is read, and this fallback is only the way back. `role="alert"` holds text and
 * never a control, so the button stays outside it.
 */
function SearchResultsErrorFallback({ resetErrorBoundary }: FallbackProps) {
  useResultsError(ERROR_TITLE, ERROR_DESCRIPTION);
  const retryRef = useRef<HTMLButtonElement>(null);

  // An action that asked for the status line failed instead ("Try again" again, a way out of the
  // empty state): its button is gone, so the focus comes to this one, and the request goes.
  useEffect(() => {
    if (takeStatusFocusRequest()) retryRef.current?.focus();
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
 * Keeps a failed search inside the results area, so the search bar and filters stay usable, and
 * carries the alert the fallback writes to: a live region inserted already filled is often not
 * read, so the alert is on the page from the start and empty until something is wrong.
 *
 * `resetKeys` is the search key: a new search made under a failure resets the boundary the way the
 * old `key` remount did, without dropping the results that are on screen. "Try again" also clears
 * the failed query, or useSuspenseQuery would rethrow the cached error.
 */
export function SearchResultsErrorBoundary({
  children,
  resetKeys,
}: {
  children: React.ReactNode;
  resetKeys: unknown[];
}) {
  const [error, setError] = useState<ResultsError | null>(null);

  return (
    <QueryErrorResetBoundary>
      {({ reset: resetFailedQueries }) => (
        <ReportErrorContext value={setError}>
          <Alert
            variant="error"
            live="assertive"
            headingLevel={3}
            className={styles.error}
            title={error?.title}
          >
            {error?.description}
          </Alert>
          <ErrorBoundary
            FallbackComponent={SearchResultsErrorFallback}
            onReset={resetFailedQueries}
            resetKeys={resetKeys}
          >
            {children}
          </ErrorBoundary>
        </ReportErrorContext>
      )}
    </QueryErrorResetBoundary>
  );
}
