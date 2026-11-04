import { describe, expect, test } from "bun:test";
import { getOpenStatus } from "./openStatus";

const hours = { tuesday: "09:00 - 17:00", wednesday: "Closed", friday: "18:00 - 01:00" };

describe("getOpenStatus (Europe/London)", () => {
  test("open during hours in BST summer time", () => {
    // Tue 2 Jun 2026 12:00 London = 11:00 UTC
    expect(getOpenStatus(hours, new Date("2026-06-02T11:00:00Z"))).toBe("open");
  });
  test("closed after closing time, using London not UTC", () => {
    // Tue 2 Jun 2026 17:30 London = 16:30 UTC (would be 'open' if UTC were used)
    expect(getOpenStatus(hours, new Date("2026-06-02T16:30:00Z"))).toBe("closed");
  });
  test("closed on a 'Closed' day", () => {
    expect(getOpenStatus(hours, new Date("2026-06-03T11:00:00Z"))).toBe("closed");
  });
  test("open past midnight from previous day", () => {
    // Sat 6 Jun 2026 00:30 London = Fri 23:30 UTC
    expect(getOpenStatus(hours, new Date("2026-06-05T23:30:00Z"))).toBe("open");
  });
  test("unknown without hours", () => {
    expect(getOpenStatus(undefined)).toBe("unknown");
  });
});
