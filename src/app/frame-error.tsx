'use client';

import { Button, Heading, Text } from '@/components/design-system';
import styles from './frame-error.module.css';

/**
 * The page for a failed frame: what went wrong and two ways out, centred in the window, with no
 * header or footer, since those are what failed. Drawn once for both places that catch it: the
 * providers' boundary (the Navbar, the Footer) and `global-error.tsx` (the root layout itself).
 * The error's own message stays out of it: it may hold internal details.
 */
export function FrameError({ onRetry }: { onRetry: () => void }) {
  return (
    <main className={styles.page}>
      <div role="alert" className={styles.message}>
        <Heading level={1} size="lg">
          Something went wrong
        </Heading>
        <Text className={styles.detail}>
          The page could not load. Try again, or start over from the home page.
        </Text>
      </div>
      <div className={styles.actions}>
        <Button onClick={onRetry}>Try again</Button>
        <Button asChild variant="secondary" appearance="outline">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load on
              purpose: the frame just failed, so the app must start again from scratch */}
          <a href="/">Go to the home page</a>
        </Button>
      </div>
    </main>
  );
}
