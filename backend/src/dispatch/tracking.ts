/**
 * What a customer may see of a delivery trip (DL-010, DL-016, DL-018).
 * Pure functions, no database.
 *
 * - Before the trip starts there is nothing to show but the timeline.
 * - On the trip, the customer sees how many stops come before theirs.
 * - The driver's exact position is shown only when theirs is the next stop,
 *   so other customers' addresses can't be worked out from the route.
 * - With no GPS point for PAUSED_AFTER_MS, tracking shows as paused with the
 *   time the driver was last seen.
 */
import { randomInt } from 'node:crypto';

export const PAUSED_AFTER_MS = 5 * 60_000;

export const FAIL_REASONS = [
  'customer_absent',
  'wrong_address',
  'refused',
  'unreachable',
  'unsafe',
  'other',
] as const;
export type FailReason = (typeof FAIL_REASONS)[number];

export type TripState = 'not_started' | 'on_the_way' | 'next' | 'paused';

export type Ping = { lat: number; lng: number; recordedAt: Date };

export type TripView = {
  state: TripState;
  /** Stops still to visit before this one. */
  stopsBefore: number;
  /** Only when this is the next stop and GPS is live. */
  position: Ping | null;
  lastSeenAt: Date | null;
};

type StopLike = { id: string; position: number; outcome: string | null };

/** Stops without an outcome that come before `stopId`. */
export function stopsBefore(stops: StopLike[], stopId: string): number {
  const mine = stops.find((s) => s.id === stopId);
  if (!mine) return 0;
  return stops.filter((s) => s.outcome === null && s.position < mine.position)
    .length;
}

/** The first stop without an outcome, in driving order. */
export function nextOpenStop<T extends StopLike>(stops: T[]): T | undefined {
  return [...stops]
    .sort((a, b) => a.position - b.position)
    .find((s) => s.outcome === null);
}

export function tripView(input: {
  started: boolean;
  stopsBefore: number;
  lastPing: Ping | null;
  now: Date;
}): TripView {
  const { started, lastPing, now } = input;
  const lastSeenAt = lastPing?.recordedAt ?? null;
  if (!started) {
    return {
      state: 'not_started',
      stopsBefore: input.stopsBefore,
      position: null,
      lastSeenAt: null,
    };
  }
  const live =
    lastPing !== null &&
    now.getTime() - lastPing.recordedAt.getTime() <= PAUSED_AFTER_MS;
  if (!live) {
    return {
      state: 'paused',
      stopsBefore: input.stopsBefore,
      position: null,
      lastSeenAt,
    };
  }
  if (input.stopsBefore === 0) {
    return { state: 'next', stopsBefore: 0, position: lastPing, lastSeenAt };
  }
  return {
    state: 'on_the_way',
    stopsBefore: input.stopsBefore,
    position: null,
    lastSeenAt,
  };
}

/** 4 digits the customer reads out to the driver. */
export function newDeliveryCode(): string {
  return String(randomInt(0, 10_000)).padStart(4, '0');
}
