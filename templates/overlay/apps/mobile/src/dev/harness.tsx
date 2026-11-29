import { useGlobalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';
import { LogBox } from 'react-native';

import { onJournalReady, useJournal } from '@/store/journal';

import { FIXTURES, buildFixture, type FixtureId } from './fixtures';

/**
 * Test tooling, development only, driven by the URL:
 *
 *   __APP_SLUG__://?data=worst      loads a data set (see `fixtures.ts`)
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
let current: FixtureId = 'real';
const persistReal = useJournal.persist.getOptions().partialize;

function isFixtureId(value: unknown): value is FixtureId {
  return FIXTURES.some((fixture) => fixture.id === value);
}

function applyFixture(id: FixtureId) {
  if (id === 'real') {
    if (real === null) return;
    useJournal.setState(real);
    useJournal.persist.setOptions({ partialize: persistReal });
    real = null;
    current = 'real';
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
  useJournal.setState(buildFixture(id, new Date()));
  current = id;
}

function run(action: string) {
  const journal = useJournal.getState();
  if (action === 'checkin') journal.checkIn(new Date());
  if (action === 'undo') journal.undo(new Date());
}

export function DevHarness() {
  const params = useGlobalSearchParams<{ data?: string; do?: string }>();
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
    if (!isFixtureId(data) || data === current) return;
    return onJournalReady(() => applyFixture(data));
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
