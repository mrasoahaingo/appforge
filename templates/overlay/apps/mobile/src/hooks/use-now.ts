import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * The current time, refreshed at a regular interval and every time the app
 * comes back to the foreground. By default, one tick per minute, aligned on
 * the clock's minute change.
 *
 * Elapsed time is always computed from timestamps with this `now`, never by
 * accumulating a timer.
 */
export function useNow(intervalMs: number = 60_000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      setNow(new Date());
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

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [intervalMs]);

  return now;
}
