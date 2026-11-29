---
name: build
description: appforge phase 3. Builds the MVP - tested rules in packages/core, single-gesture screen, local storage, summary, journal, widget and Live Activity, fixtures for every state, checked on screen.
disable-model-invocation: true
---

# Phase 3: build

Fastkind's order (its "3-day execution plan"): the offline core first, then what adds value; the optional account comes after the audit (phase 7).

## Skills to load

- `expo:expo-overview` first; it points to `expo:expo-router`, `expo:expo-ui` (SwiftUI widgets), `animate-expo` and `expo:expo-native-ui`.
- `/ask-emil` (Emil Kowalski) for interface and motion craft; `apple-design` for springs, gestures and materials.
- `tdd` for the rules in `packages/core`.

## Steps

1. **The core** (`packages/core`): each product rule in a module, with its tests.
   - In Fastkind: `phases`, `fasts`, `stats` (streak, forgiveness, time bank), `rhythm`, `achievements`, `goals`, `format`, `widget`, `live-activity`.
   - Time is computed from timestamps.
   - Done when: `pnpm test` covers every rule, edge cases included (midnight, time zones, very long durations, empty history).

2. **The main screen**: the single gesture, at the bottom under the thumb, with a preselected setting.
   - For the first minute, starting can be undone: an accidental tap leaves no trace.
   - Haptics on detents and main buttons.
   - The first tap already earns something (a "Day 1" badge).

3. **Storage**: Zustand persisted in AsyncStorage (one key per month if history grows), IDs generated on the device, `updatedAt` on every change. The main screen does not depend on hydration.

4. **What adds value**:
   - an end summary that says what was earned;
   - a journal or time bank that never empties, with milestones and badges;
   - time corrections;
   - guidance or precaution screens if the subject touches health.
   - No screen shows zero: a tile at zero disappears.

5. **Widget and Live Activity**, if the app has a state that lasts:
   - built with `expo-widgets` and `@expo/ui`;
   - follow `apps/mobile/src/widgets/README.md` (from the overlay): no `null` in props, isolated environment, loaded on demand, only show what stays true for hours;
   - iOS limit: 8 hours in the Dynamic Island, then 4 more on the Lock Screen;
   - a setting to turn it off.

6. **Notifications**: local, off by default, requested by the user; no nagging.

7. **Fixtures and harness** (see `sim`):
   - one fixture per state in `src/dev/fixtures.ts`: empty, first tap, in progress (each milestone), idle, forgiveness, extreme cases, a 400-entry history;
   - `?do=…` actions;
   - the table of links in the `README.md`.

8. **Check every state on screen**, in both languages, with screenshots (`sim`), and fix whatever overflows.

## Parallelism

In Fastkind, two forks worked while the main thread did the mobile app: "Supabase database + core tests" and "Next.js website".

Split the same way when the scope allows, with non-overlapping write scopes spelled out in the prompt: see the autonomy rules in `forge`.

## Done when

- Every fixture has been captured and looked at in English and in French, at least once on a small screen (iPhone SE) or with very large text.
- `pnpm check` green.
- Commit done.
