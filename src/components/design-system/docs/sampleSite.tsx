'use client';

import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '../ui/Sheet';
import { Caption, Heading, Text } from '../ui/Typography';
import { List, ListItem } from '../ui/List';
import type { MouseEvent } from 'react';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';
import { useState } from 'react';

/* ---------------------------------------------------------------
 * Sample site (Storybook docs helper)
 *
 * The header and the footer of FitMySpace, as the Site Header and
 * Footer patterns build them and the app's Navbar and Footer draw
 * them, so the Page Layout pattern can show a whole page without
 * copying them. Links point at fragments and only
 * change which page is current. Not part of the public design system
 * API.
 * --------------------------------------------------------------- */

export const SAMPLE_NAVIGATION = [
  { name: 'Recent Arrivals', href: '#recent', icon: 'sparkles' },
  { name: 'About Us', href: '#about', icon: 'info' },
] as const;

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '1.5rem',
  width: '100%',
  boxSizing: 'border-box',
  paddingBlock: 'var(--ds-semantic-spacing-inset-md)',
  borderBlockEnd:
    'var(--ds-semantic-border-width-default) solid var(--ds-semantic-colour-border-disabled)',
} as const;

/*
 * The app's mark, the drawing of its favicon. Storybook serves it at favicon.svg (see
 * .storybook/main.ts); the path is relative so it also resolves under the GitHub Pages sub-path.
 */
const BRAND_MARK_URL = 'favicon.svg';

/**
 * The brand: the mark beside the name, in the heading type the link takes from this wrapper. No
 * sliding underline, which would run under the mark: the hover underline sits under the name.
 */
function Brand() {
  return (
    <span
      style={{
        flexShrink: 0,
        font: 'var(--ds-semantic-typography-heading-sm-shorthand)',
        letterSpacing: 'var(--ds-semantic-typography-heading-sm-letter-spacing)',
      }}
    >
      <Link href="#home" appearance="standalone" animated={false}>
        {/* A plain img: next/image wants a path from the root, which breaks under the Pages
            sub-path, and its loading work means nothing in a Storybook sample. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BRAND_MARK_URL}
          alt=""
          style={{
            display: 'inline-block',
            width: 'var(--ds-semantic-size-brand-mark)',
            height: 'var(--ds-semantic-size-brand-mark)',
            marginInlineEnd: 'var(--ds-semantic-spacing-gap-md)',
            verticalAlign: 'middle',
          }}
        />
        Fit My Space
      </Link>
    </span>
  );
}

export interface SampleSiteHeaderProps {
  /** `wide` shows the links in a row; `narrow` puts them behind a menu button, as on a phone. */
  layout: 'wide' | 'narrow';
}

/** The site header: the brand and the main navigation, as the app's Navbar draws them. */
export function SampleSiteHeader({ layout }: SampleSiteHeaderProps) {
  const [currentHref, setCurrentHref] = useState<string>(SAMPLE_NAVIGATION[0].href);
  const [menuOpen, setMenuOpen] = useState(false);

  function goTo(href: string) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      setCurrentHref(href);
      setMenuOpen(false);
    };
  }

  if (layout === 'wide') {
    return (
      <header style={headerStyle}>
        <Brand />
        <nav aria-label="Main navigation">
          <ul style={{ display: 'flex', gap: '1.5rem', margin: 0, padding: 0, listStyle: 'none' }}>
            {SAMPLE_NAVIGATION.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  appearance="standalone"
                  size="lg"
                  aria-current={item.href === currentHref ? 'page' : undefined}
                  onClick={goTo(item.href)}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    );
  }

  return (
    <header style={headerStyle}>
      <Brand />
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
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
                {SAMPLE_NAVIGATION.map((item) => (
                  <ListItem key={item.href} icon={item.icon}>
                    <Link
                      href={item.href}
                      appearance="standalone"
                      stretched
                      aria-current={item.href === currentHref ? 'page' : undefined}
                      onClick={goTo(item.href)}
                    >
                      {item.name}
                    </Link>
                  </ListItem>
                ))}
              </List>
            </nav>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </header>
  );
}

const SAMPLE_ROOMS = [
  'Kitchen',
  'Pantry',
  'Bathroom',
  'Closet',
  'Office',
  'Living Room',
  'Bedroom',
  'Garage',
  'Laundry',
];

const FOOTER_GROUPS = [
  // Nine rooms would make one long column: two short ones read as a list of places.
  { id: 'footer-rooms', title: 'Shop by room', links: SAMPLE_ROOMS, twoColumns: true },
  {
    id: 'footer-discover',
    title: 'Discover',
    links: ['All products', 'Recent Arrivals', 'About Us'],
    twoColumns: false,
  },
];

const footerLinkListStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-semantic-spacing-gap-md)',
  margin: 0,
  padding: 0,
  listStyle: 'none',
} as const;

const roomLinkListStyle = {
  ...footerLinkListStyle,
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  columnGap: 'var(--ds-semantic-spacing-gap-xl)',
} as const;

export interface SampleFooterProps {
  /** `wide` puts the brand and the two groups in one row; `narrow` stacks them, as on a phone. */
  layout?: 'wide' | 'narrow';
}

/** The site footer: the brand, a sitemap of named groups of links, then the small print. */
export function SampleFooter({ layout = 'wide' }: SampleFooterProps) {
  const wide = layout === 'wide';

  return (
    <footer
      style={{
        width: '100%',
        boxSizing: 'border-box',
        paddingBlock: wide
          ? 'var(--ds-semantic-spacing-section-lg) var(--ds-semantic-spacing-section-sm)'
          : 'var(--ds-semantic-spacing-section-md) var(--ds-semantic-spacing-section-sm)',
        borderBlockStart:
          'var(--ds-semantic-border-width-default) solid var(--ds-semantic-colour-border-disabled)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: wide ? 'minmax(0, 2fr) minmax(0, 2fr) minmax(0, 1fr)' : '1fr',
          gap: wide
            ? 'var(--ds-semantic-spacing-section-sm) var(--ds-semantic-spacing-section-md)'
            : 'var(--ds-semantic-spacing-section-sm) var(--ds-semantic-spacing-gap-xl)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-semantic-spacing-gap-lg)',
          }}
        >
          <Brand />
          <Text size="sm" style={{ color: 'var(--ds-semantic-colour-text-subtle-base)' }}>
            Discover the perfect home organization products across multiple stores.
          </Text>
        </div>
        {FOOTER_GROUPS.map((group) => (
          <nav
            key={group.id}
            aria-labelledby={group.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--ds-semantic-spacing-gap-lg)',
            }}
          >
            <Heading id={group.id} level={2} size="xs">
              {group.title}
            </Heading>
            <ul style={group.twoColumns ? roomLinkListStyle : footerLinkListStyle}>
              {group.links.map((link) => (
                <li key={link}>
                  <Link
                    href={`#${link.toLowerCase().replaceAll(' ', '-')}`}
                    appearance="standalone"
                    size="sm"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-semantic-spacing-gap-sm)',
          marginBlockStart: 'var(--ds-semantic-spacing-section-md)',
          paddingBlockStart: 'var(--ds-semantic-spacing-section-sm)',
          borderBlockStart:
            'var(--ds-semantic-border-width-default) solid var(--ds-semantic-colour-border-disabled)',
          color: 'var(--ds-semantic-colour-text-subtle-base)',
        }}
      >
        <Caption as="p">
          A portfolio project, not a real store: the products are not for sale, nothing can be
          ordered, and every product image is AI-generated.
        </Caption>
        <Caption as="p">© 2026 Fit My Space. A design and engineering showcase.</Caption>
      </div>
    </footer>
  );
}
