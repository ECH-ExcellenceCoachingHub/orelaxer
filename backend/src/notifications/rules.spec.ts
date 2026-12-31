import { describe, expect, it } from 'vitest';
import { fcmMessage } from './push-sender.js';
import {
  isQuietHours,
  orderPush,
  repeatWarning,
  suggestedAnnouncement,
} from './rules.js';

/** A moment given in Kigali time (UTC+2). */
const kigali = (hhmm: string) => new Date(`2026-12-31T${hhmm}:00+02:00`);

describe('quiet hours (21:00 to 08:00 in Kigali)', () => {
  it.each([
    ['07:59', true],
    ['08:00', false],
    ['12:30', false],
    ['20:59', false],
    ['21:00', true],
    ['23:45', true],
    ['00:10', true],
  ])('%s quiet: %s', (time, quiet) => {
    expect(isQuietHours(kigali(time))).toBe(quiet);
  });
});

describe('repeat warning', () => {
  const now = kigali('12:00');
  it('none when nothing was sent', () => {
    expect(repeatWarning(now, null, null)).toBeNull();
  });
  it('another announcement within 24 hours', () => {
    expect(repeatWarning(now, kigali('09:00'), null)).toBe('recent');
  });
  it('nothing after 24 hours', () => {
    const yesterday = new Date(now.getTime() - 25 * 3_600_000);
    expect(repeatWarning(now, yesterday, null)).toBeNull();
  });
  it('this product was announced before, however long ago', () => {
    const lastYear = new Date('2025-06-01T10:00:00Z');
    expect(repeatWarning(now, lastYear, lastYear)).toBe('same_product');
  });
});

describe('wording', () => {
  it('suggests a title and body with the store and price', () => {
    expect(
      suggestedAnnouncement({
        name: 'Cooking oil',
        storeName: 'Kimironko Fresh',
        lowestPriceRwf: 3500,
        hasSizes: true,
      }),
    ).toEqual({
      title: 'New at Smart Market: Cooking oil',
      body: 'From RWF 3,500 at Kimironko Fresh. Tap to see it.',
    });
  });

  it('order updates carry the order number and the delivery code', () => {
    expect(
      orderPush(42, { kind: 'out_for_delivery', code: '4821' }).body,
    ).toContain('4821');
    expect(orderPush(42, { kind: 'paid', totalRwf: 12500 }).body).toContain(
      'RWF 12,500',
    );
    expect(
      orderPush(42, { kind: 'next_stop', driver: 'Eric', code: null }).title,
    ).toBe('Eric is heading to you');
  });
});

describe('FCM message', () => {
  it('shows the photo, uses the channel and the notification icon', () => {
    const m = fcmMessage(
      {
        title: 'New',
        body: 'Body',
        imageUrl: 'https://cdn.test/p.jpg',
        channel: 'new_products',
        data: { type: 'product', slug: 'mango' },
      },
      { topic: 'new-products-en' },
    );
    expect(m).toMatchObject({
      topic: 'new-products-en',
      notification: { imageUrl: 'https://cdn.test/p.jpg' },
      data: { slug: 'mango' },
      android: {
        notification: { channelId: 'new_products', icon: 'ic_stat_notify' },
      },
    });
  });

  it('drops a photo that is not https', () => {
    const m = fcmMessage(
      {
        title: 'T',
        body: 'B',
        imageUrl: 'http://x/p.jpg',
        channel: 'orders',
        data: {},
      },
      { token: 'abc' },
    );
    expect(m.notification?.imageUrl).toBeUndefined();
  });
});
