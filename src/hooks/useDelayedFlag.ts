'use client';

import { useEffect, useState } from 'react';

/**
 * True once `flag` has stayed true for `delayMs`, and false again as soon as it turns false. A
 * wait shorter than the delay never shows, so a quick change does not flash a placeholder.
 */
export function useDelayedFlag(flag: boolean, delayMs: number): boolean {
  const [hasWaited, setHasWaited] = useState(false);

  useEffect(() => {
    if (!flag) {
      return;
    }
    const timer = setTimeout(() => setHasWaited(true), delayMs);
    return () => {
      clearTimeout(timer);
      setHasWaited(false);
    };
  }, [flag, delayMs]);

  // The reset in the cleanup lands a render late: the flag itself turns the result off at once.
  return flag && hasWaited;
}
