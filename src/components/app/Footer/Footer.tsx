import { Caption, Heading, Link, Text } from '@/components/design-system';
import { SearchLink } from '@/components/app/SearchLink';
import Image, { type StaticImageData } from 'next/image';
import container from '@/app/container.module.css';
import { ROOM_LABELS } from '@/lib/constants';
import brandMarkImport from '@/app/icon.svg';
import styles from './Footer.module.css';
import NextLink from 'next/link';

// Next.js types an SVG import as `any`, for SVGR's sake; here it is the static image it really is.
const brandMark = brandMarkImport as StaticImageData;

const TAGLINE = 'Discover the perfect home organization products across multiple stores.';

interface FooterLink {
  name: string;
  href: string;
}

interface FooterGroup {
  id: string;
  title: string;
  links: FooterLink[];
}

function toRoomLink([room, label]: [string, string]): FooterLink {
  return { name: label, href: `/?room=${room}` };
}

// Only pages the app has: a group for help or the legal pages joins when those pages exist.
const ROOMS_GROUP: FooterGroup = {
  id: 'footer-rooms',
  title: 'Shop by room',
  links: Object.entries(ROOM_LABELS).map(toRoomLink),
};

const DISCOVER_GROUP: FooterGroup = {
  id: 'footer-discover',
  title: 'Discover',
  links: [
    { name: 'All products', href: '/' },
    { name: 'Recent Arrivals', href: '/recent' },
    { name: 'About Us', href: '/about' },
  ],
};

// "All products" and the rooms open the search page, so they navigate the way a search does.
function isSearchPage(href: string): boolean {
  return href === '/' || href.startsWith('/?');
}

/** A named group of links. `twoColumns` splits a long one (the rooms) into two short columns. */
function FooterGroupNav({
  group,
  twoColumns = false,
}: {
  group: FooterGroup;
  twoColumns?: boolean;
}) {
  return (
    <nav aria-labelledby={group.id} className={styles.group}>
      <Heading id={group.id} level={2} size="xs">
        {group.title}
      </Heading>
      <ul className={twoColumns ? styles['room-links'] : styles.links}>
        {group.links.map((link) => (
          <li key={link.href}>
            <Link asChild appearance="standalone" size="sm">
              {isSearchPage(link.href) ? (
                <SearchLink href={link.href}>{link.name}</SearchLink>
              ) : (
                <NextLink href={link.href}>{link.name}</NextLink>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The site footer, as the Footer pattern composes it: the brand, a sitemap and the small print. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={container.container}>
        <div className={styles.sitemap}>
          <div className={styles.about}>
            {/* The brand as the header draws it: the mark and the name in the heading type, the
                hover underline under the name only. */}
            <span className={styles.brand}>
              <Link asChild appearance="standalone" animated={false}>
                <SearchLink href="/">
                  <Image src={brandMark} alt="" unoptimized className={styles['brand-mark']} />
                  Fit My Space
                </SearchLink>
              </Link>
            </span>
            <Text size="sm" className={styles.tagline}>
              {TAGLINE}
            </Text>
          </div>
          <FooterGroupNav group={ROOMS_GROUP} twoColumns />
          <FooterGroupNav group={DISCOVER_GROUP} />
        </div>
        <div className={styles['small-print']}>
          <Caption as="p" className={styles.disclaimer}>
            A portfolio project, not a real store: the products are not for sale, nothing can be
            ordered, and every product image is AI-generated.
          </Caption>
          <Caption as="p">
            © {new Date().getFullYear()} Fit My Space. A design and engineering showcase.
          </Caption>
        </div>
      </div>
    </footer>
  );
}
