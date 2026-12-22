import { describe, expect, it } from "vitest";
import { formatRwf } from "@/lib/money";

describe("formatRwf", () => {
  it("puts the currency first with comma thousands and no decimals", () => {
    expect(formatRwf(12500)).toBe("RWF 12,500");
    expect(formatRwf(0)).toBe("RWF 0");
    expect(formatRwf(999)).toBe("RWF 999");
    expect(formatRwf(1250000)).toBe("RWF 1,250,000");
  });

  it("shows refunds and discounts with a minus sign", () => {
    expect(formatRwf(-1500)).toBe("−RWF 1,500");
  });

  it("refuses fractional francs", () => {
    expect(() => formatRwf(12.5)).toThrow(/whole numbers/);
    expect(() => formatRwf(Number.NaN)).toThrow();
  });
});
