import { describe, expect, it } from "vitest";
import { isOutsideBusinessHours } from "./isOutsideBusinessHours";

describe("isOutsideBusinessHours", () => {
  it("should return false for a slot within business hours", () => {
    // Thursday 10:00 in Europe/London
    expect(isOutsideBusinessHours({ time: "2024-02-08T10:00:00.000Z", timeZone: "Europe/London" })).toBe(
      false
    );
  });

  it("should return false for a slot starting exactly when the business day starts", () => {
    expect(isOutsideBusinessHours({ time: "2024-02-08T09:00:00.000Z", timeZone: "Europe/London" })).toBe(
      false
    );
  });

  it("should return true for a slot starting exactly when the business day ends", () => {
    expect(isOutsideBusinessHours({ time: "2024-02-08T18:00:00.000Z", timeZone: "Europe/London" })).toBe(
      true
    );
  });

  it("should return true for a slot before the business day starts", () => {
    expect(isOutsideBusinessHours({ time: "2024-02-08T07:30:00.000Z", timeZone: "Europe/London" })).toBe(
      true
    );
  });

  it("should return true for a slot on a weekend", () => {
    // Saturday 10:00 in Europe/London
    expect(isOutsideBusinessHours({ time: "2024-02-10T10:00:00.000Z", timeZone: "Europe/London" })).toBe(
      true
    );
  });

  it("should evaluate the slot in the given timezone", () => {
    const time = "2024-02-08T22:00:00.000Z";
    // 22:00 on Thursday in London, but 17:00 on Thursday in New York
    expect(isOutsideBusinessHours({ time, timeZone: "Europe/London" })).toBe(true);
    expect(isOutsideBusinessHours({ time, timeZone: "America/New_York" })).toBe(false);
  });

  it("should take a timezone shifting the slot to another day into account", () => {
    // Friday 22:00 UTC is Saturday 07:00 in Tokyo
    expect(isOutsideBusinessHours({ time: "2024-02-09T22:00:00.000Z", timeZone: "Asia/Tokyo" })).toBe(true);
  });

  it("should honor custom business hours", () => {
    const time = "2024-02-10T10:00:00.000Z";
    expect(
      isOutsideBusinessHours({
        time,
        timeZone: "Europe/London",
        businessHours: { startHour: 8, endHour: 20, weekdays: [1, 2, 3, 4, 5, 6] },
      })
    ).toBe(false);
  });

  it("should not flag an invalid time", () => {
    expect(isOutsideBusinessHours({ time: "not-a-date", timeZone: "Europe/London" })).toBe(false);
  });
});
