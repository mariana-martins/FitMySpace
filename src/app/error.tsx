'use client';

import { Button, Caption, EmptyState, Link } from '@/components/design-system';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { useEffect } from 'react';
import NextLink from 'next/link';

/**
 * The Page Errors pattern's Something Went Wrong, inside the frame: a page that broke. It never
 * shows `error.message`, which may hold internal details; a server error's `digest` is the
 * reference people can quote to support.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const { reset: resetFailedQueries } = useQueryErrorResetBoundary();

  useEffect(() => {
    console.error(error);
  }, [error]);

  // useSuspenseQuery would rethrow the cached error unless the failed queries are cleared first.
  function handleTryAgain() {
    resetFailedQueries();
    retry();
  }

  return (
    <EmptyState
      title="Something went wrong on our side"
      headingLevel={1}
      icon="circle-alert"
      description="Nothing you did caused it. Try again, or come back in a few minutes."
    >
      <Button variant="primary" appearance="fill" size="md" onClick={handleTryAgain}>
        Try again
      </Button>
      <Link asChild appearance="standalone" size="md">
        <NextLink href="/">Go to the home page</NextLink>
      </Link>
      {error.digest && <Caption>Reference for support: {error.digest}</Caption>}
    </EmptyState>
  );
}
