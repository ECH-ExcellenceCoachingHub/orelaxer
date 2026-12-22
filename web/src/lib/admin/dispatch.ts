/** Same rule as the API's trip view: no point for this long means "paused". */
export const PAUSED_AFTER_MS = 5 * 60 * 1000;

/** True when a GPS point is older than the pause limit. Read per request. */
export function isStale(recordedAt: string, now: number = Date.now()): boolean {
  return now - new Date(recordedAt).getTime() > PAUSED_AFTER_MS;
}
