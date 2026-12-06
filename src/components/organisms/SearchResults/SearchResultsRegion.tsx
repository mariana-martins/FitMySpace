'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Text } from '@/components/design-system';
import styles from './SearchResults.module.css';

const LOADING_STATUS = 'Loading products…';

// null while nothing has reported: the results are still loading.
type ReportStatus = (status: string | null) => void;

const ReportStatusContext = createContext<ReportStatus>(() => {});

interface ResultsError {
  title: string;
  description: string;
}

// null while no request has failed: the alert has nothing to say.
type ReportError = (error: ResultsError | null) => void;

const ReportErrorContext = createContext<ReportError>(() => {});

// Set by an action that disappears with its state (a page link, "Try again", the empty state's way
// out), read once the next summary is on the status line, or taken back by a failure in its place.
let focusStatusOnNextSummary = false;

export function requestStatusFocus(): void {
  focusStatusOnNextSummary = true;
}

/**
 * Takes back a pending request, for a request that failed instead of bringing a summary. Without
 * this the request would wait for the next summary, and a later search typed in the field would
 * pull the focus out of it. Returns whether one was pending, so the caller can take the focus.
 */
export function cancelStatusFocus(): boolean {
  const wasRequested = focusStatusOnNextSummary;
  focusStatusOnNextSummary = false;
  return wasRequested;
}

/**
 * The results area of the Results States pattern. Both live regions — the status line and the
 * error alert — live above the keyed boundary in page.tsx, so they stay on the page across
 * searches and every change to their text is read.
 */
export function SearchResultsRegion({ children }: { children: React.ReactNode }) {
  // Reports come from effects, so the server HTML says loading until hydration (migration plan, "Known gap").
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<ResultsError | null>(null);
  const statusRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // An empty line says nothing: a report that would only move the focus to it is left alone.
    if (status !== null && status !== '' && focusStatusOnNextSummary) {
      focusStatusOnNextSummary = false;
      statusRef.current?.focus();
    }
  }, [status]);

  return (
    <section aria-labelledby="search-results-heading">
      <h2 id="search-results-heading" className="sr-only">
        Search results
      </h2>
      <div className={styles.results}>
        <div className={styles.status}>
          <Text ref={statusRef} tabIndex={-1} role="status" className={styles.summary}>
            {status ?? LOADING_STATUS}
          </Text>
        </div>

        {/* Kept mounted with nothing to say: a live region inserted already filled is often not announced. */}
        <Alert
          variant="error"
          live="assertive"
          headingLevel={3}
          className={styles.error}
          title={error?.title}
        >
          {error?.description}
        </Alert>

        {/* Busy wraps the results only: inside a busy subtree a screen reader may hold the status back. */}
        <div aria-busy={status === null}>
          <ReportStatusContext value={setStatus}>
            <ReportErrorContext value={setError}>{children}</ReportErrorContext>
          </ReportStatusContext>
        </div>
      </div>
    </section>
  );
}

/** Puts `status` on the region's status line while the caller is mounted; "" leaves it empty. */
export function useResultsStatus(status: string): void {
  const reportStatus = useContext(ReportStatusContext);

  useEffect(() => {
    reportStatus(status);
    return () => reportStatus(null);
  }, [reportStatus, status]);
}

/**
 * Puts the failed request on the region's alert while the caller is mounted. The message goes
 * there and not inside the caller, because the caller is the fallback: it only exists once the
 * request already failed, and its own live region would arrive too late to be read.
 */
export function useResultsError(title: string, description: string): void {
  const reportError = useContext(ReportErrorContext);

  useEffect(() => {
    reportError({ title, description });
    return () => reportError(null);
  }, [reportError, title, description]);
}
