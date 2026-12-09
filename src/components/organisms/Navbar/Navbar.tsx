'use client';

import {
  Button,
  Link,
  List,
  ListItem,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/design-system';
import { useCloseOnWideScreen } from '@/hooks/useCloseOnWideScreen';
import { SearchLink } from '@/components/organisms/SearchLink';
import Image, { type StaticImageData } from 'next/image';
import { usePathname } from 'next/navigation';
import brandMarkImport from '@/app/icon.svg';
import styles from './Navbar.module.css';
import NextLink from 'next/link';
import { useState } from 'react';

// Next.js types an SVG import as `any`, for SVGR's sake; here it is the static image it really is.
const brandMark = brandMarkImport as StaticImageData;

const navigation = [
  { name: 'Recent Arrivals', href: '/recent', icon: 'sparkles' },
  { name: 'About Us', href: '/about', icon: 'info' },
] as const;

const barStyles =
  'w-full h-16 sm:h-20 max-w-7xl mx-auto flex items-center justify-between px-6 sm:px-10 lg:px-20 xl:px-24 gap-4';

export function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Closing on link click also covers links to the current page, where no navigation happens
  const closeMenu = () => setIsMenuOpen(false);
  useCloseOnWideScreen(isMenuOpen, closeMenu);

  return (
    <div className={styles.band}>
      <div className={barStyles}>
        {/* The brand leads the bar: the mark (the favicon's drawing) and the name in the heading
            type, which the link takes from this wrapper. No sliding underline: it would run under
            the mark too, so the hover underline sits under the name only. */}
        <span className={styles.brand}>
          <Link asChild appearance="standalone" animated={false}>
            <SearchLink href="/" aria-label="Fit My Space Home">
              <Image src={brandMark} alt="" unoptimized className={styles['brand-mark']} />
              Fit My Space
            </SearchLink>
          </Link>
        </span>

        {/* Both layouts render on the server and a media query switches between them, as the
            Site Header pattern asks: the row of links on wide screens, the menu behind a button
            on a phone. */}
        <nav aria-label="Main navigation" className="hidden md:flex">
          <ul className="flex items-center gap-6">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    asChild
                    appearance="standalone"
                    size="lg"
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <NextLink href={item.href}>{item.name}</NextLink>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* The phone menu: the same navigation as rows of a list, in a sheet from the edge the
            button sits on, as the Site Header pattern composes it. The sheet owns the focus trap, Escape, the
            scroll lock and the focus return. */}
        <div className="md:hidden">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="secondary"
                appearance="ghost"
                size="md"
                icon="menu"
                aria-label="Open the menu"
              />
            </SheetTrigger>
            <SheetContent side="end" size="sm" initialFocus="title" closeLabel="Close the menu">
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription>Where to go on Fit My Space.</SheetDescription>
              <SheetBody>
                <nav aria-label="Main navigation">
                  <List size="sm">
                    {navigation.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <ListItem key={item.name} icon={item.icon}>
                          <Link
                            asChild
                            appearance="standalone"
                            stretched
                            aria-current={isActive ? 'page' : undefined}
                          >
                            <NextLink href={item.href} onClick={closeMenu}>
                              {item.name}
                            </NextLink>
                          </Link>
                        </ListItem>
                      );
                    })}
                  </List>
                </nav>
              </SheetBody>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
