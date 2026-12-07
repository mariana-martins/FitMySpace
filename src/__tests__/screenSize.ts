/*
 * jsdom has no matchMedia. jest.setup.js installs this one before every test: the screen starts
 * as a phone, and `growScreen` turns it into a wide screen the way a rotated tablet does, telling
 * every listener.
 */
type ScreenSizeListener = (event: MediaQueryListEvent) => void;

let isWideScreen = false;
const screenSizeListeners = new Set<ScreenSizeListener>();

export function installMatchMedia() {
  isWideScreen = false;
  screenSizeListeners.clear();
  window.matchMedia = jest.fn((query: string) => ({
    get matches() {
      return isWideScreen;
    },
    media: query,
    onchange: null,
    addEventListener: (_type: string, listener: ScreenSizeListener) =>
      screenSizeListeners.add(listener),
    removeEventListener: (_type: string, listener: ScreenSizeListener) =>
      screenSizeListeners.delete(listener),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

/** Every media query the app asks about is a min-width one, so a grown screen matches them all. */
export function growScreen() {
  isWideScreen = true;
  for (const listener of screenSizeListeners) {
    listener({ matches: true } as MediaQueryListEvent);
  }
}
