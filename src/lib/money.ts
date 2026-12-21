/**
 * Money is stored and passed as whole Rwandan francs (integers). Never floats.
 * Display rule from the tokens: currency first, comma thousands, no decimals: "RWF 12,500".
 */
export type Rwf = number;

export function assertRwf(amount: number): asserts amount is Rwf {
  if (!Number.isSafeInteger(amount)) throw new Error(`RWF amounts must be whole numbers, got ${amount}`);
}

export function formatRwf(amount: Rwf): string {
  assertRwf(amount);
  const sign = amount < 0 ? "−" : "";
  const digits = Math.abs(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}RWF ${digits}`;
}
