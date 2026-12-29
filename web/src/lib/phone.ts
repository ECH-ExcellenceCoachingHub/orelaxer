/**
 * Rwandan mobile numbers, as the API reads them: 07XXXXXXXX, 7XXXXXXXX,
 * 2507XXXXXXXX or +2507XXXXXXXX, with spaces, dashes, dots or brackets.
 * Returns E.164 (+2507XXXXXXXX), or null for anything else.
 */
export function toRwandaE164(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, "");
  const match = /^(?:\+?250|0)?(7[2389]\d{7})$/.exec(digits);
  return match ? `+250${match[1]}` : null;
}
