'use client';

import { useEffect, useEffectEvent } from 'react';

// semantic.breakpoint.md: where the phone layout gives way to the wide one.
const WIDE_SCREEN_QUERY = '(width >= 768px)';

/**
 * Closes a phone-only overlay once the screen grows into the wide layout (a tablet turned on its
 * side). The overlay lives in a portal, so the media query that hides its trigger leaves it open:
 * a second copy of what the wide layout already shows, with no button to return the focus to.
 */
export function useCloseOnWideScreen(isOpen: boolean, close: () => void) {
  const onWideScreen = useEffectEvent(close);

  useEffect(() => {
    if (!isOpen) return;

    const wideScreen = window.matchMedia(WIDE_SCREEN_QUERY);
    if (wideScreen.matches) {
      onWideScreen();
      return;
    }

    function closeWhenWide(event: MediaQueryListEvent) {
      if (event.matches) onWideScreen();
    }

    wideScreen.addEventListener('change', closeWhenWide);
    return () => wideScreen.removeEventListener('change', closeWhenWide);
  }, [isOpen]);
}
