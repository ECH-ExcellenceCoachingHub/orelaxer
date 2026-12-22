import {
  newDeliveryCode,
  nextOpenStop,
  PAUSED_AFTER_MS,
  stopsBefore,
  tripView,
} from './tracking.js';

const stops = [
  { id: 'a', position: 1, outcome: 'delivered' },
  { id: 'b', position: 2, outcome: null },
  { id: 'c', position: 3, outcome: 'failed' },
  { id: 'd', position: 4, outcome: null },
];

describe('tracking', () => {
  const now = new Date('2026-12-25T10:00:00Z');
  const ping = (msAgo: number) => ({
    lat: -1.95,
    lng: 30.06,
    recordedAt: new Date(now.getTime() - msAgo),
  });

  it('counts only open stops before this one', () => {
    expect(stopsBefore(stops, 'b')).toBe(0);
    expect(stopsBefore(stops, 'd')).toBe(1);
    expect(stopsBefore(stops, 'missing')).toBe(0);
  });

  it('finds the next open stop in driving order', () => {
    expect(nextOpenStop([...stops].reverse())?.id).toBe('b');
    expect(
      nextOpenStop([{ id: 'x', position: 1, outcome: 'delivered' }]),
    ).toBeUndefined();
  });

  it('shows nothing before the trip starts', () => {
    expect(
      tripView({ started: false, stopsBefore: 2, lastPing: ping(0), now }),
    ).toEqual({
      state: 'not_started',
      stopsBefore: 2,
      position: null,
      lastSeenAt: null,
    });
  });

  it('shows the position only when this is the next stop', () => {
    const next = tripView({
      started: true,
      stopsBefore: 0,
      lastPing: ping(60_000),
      now,
    });
    expect(next.state).toBe('next');
    expect(next.position).toEqual(ping(60_000));

    const later = tripView({
      started: true,
      stopsBefore: 3,
      lastPing: ping(60_000),
      now,
    });
    expect(later.state).toBe('on_the_way');
    expect(later.position).toBeNull();
    expect(later.lastSeenAt).toEqual(ping(60_000).recordedAt);
  });

  it('pauses when GPS goes quiet or never arrived', () => {
    const quiet = tripView({
      started: true,
      stopsBefore: 0,
      lastPing: ping(PAUSED_AFTER_MS + 1),
      now,
    });
    expect(quiet.state).toBe('paused');
    expect(quiet.position).toBeNull();
    expect(quiet.lastSeenAt).toEqual(ping(PAUSED_AFTER_MS + 1).recordedAt);

    expect(
      tripView({ started: true, stopsBefore: 0, lastPing: null, now }).state,
    ).toBe('paused');
  });

  it('makes 4-digit codes', () => {
    for (let i = 0; i < 50; i++) expect(newDeliveryCode()).toMatch(/^\d{4}$/);
  });
});
