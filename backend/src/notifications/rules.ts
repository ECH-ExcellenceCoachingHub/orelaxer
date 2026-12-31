import { formatOrderNumber } from '../orders/orders.dto.js';

/** Kigali is UTC+2 all year (no daylight saving). */
const KIGALI_OFFSET_HOURS = 2;
/** No announcements from 21:00 to 08:00 in Kigali: they would wake people. */
export const QUIET_FROM_HOUR = 21;
export const QUIET_UNTIL_HOUR = 8;
/** Another announcement within this many hours needs the admin to confirm. */
export const REPEAT_WINDOW_HOURS = 24;

export function kigaliHour(now: Date): number {
  return (now.getUTCHours() + KIGALI_OFFSET_HOURS) % 24;
}

export function isQuietHours(now: Date): boolean {
  const h = kigaliHour(now);
  return h >= QUIET_FROM_HOUR || h < QUIET_UNTIL_HOUR;
}

/**
 * Why the admin should think twice before sending, or null when nothing stands
 * out. Sending anyway is their call (confirmRepeat).
 */
export function repeatWarning(
  now: Date,
  lastAnyAt: Date | null,
  lastThisProductAt: Date | null,
): 'same_product' | 'recent' | null {
  if (lastThisProductAt) return 'same_product';
  if (
    lastAnyAt &&
    now.getTime() - lastAnyAt.getTime() < REPEAT_WINDOW_HOURS * 3_600_000
  ) {
    return 'recent';
  }
  return null;
}

/** "RWF 12,500", the brand's price format. */
export function rwf(amount: number): string {
  return `RWF ${amount.toLocaleString('en-US')}`;
}

/** The suggested wording, which the admin can change before sending. */
export function suggestedAnnouncement(p: {
  name: string;
  storeName: string | null;
  lowestPriceRwf: number;
  hasSizes: boolean;
}): { title: string; body: string } {
  const price = `${p.hasSizes ? 'From ' : ''}${rwf(p.lowestPriceRwf)}`;
  return {
    title: `New at Smart Market: ${p.name}`,
    body: p.storeName
      ? `${price} at ${p.storeName}. Tap to see it.`
      : `${price}. Tap to see it.`,
  };
}

export type OrderEvent =
  | { kind: 'paid'; totalRwf: number }
  | { kind: 'out_for_delivery'; code: string | null }
  | { kind: 'next_stop'; driver: string | null; code: string | null }
  | { kind: 'delivered' }
  | { kind: 'failed_attempt' };

/**
 * The push for an order update. English only for now: Kinyarwanda goes in
 * once the phrases are translated and approved.
 */
export function orderPush(
  number: number,
  e: OrderEvent,
): { title: string; body: string } {
  const n = formatOrderNumber(number);
  const code = (c: string | null) => (c ? ` Your delivery code is ${c}.` : '');
  switch (e.kind) {
    case 'paid':
      return {
        title: 'Payment received',
        body: `We received ${rwf(e.totalRwf)} for order ${n}. We'll tell you when it's on its way.`,
      };
    case 'out_for_delivery':
      return {
        title: 'Your order is on its way',
        body: `Order ${n} is out for delivery today.${code(e.code)} Give it to the driver at the door.`,
      };
    case 'next_stop':
      return {
        title: `${e.driver ?? 'Your driver'} is heading to you`,
        body: `Order ${n} is the next stop.${code(e.code)}`,
      };
    case 'delivered':
      return {
        title: 'Order delivered',
        body: `Order ${n} was delivered. Thank you for shopping with Smart Market.`,
      };
    case 'failed_attempt':
      return {
        title: "We couldn't deliver your order",
        body: `We couldn't deliver order ${n} today. We'll contact you to arrange another delivery.`,
      };
  }
}
