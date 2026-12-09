'use client';

import { QueryClientProvider, QueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { SearchPendingProvider } from '@/hooks/useSearchPending';
import { getQueryClient } from '@/lib/react-query';
import { FrameError } from './frame-error';
import { useEffect } from 'react';

// It replaces the whole frame (the Navbar and the Footer fail here), so it is the frame-failed page.
function ErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return <FrameError onRetry={resetErrorBoundary} />;
}

function MSWProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Only initialize MSW in development, browser environment, AND on localhost
    // This allows real API routes to work when accessing from other devices on the network
    if (
      typeof window === 'undefined' ||
      process.env.NODE_ENV !== 'development' ||
      !window.location.hostname.includes('localhost')
    ) {
      return;
    }

    // Initialize MSW asynchronously without blocking render
    import('@/mocks/browser')
      .then(({ worker }) => {
        worker
          .start({
            onUnhandledFrame: 'bypass',
            quiet: true, // Reduce console logs
          })
          .catch(() => {
            // Silently fail - app will work without mocks
          });
      })
      .catch(() => {
        // Silently fail - app will work without mocks
      });
  }, []);

  // Always render children immediately - don't wait for MSW
  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  // No useState here: on the server this must be a fresh client per request,
  // and in the browser getQueryClient() already returns a stable singleton.
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {/* "Try again" must also clear failed queries, or useSuspenseQuery rethrows the cached error */}
      <QueryErrorResetBoundary>
        {({ reset: resetFailedQueries }) => (
          <ErrorBoundary FallbackComponent={ErrorFallback} onReset={resetFailedQueries}>
            <MSWProvider>
              {/* Above the header and the footer: their links to the search page share it too. */}
              <SearchPendingProvider>{children}</SearchPendingProvider>
            </MSWProvider>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </QueryClientProvider>
  );
}
