import { act, renderHook } from '@testing-library/react';
import { useDelayedFlag } from '@/hooks/useDelayedFlag';

const DELAY_MS = 400;

function renderDelayedFlag(initialFlag: boolean) {
  return renderHook(({ flag }) => useDelayedFlag(flag, DELAY_MS), {
    initialProps: { flag: initialFlag },
  });
}

describe('useDelayedFlag', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays false while the flag is false', () => {
    const { result } = renderDelayedFlag(false);

    act(() => jest.advanceTimersByTime(DELAY_MS * 2));

    expect(result.current).toBe(false);
  });

  it('turns true only once the flag has stayed true for the delay', () => {
    const { result } = renderDelayedFlag(true);

    act(() => jest.advanceTimersByTime(DELAY_MS - 1));
    expect(result.current).toBe(false);

    act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });

  it('never turns true when the flag turns false before the delay', () => {
    const { result, rerender } = renderDelayedFlag(true);

    act(() => jest.advanceTimersByTime(DELAY_MS - 1));
    rerender({ flag: false });
    act(() => jest.advanceTimersByTime(DELAY_MS));

    expect(result.current).toBe(false);
  });

  it('turns false at once with the flag, and waits the whole delay again next time', () => {
    const { result, rerender } = renderDelayedFlag(true);
    act(() => jest.advanceTimersByTime(DELAY_MS));

    rerender({ flag: false });
    expect(result.current).toBe(false);

    rerender({ flag: true });
    expect(result.current).toBe(false);
    act(() => jest.advanceTimersByTime(DELAY_MS));
    expect(result.current).toBe(true);
  });
});
