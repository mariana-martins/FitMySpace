'use client';

import { useSearchPending } from '@/hooks/useSearchPending';
import { useRouter } from 'next/navigation';
import { type ComponentProps } from 'react';
import NextLink from 'next/link';

export type SearchLinkProps = Omit<ComponentProps<typeof NextLink>, 'href' | 'onNavigate'> & {
  href: string;
};

/**
 * A link to the search page (the brand, "All products", a room) that runs its navigation in the
 * shared search transition, like the search field and the filters: when it is followed from the
 * search page, the results there are busy and say they are updating until the new ones arrive.
 * `onNavigate` only runs for a client navigation, so a modified click still opens a new tab.
 */
export function SearchLink({ href, replace = false, scroll = true, ...props }: SearchLinkProps) {
  const router = useRouter();
  const { startSearch } = useSearchPending();

  function navigateInSearchTransition(event: { preventDefault: () => void }) {
    event.preventDefault();
    startSearch(() => {
      if (replace) router.replace(href, { scroll });
      else router.push(href, { scroll });
    });
  }

  return (
    <NextLink
      href={href}
      replace={replace}
      scroll={scroll}
      onNavigate={navigateInSearchTransition}
      {...props}
    />
  );
}
