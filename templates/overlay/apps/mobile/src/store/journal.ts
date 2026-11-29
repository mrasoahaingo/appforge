import AsyncStorage from '@react-native-async-storage/async-storage';
import { toLocalDate, type LocalDate } from '@__APP_SLUG__/core';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Example store: what the user did on this device, persisted with
 * AsyncStorage. Replace `days` with the app's own records; keep the shape:
 * plain serializable data, actions that receive `now` (never read the clock
 * inside a rule), and settings next to the data they affect.
 *
 * The main path never waits for hydration: before it, the store holds its
 * initial values and the screen still works.
 */
type JournalState = {
  /** Days with a check-in, most recent first, no duplicates. */
  days: LocalDate[];
  hapticsEnabled: boolean;
  /** Checks in for today. Returns `false` if today was already checked in. */
  checkIn: (now: Date) => boolean;
  /** Removes today's check-in, if any. */
  undo: (now: Date) => void;
  setHapticsEnabled: (enabled: boolean) => void;
};

export const useJournal = create<JournalState>()(
  persist(
    (set, get) => ({
      days: [],
      hapticsEnabled: true,
      checkIn: (now) => {
        const today = toLocalDate(now);
        if (get().days.includes(today)) return false;
        set((state) => ({ days: [today, ...state.days].sort().reverse() }));
        return true;
      },
      undo: (now) => {
        const today = toLocalDate(now);
        set((state) => ({ days: state.days.filter((day) => day !== today) }));
      },
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
    }),
    {
      // Change the key prefix with the app; bump `version` (and add `migrate`) when the shape changes.
      name: '__APP_SLUG__.journal',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ days: state.days, hapticsEnabled: state.hapticsEnabled }),
    },
  ),
);

/** Runs `callback` once the journal has been read from storage (right away if it has). */
export function onJournalReady(callback: () => void): () => void {
  if (useJournal.persist.hasHydrated()) {
    callback();
    return () => {};
  }
  return useJournal.persist.onFinishHydration(callback);
}

/** The journal has been read from storage. Before that, everyone looks new: don't show onboarding yet. */
export function useJournalHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useJournal.persist.hasHydrated());
  useEffect(() => onJournalReady(() => setHydrated(true)), []);
  return hydrated;
}
