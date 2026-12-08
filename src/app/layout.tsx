// The design system's tokens come first: globals.css and every component read them.
import { Navbar } from '@/components/organisms/Navbar';
import { Footer } from '@/components/organisms/Footer';
import '@/components/design-system/tokens/tokens.css';
import { SkipLink } from '@/components/design-system';
import styles from './layout.module.css';
import { Providers } from './providers';
import type { Metadata } from 'next';
import { SITE_URL } from '@/config';
import { dmSans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FitMySpace - Find Your Perfect Home Organization Products',
  description: 'Discover the perfect home organization products across multiple stores.',
  keywords: ['home organization', 'organizers', 'storage', 'home decor'],
  authors: [{ name: 'FitMySpace' }],
  openGraph: {
    title: 'FitMySpace - Find Your Perfect Home Organization Products',
    description: 'Discover the perfect home organization products across multiple stores.',
    type: 'website',
  },
  // X reads the Open Graph picture (src/app/opengraph-image.tsx); this asks it to show it large.
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /*
     * globals.css makes in-page jumps glide (`scroll-behavior: smooth`). This attribute tells
     * Next.js to switch that off while it moves between pages, so a new page opens at its top
     * at once instead of gliding there and stopping under the sticky header.
     */
    <html
      lang="en"
      suppressHydrationWarning
      className={dmSans.variable}
      data-scroll-behavior="smooth"
    >
      <body suppressHydrationWarning>
        <Providers>
          {/* The Page Layout pattern's frame lives here, as its "In the App" says: every page —
              including the not-found and error pages and the loading states — renders only its
              content inside it. */}
          <div className={styles.frame}>
            <SkipLink />
            <header className={styles.header}>
              <Navbar />
            </header>
            <main id="main-content" tabIndex={-1} className={styles.main}>
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
