import {
  cutoffFor,
  firstDeliveryDate,
  isoWeekday,
  kigaliToday,
  nextDeliveryDate,
  parseDate,
  toDateString,
} from './schedule.js';

const d = (text: string) => parseDate(text)!;

describe('recurring schedule', () => {
  it('uses the Kigali calendar day (UTC+2)', () => {
    // 23:30 UTC on the 21st is already 01:30 on the 22nd in Kigali.
    expect(toDateString(kigaliToday(new Date('2026-12-21T23:30:00Z')))).toBe(
      '2026-12-22',
    );
    expect(toDateString(kigaliToday(new Date('2026-12-21T21:59:00Z')))).toBe(
      '2026-12-21',
    );
  });

  it('numbers weekdays the ISO way', () => {
    expect(isoWeekday(d('2026-12-21'))).toBe(1); // Monday
    expect(isoWeekday(d('2026-12-27'))).toBe(7); // Sunday
  });

  it('puts the deadline the given hours before the day starts in Kigali', () => {
    // Friday 25 Dec starts at 24 Dec 22:00 UTC; 48 hours earlier.
    expect(cutoffFor(d('2026-12-25'), 48).toISOString()).toBe(
      '2026-12-22T22:00:00.000Z',
    );
  });

  it('parses only real dates', () => {
    expect(parseDate('2026-02-30')).toBeNull();
    expect(parseDate('26-12-01')).toBeNull();
    expect(toDateString(d('2026-12-01'))).toBe('2026-12-01');
  });

  describe('first delivery', () => {
    it('is the next matching weekday whose deadline has not passed', () => {
      // Monday 21 Dec, 10:00 Kigali. Friday 25th: deadline Wed 23rd 00:00.
      const now = new Date('2026-12-21T08:00:00Z');
      expect(toDateString(firstDeliveryDate(now, 5, 48))).toBe('2026-12-25');
    });

    it('moves a week on when this week’s deadline has passed', () => {
      // Thursday 24 Dec: Friday 25th's deadline (23rd) is gone.
      const now = new Date('2026-12-24T08:00:00Z');
      expect(toDateString(firstDeliveryDate(now, 5, 48))).toBe('2027-01-01');
    });

    it('can be tomorrow with a short deadline', () => {
      const now = new Date('2026-12-21T08:00:00Z'); // Monday
      expect(toDateString(firstDeliveryDate(now, 2, 1))).toBe('2026-12-22');
    });

    it('respects a not-before date', () => {
      const now = new Date('2026-12-21T08:00:00Z');
      expect(toDateString(firstDeliveryDate(now, 5, 48, d('2027-01-10')))).toBe(
        '2027-01-15',
      );
    });
  });

  describe('next delivery', () => {
    const now = new Date('2026-12-21T08:00:00Z');

    it('steps by the frequency', () => {
      const prev = d('2026-12-25');
      expect(toDateString(nextDeliveryDate(prev, 'weekly', now, 48))).toBe(
        '2027-01-01',
      );
      expect(toDateString(nextDeliveryDate(prev, 'fortnightly', now, 48))).toBe(
        '2027-01-08',
      );
      expect(toDateString(nextDeliveryDate(prev, 'four_weekly', now, 48))).toBe(
        '2027-01-22',
      );
    });

    it('keeps the rhythm while skipping a pause', () => {
      const prev = d('2026-12-25');
      expect(
        toDateString(
          nextDeliveryDate(prev, 'fortnightly', now, 48, d('2027-01-20')),
        ),
      ).toBe('2027-01-22');
    });

    it('never plans a delivery whose deadline has already gone', () => {
      // The server was down for weeks: catch up to a future deadline.
      const late = new Date('2027-02-01T08:00:00Z');
      expect(
        toDateString(nextDeliveryDate(d('2026-12-25'), 'weekly', late, 48)),
      ).toBe('2027-02-05');
    });
  });
});
