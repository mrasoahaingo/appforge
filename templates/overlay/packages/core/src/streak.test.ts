import { describe, expect, it } from 'vitest';

import { addDays, computeStreak, toLocalDate, type LocalDate } from './streak';

const TODAY = '2026-11-29';
/** The `count` days ending `daysAgo` days before today. */
const run = (daysAgo: number, count: number): LocalDate[] =>
  Array.from({ length: count }, (_, index) => addDays(TODAY, -daysAgo - index));

describe('dates', () => {
  it('reads the calendar day in the local time zone', () => {
    // 23:30 UTC on Nov 28 is already Nov 29 in Paris (the test time zone).
    expect(toLocalDate(new Date('2026-11-28T23:30:00Z'))).toBe('2026-11-29');
  });

  it('shifts across months, years and DST changes', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
});

describe('computeStreak', () => {
  it('is empty without any active day', () => {
    expect(computeStreak([], TODAY)).toEqual({ days: 0, graceDays: [] });
  });

  it('counts today', () => {
    expect(computeStreak([TODAY], TODAY)).toEqual({ days: 1, graceDays: [] });
  });

  it('still counts from yesterday while today is not over', () => {
    expect(computeStreak(run(1, 5), TODAY)).toEqual({ days: 5, graceDays: [] });
  });

  it('forgives one missed day', () => {
    const days = [...run(0, 3), ...run(4, 2)];
    expect(computeStreak(days, TODAY)).toEqual({ days: 5, graceDays: [addDays(TODAY, -3)] });
  });

  it('forgives yesterday when today and the day before are active', () => {
    expect(computeStreak([TODAY, addDays(TODAY, -2)], TODAY)).toEqual({
      days: 2,
      graceDays: [addDays(TODAY, -1)],
    });
  });

  it('forgives only one missed day per 7', () => {
    // Missed: 3 and 6 days ago. The second one ends the streak.
    const days = [...run(0, 3), ...run(4, 2), ...run(7, 4)];
    expect(computeStreak(days, TODAY)).toEqual({ days: 5, graceDays: [addDays(TODAY, -3)] });
  });

  it('forgives again once 7 days have passed', () => {
    // Missed: 3 and 10 days ago.
    const days = [...run(0, 3), ...run(4, 6), ...run(11, 2)];
    expect(computeStreak(days, TODAY)).toEqual({
      days: 11,
      graceDays: [addDays(TODAY, -3), addDays(TODAY, -10)],
    });
  });

  it('ends on two missed days in a row', () => {
    const days = [...run(0, 2), ...run(4, 10)];
    expect(computeStreak(days, TODAY)).toEqual({ days: 2, graceDays: [] });
  });

  it('ignores duplicates', () => {
    expect(computeStreak([TODAY, TODAY, addDays(TODAY, -1)], TODAY).days).toBe(2);
  });
});
