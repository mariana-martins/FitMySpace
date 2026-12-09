'use client';

import { QueryClientProvider, QueryErrorResetBoundary } from '@tanstack/react-query';
import { SearchPendingProvider } from '@/hooks/useSearchPending';
import { ErrorBoundary } from 'react-error-boundary';
import { getQueryClient } from '@/lib/react-query';
import { useEffect } from 'react';

function ErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: unknown;
  resetErrorBoundary: () => void;
}) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return (
    <div role="alert" className="p-4 border border-red-300 rounded-lg bg-red-50">
      <h2 className="text-lg font-semibold text-red-800 mb-2">Something went wrong</h2>
      <pre className="text-sm text-red-600 mb-4">{errorMessage}</pre>
      <button
        onClick={resetErrorBoundary}
        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
      >
        Try again
      </button>
    </div>
  );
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
