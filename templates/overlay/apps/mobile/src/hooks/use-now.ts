import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * The app's clock. Always the real time, except in development when a fixture
 * shows another moment of the day (`?data=night`): the harness then shifts it.
 */
let offsetMs = 0;
const listeners = new Set<() => void>();

export function appNow(): Date {
  return new Date(Date.now() + offsetMs);
}

/** Development only: shows the app as if it were `offset` ms later. */
export function setClockOffset(offset: number): void {
  if (!__DEV__) return;
  offsetMs = offset;
  for (const listener of listeners) listener();
}

/**
 * The current time, refreshed at a regular interval and every time the app
 * comes back to the foreground. By default, one tick per minute, aligned on
 * the clock's minute change.
 *
 * Elapsed time is always computed from timestamps with this `now`, never by
 * accumulating a timer.
 *
 * `refreshOn`: read the clock again, in the same render, whenever this value
 * changes (the locks). Without it, a lock started by a tap is newer than a
 * `now` read up to `intervalMs` earlier, so the screen kept showing it as not
 * started yet until the next tick.
 */
export function useNow(intervalMs: number = 60_000, refreshOn?: unknown): Date {
  const [now, setNow] = useState(appNow);
  const [seen, setSeen] = useState(refreshOn);
  if (seen !== refreshOn) {
    setSeen(refreshOn);
    setNow(appNow());
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      setNow(appNow());
      schedule();
    };
    // Next multiple of the interval: every view changes on the same second.
    const schedule = () => {
      timer = setTimeout(tick, intervalMs - (Date.now() % intervalMs) + 20);
    };
    schedule();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      clearTimeout(timer);
      tick();
    });
    const onShift = () => {
      clearTimeout(timer);
      tick();
    };
    listeners.add(onShift);

    return () => {
      clearTimeout(timer);
      subscription.remove();
      listeners.delete(onShift);
    };
  }, [intervalMs]);

  return now;
}
