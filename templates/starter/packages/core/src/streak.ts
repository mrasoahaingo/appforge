/**
 * Example rule: a streak that forgives.
 *
 * It shows the pattern every rule follows: pure functions, no I/O, no
 * dependency, dates passed in (never `new Date()` inside), and a test file
 * next to it. Replace it with the app's own rules, or keep it if the app
 * counts days in a row.
 */

/** A calendar day in the device's time zone, `YYYY-MM-DD`. */
export type LocalDate = string;

/** Within any 7 consecutive days, at most one missed day is forgiven. */
export const GRACE_WINDOW_DAYS = 7;

export type Streak = {
  /** Active days in the current run (grace days are not counted). */
  days: number;
  /** Missed days that were forgiven inside the run, most recent first. */
  graceDays: LocalDate[];
};

const pad = (value: number) => String(value).padStart(2, '0');

/** The calendar day of `date` in the device's time zone. */
export function toLocalDate(date: Date): LocalDate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** `day` shifted by `days` calendar days (negative to go back). Immune to DST changes. */
export function addDays(day: LocalDate, days: number): LocalDate {
  const [year, month, date] = day.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, date + days));
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

/**
 * The current streak: active days in a row, ending today, or yesterday when
 * nothing happened yet today (the day is not over).
 *
 * A single missed day is forgiven (a grace day) when an active day comes
 * before it and no other grace day was used in the previous 7 days. Two missed
 * days in a row end the streak.
 */
export function computeStreak(activeDays: Iterable<LocalDate>, today: LocalDate): Streak {
  const active = new Set(activeDays);
  const graceDays: LocalDate[] = [];
  let days = 0;
  let pending: LocalDate | null = null;
  let lastGraceIndex = Number.NEGATIVE_INFINITY;

  let day = active.has(today) ? today : addDays(today, -1);
  for (let index = 0; ; index += 1, day = addDays(day, -1)) {
    if (active.has(day)) {
      // The missed day after this one is now surrounded by active days: forgiven.
      if (pending !== null) {
        graceDays.push(pending);
        pending = null;
      }
      days += 1;
      continue;
    }
    if (pending !== null || index - lastGraceIndex < GRACE_WINDOW_DAYS) break;
    pending = day;
    lastGraceIndex = index;
  }

  return { days, graceDays };
}
