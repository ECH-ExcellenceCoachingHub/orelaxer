import { describe, expect, it } from "vitest";
import { isStale, PAUSED_AFTER_MS } from "@/lib/admin/dispatch";
import { addDays, formatTime, mapsLink } from "@/lib/mall/text";

describe("dispatch helpers", () => {
  it("moves calendar days across month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("shows times in Kigali", () => {
    expect(formatTime("2026-12-22T12:05:00Z")).toBe("14:05");
  });

  it("builds a maps link with the point only", () => {
    expect(mapsLink(-1.9441, 30.0619)).toBe("https://www.google.com/maps/search/?api=1&query=-1.944100,30.061900");
  });

  it("marks a location stale after the pause limit", () => {
    const now = Date.parse("2026-12-22T12:00:00Z");
    expect(isStale(new Date(now - PAUSED_AFTER_MS + 1000).toISOString(), now)).toBe(false);
    expect(isStale(new Date(now - PAUSED_AFTER_MS - 1000).toISOString(), now)).toBe(true);
  });
});
