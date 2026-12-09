'use client';

// The design system's tokens come first: globals.css and every component read them.
import '@/components/design-system/tokens/tokens.css';
import { FrameError } from './frame-error';
import { useEffect } from 'react';
import { dmSans } from './fonts';
import './globals.css';

/*
 * Replaces the root layout when the layout itself fails, where app/error.tsx cannot reach, since an
 * error boundary never wraps the layout above it. A failure inside the providers (the Navbar, the
 * Footer) is caught by their own boundary first, which shows the same `FrameError`. This page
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
        <FrameError onRetry={retry} />
      </body>
    </html>
  );
}
