import { addDays, toLocalDate, type LocalDate } from '@__APP_SLUG__/core';

/**
 * Test data sets, development only. They show every state of the app without
 * waiting days: `__APP_SLUG__://?data=worst`. Add one per state worth seeing
 * (first launch, mid-way, after a break, extreme values).
 */
export const FIXTURES = [
  { id: 'real', label: 'Real data' },
  { id: 'empty', label: 'First launch' },
  { id: 'one', label: 'First check-in, just now' },
  { id: 'worst', label: 'Extreme values' },
] as const;

export type FixtureId = (typeof FIXTURES)[number]['id'];

/** What a fixture replaces in the journal. Same keys as the persisted state. */
export type Fixture = { days: LocalDate[] };

/** `count` days in a row ending `daysAgo` days before `today`, skipping the `gaps` (in days ago). */
function history(today: LocalDate, daysAgo: number, count: number, gaps: number[] = []): LocalDate[] {
  const days: LocalDate[] = [];
  for (let index = daysAgo; index < daysAgo + count; index += 1) {
    if (!gaps.includes(index)) days.push(addDays(today, -index));
  }
  return days;
}

export function buildFixture(id: Exclude<FixtureId, 'real'>, now: Date): Fixture {
  const today = toLocalDate(now);
  switch (id) {
    case 'empty':
      return { days: [] };
    case 'one':
      return { days: [today] };
    case 'worst':
      // Four-digit streak with grace days spread out: the longest number and label.
      return { days: history(today, 0, 12_000, [9, 400, 3_000, 9_000]) };
  }
}
