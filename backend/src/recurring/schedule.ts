/**
 * Date rules for repeating baskets. Pure functions, no database.
 *
 * Delivery days are calendar dates in Kigali (UTC+2 all year; Rwanda has no
 * daylight saving). A date is held as a JS Date at 00:00 UTC of that day,
 * which is how Prisma reads and writes `@db.Date` columns.
 */
import type { RecurringFrequency } from '../generated/prisma/enums.js';

const DAY_MS = 86_400_000;
const KIGALI_OFFSET_MS = 2 * 3_600_000;

export const FREQUENCY_DAYS: Record<RecurringFrequency, number> = {
  weekly: 7,
  fortnightly: 14,
  four_weekly: 28,
};

/** Today's date in Kigali. */
export function kigaliToday(now: Date): Date {
  const local = now.getTime() + KIGALI_OFFSET_MS;
  return new Date(local - (local % DAY_MS));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** ISO weekday of a date: 1 = Monday ... 7 = Sunday. */
export function isoWeekday(date: Date): number {
  return ((date.getUTCDay() + 6) % 7) + 1;
}

/** The moment the delivery day starts in Kigali, minus the cut-off hours. */
export function cutoffFor(date: Date, cutoffHours: number): Date {
  return new Date(date.getTime() - KIGALI_OFFSET_MS - cutoffHours * 3_600_000);
}

/** "2026-12-25" for a date column. */
export function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Parses "2026-12-25" strictly; null for anything else. */
export function parseDate(text: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(`${text}T00:00:00.000Z`);
  return toDateString(date) === text ? date : null;
}

/**
 * The first date on `weekday`, no earlier than `notBefore`, whose edit
 * deadline is still in the future.
 */
export function firstDeliveryDate(
  now: Date,
  weekday: number,
  cutoffHours: number,
  notBefore?: Date,
): Date {
  let date = kigaliToday(now);
  if (notBefore && notBefore > date) date = notBefore;
  date = addDays(date, (weekday - isoWeekday(date) + 7) % 7);
  while (cutoffFor(date, cutoffHours) <= now) date = addDays(date, 7);
  return date;
}

/**
 * The delivery after `previous` for this frequency, moved forward in whole
 * periods past `notBefore` (a pause) and past any deadline already gone.
 * It keeps the basket's rhythm: a fortnightly basket stays on its fortnight.
 */
export function nextDeliveryDate(
  previous: Date,
  frequency: RecurringFrequency,
  now: Date,
  cutoffHours: number,
  notBefore?: Date,
): Date {
  const step = FREQUENCY_DAYS[frequency];
  let date = addDays(previous, step);
  while (
    (notBefore && date < notBefore) ||
    cutoffFor(date, cutoffHours) <= now
  ) {
    date = addDays(date, step);
  }
  return date;
}
