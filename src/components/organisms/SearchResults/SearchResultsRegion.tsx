'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Text } from '@/components/design-system';
import styles from './SearchResults.module.css';

const LOADING_STATUS = 'Loading products…';

// null while nothing has reported: the results are still loading.
type ReportStatus = (status: string | null) => void;

const ReportStatusContext = createContext<ReportStatus>(() => {});

// Set by a page link, read once the new page's summary is on the status line.
let focusStatusOnNextSummary = false;

export function requestStatusFocus(): void {
  focusStatusOnNextSummary = true;
}

/**
 * The results area of the Results States pattern. The status line lives above the keyed boundary
 * in page.tsx, so it stays on the page across searches and every change to its text is announced.
 */
export function SearchResultsRegion({ children }: { children: React.ReactNode }) {
  // Reports come from effects, so the server HTML says loading until hydration (migration plan, "Known gap").
  const [status, setStatus] = useState<string | null>(null);
  const statusRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (status !== null && focusStatusOnNextSummary) {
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
        <Text ref={statusRef} tabIndex={-1} role="status" className={styles.summary}>
          {status ?? LOADING_STATUS}
        </Text>
        {/* Busy wraps the results only: inside a busy subtree a screen reader may hold the status back. */}
        <div aria-busy={status === null}>
          <ReportStatusContext value={setStatus}>{children}</ReportStatusContext>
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
