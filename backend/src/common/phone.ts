/**
 * Rwandan mobile numbers: 9 digits after the country code, starting with 7
 * (MTN 078/079, Airtel 072/073). Accepts 07XXXXXXXX, 7XXXXXXXX, 2507XXXXXXXX
 * and +2507XXXXXXXX, with spaces, dashes, dots or brackets.
 *
 * Returns E.164 (+2507XXXXXXXX), or null if the number is not a Rwandan mobile.
 */
export function normalizeRwandaPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, '');
  const match = /^(?:\+?250|0)?(7[2389]\d{7})$/.exec(digits);
  return match ? `+250${match[1]}` : null;
}

/** Which mobile network a normalized (+2507…) number belongs to. */
export function mobileNetwork(e164: string): 'mtn' | 'airtel' | null {
  const prefix = e164.slice(4, 6);
  if (prefix === '78' || prefix === '79') return 'mtn';
  if (prefix === '72' || prefix === '73') return 'airtel';
  return null;
}

/** Masks a phone for logs: +250788***456. */
export function maskPhone(e164: string): string {
  return e164.length > 7 ? `${e164.slice(0, 7)}***${e164.slice(-3)}` : '***';
}
