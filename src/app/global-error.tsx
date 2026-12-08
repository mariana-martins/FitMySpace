'use client';

// The design system's tokens come first: globals.css and every component read them.
import { Button, Heading, Text } from '@/components/design-system';
import '@/components/design-system/tokens/tokens.css';
import styles from './global-error.module.css';
import { useEffect } from 'react';
import { dmSans } from './fonts';
import './globals.css';

/*
 * Replaces the root layout when the layout itself fails — the Navbar, the Footer or the providers
 * — where app/error.tsx cannot reach, since an error boundary never wraps the layout above it. It
 * brings its own document, tokens, styles and font, and no frame: the frame is what failed.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    // The same smooth-scroll switch as the root layout's <html>, for the same globals.css
    <html lang="en" className={dmSans.variable} data-scroll-behavior="smooth">
      <body>
        <title>Something went wrong - FitMySpace</title>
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
            <Button onClick={retry}>Try again</Button>
            <Button asChild variant="secondary" appearance="outline">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load on
                  purpose: the root layout just failed, so the app must start again from scratch */}
              <a href="/">Go to the home page</a>
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
