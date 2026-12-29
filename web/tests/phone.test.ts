import { describe, expect, it } from "vitest";
import { toRwandaE164 } from "@/lib/phone";

describe("toRwandaE164", () => {
  it.each(["0788 123 456", "788123456", "250788123456", "+250 (788) 123-456"])("reads %s", (input) => {
    expect(toRwandaE164(input)).toBe("+250788123456");
  });

  it.each(["0768123456", "+254700000000", "12345"])("refuses %s", (input) => {
    expect(toRwandaE164(input)).toBeNull();
  });
});
