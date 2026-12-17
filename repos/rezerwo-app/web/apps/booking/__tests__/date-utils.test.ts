import { describe, expect, it } from "vitest";
import { formatBookingRange, formatBookingTime, formatOfficeBookingSlot, toOfficeDate } from "@rezerwo/date-utils";
describe("booking date utilities", () => {
  it("formats a booking time and range", () => {
    expect(formatBookingTime("2026-01-15T13:00:00.000Z")).toMatch(/13:00|14:00/);
    expect(formatBookingRange("2026-01-15T13:00:00.000Z", "2026-01-15T14:30:00.000Z")).toMatch(/13:00|14:00/);
  });
  it("converts a timestamp to the office calendar date", () => { expect(toOfficeDate("2026-01-15T23:30:00.000Z", "Europe/Warsaw")).toBe("2026-01-16"); });
  it.each([
    ["2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw", "18 gru, 10:00–11:00"],
    ["2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Lisbon", "18 gru, 09:00–10:00"],
    ["2026-07-15T09:00:00+00:00", "2026-07-15T10:30:00+00:00", "Europe/Warsaw", "15 lip, 11:00–12:30"],
    ["2026-07-15T09:00:00+00:00", "2026-07-15T10:30:00+00:00", "Europe/Lisbon", "15 lip, 10:00–11:30"],
    ["2026-12-17T23:30:00Z", "2026-12-18T00:30:00Z", "Europe/Warsaw", "18 gru, 00:30–01:30"],
  ])("formats %s–%s in %s", (startsAt, endsAt, timeZone, expected) => {
    expect(formatOfficeBookingSlot(startsAt, endsAt, timeZone)).toBe(expected);
  });
});
