import { useGlobalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';
import { LogBox } from 'react-native';

import { appNow, setClockOffset } from '@/hooks/use-now';
import { onJournalReady, useJournal } from '@/store/journal';

import { FIXTURES, buildFixture, type FixtureId } from './fixtures';

/**
 * Test tooling, development only, driven by the URL:
 *
 *   __APP_SLUG__://?data=worst      loads a data set (see `fixtures.ts`)
 *   __APP_SLUG__://?data=worst&at=14:00   the same, shown at 2 pm today (store captures)
 *   __APP_SLUG__://?data=real       back to the real data
 *   __APP_SLUG__://?do=checkin      taps the main button
 *   __APP_SLUG__://?do=undo         undoes today's check-in
 *
 * A fixture never replaces the user's data on disk: while it is shown, the
 * real journal is what gets persisted.
 *
 * Driving without touching the screen (an agent cannot tap the simulator, and
 * iOS asks for confirmation on every `__APP_SLUG__://` link): if
 * `EXPO_PUBLIC_DEV_REMOTE` holds the address of a JSON file served locally,
 * the app rereads it twice per second and navigates to its `href` on every
 * new `seq`. Example: `{ "seq": 3, "href": "/?data=worst" }`, or
 * `"href": "back"`. See the README.
 */
const REMOTE_URL = process.env.EXPO_PUBLIC_DEV_REMOTE ?? '';

/** Store screenshots: `EXPO_PUBLIC_DEV_SCREENSHOTS=1` hides LogBox warnings. */
if (process.env.EXPO_PUBLIC_DEV_SCREENSHOTS === '1') LogBox.ignoreAllLogs(true);

type Real = Pick<ReturnType<typeof useJournal.getState>, 'days'>;

let real: Real | null = null;
let currentKey = 'real@';
const persistReal = useJournal.persist.getOptions().partialize;

function isFixtureId(value: unknown): value is FixtureId {
  return FIXTURES.some((fixture) => fixture.id === value);
}

/** Today at `HH:MM`, local time. */
function atToday(at: string): Date {
  const [hours, minutes] = at.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return date;
}

function applyFixture(id: FixtureId, at?: string) {
  if (id === 'real') {
    if (real === null) return;
    useJournal.setState(real);
    useJournal.persist.setOptions({ partialize: persistReal });
    real = null;
    currentKey = 'real@';
    setClockOffset(0);
    return;
  }

  if (real === null) {
    // Keep the real data aside, and keep persisting it while the fixture is shown.
    const kept: Real = { days: useJournal.getState().days };
    real = kept;
    useJournal.persist.setOptions({
      partialize: (state) => ({
        ...((persistReal ? persistReal(state) : state) as object),
        ...kept,
      }),
    });
  }
  // `at`: the data set is built and shown at that time of today, whatever the real hour.
  const base = at ? atToday(at) : new Date();
  setClockOffset(base.getTime() - Date.now());
  useJournal.setState(buildFixture(id, base));
  currentKey = `${id}@${at ?? ''}`;
}

function run(action: string) {
  const journal = useJournal.getState();
  if (action === 'checkin') journal.checkIn(appNow());
  if (action === 'undo') journal.undo(appNow());
}

export function DevHarness() {
  const params = useGlobalSearchParams<{ data?: string; do?: string; at?: string }>();
  const router = useRouter();

  useEffect(() => {
    if (REMOTE_URL === '') return;
    let lastSeq: number | null = null;

    const poll = async () => {
      try {
        const response = await fetch(`${REMOTE_URL}?t=${Date.now()}`);
        const command = (await response.json()) as { seq?: number; href?: string };
        if (typeof command.seq !== 'number' || command.seq === lastSeq) return;
        // The command already there at launch is old: it is not replayed.
        const stale = lastSeq === null;
        lastSeq = command.seq;
        if (stale || !command.href) return;

        if (command.href === 'back') {
          router.back();
          return;
        }
        // Close an open sheet first: otherwise the next screen stacks inside it.
        if (router.canDismiss()) router.dismissAll();
        router.navigate(command.href as Href);
      } catch {
        // No command server: nothing to do.
      }
    };

    const timer = setInterval(poll, 500);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    const { data } = params;
    if (!isFixtureId(data) || `${data}@${params.at ?? ''}` === currentKey) return;
    return onJournalReady(() => applyFixture(data, params.at));
  }, [params]);

  useEffect(() => {
    const action = params.do;
    if (!action) return;
    return onJournalReady(() => {
      // After the fixture of the same URL.
      setTimeout(() => run(action), 50);
    });
  }, [params]);

  return null;
}
