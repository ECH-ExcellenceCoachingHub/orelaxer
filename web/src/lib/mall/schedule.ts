/**
 * Preview of the API's first-delivery rule (backend/src/recurring/schedule.ts)
 * so the form can show a date before saving. The API decides; this only
 * previews. Kigali is UTC+2 all year.
 */
const DAY_MS = 86_400_000;
const KIGALI_MS = 2 * 3_600_000;

function isoWeekday(dayStartUtc: number): number {
  return ((new Date(dayStartUtc).getUTCDay() + 6) % 7) + 1;
}

/** { date: "2026-12-25", cutoffAt: ISO } for the first delivery on `weekday`. */
export function previewFirstDelivery(now: number, weekday: number, cutoffHours: number) {
  const local = now + KIGALI_MS;
  let day = local - (local % DAY_MS);
  day += ((weekday - isoWeekday(day) + 7) % 7) * DAY_MS;
  const cutoff = (d: number) => d - KIGALI_MS - cutoffHours * 3_600_000;
  while (cutoff(day) <= now) day += 7 * DAY_MS;
  return { date: new Date(day).toISOString().slice(0, 10), cutoffAt: new Date(cutoff(day)).toISOString() };
}
