/*
 * The focus requests travel outside React: an action that disappears with its state (a page link,
 * "Try again", the empty state's way out) asks for the status line to take the focus once the next
 * summary is on it, and by then the line belongs to a render that has not happened yet — or the
 * request is taken back by a failure in its place.
 */

// Set by an action that disappears with its state, read once the next summary is on the status line.
let focusStatusOnNextSummary = false;

export function requestStatusFocus(): void {
  focusStatusOnNextSummary = true;
}

/**
 * Takes a pending request and clears it, returning whether there was one. The status line takes it
 * with the next summary; a failure in its place takes it too, so the request does not wait for a
 * later search typed in the field and pull the focus out of it.
 */
export function takeStatusFocusRequest(): boolean {
  const wasRequested = focusStatusOnNextSummary;
  focusStatusOnNextSummary = false;
  return wasRequested;
}

/** Whether a request is waiting, without taking it: the line can hold the focus until it comes. */
export function hasStatusFocusRequest(): boolean {
  return focusStatusOnNextSummary;
}
