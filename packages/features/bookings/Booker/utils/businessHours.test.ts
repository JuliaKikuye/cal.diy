import { TimeFormat } from "@calcom/lib/timeFormat";
import { describe, expect, it } from "vitest";
import { getBusinessHoursSummary, isOutsideBusinessHours } from "./businessHours";

// 2024-02-07 is a Wednesday. America/Sao_Paulo is UTC-3 all year round.
const BOOKER_TIMEZONE = "America/Sao_Paulo";

describe("isOutsideBusinessHours", () => {
  it("should return false when no slot is selected", () => {
    expect(isOutsideBusinessHours({ slotInIso: null, timeZone: BOOKER_TIMEZONE })).toBe(false);
  });

  it("should return false when the slot is not a parseable date", () => {
    expect(isOutsideBusinessHours({ slotInIso: "not-a-date", timeZone: BOOKER_TIMEZONE })).toBe(false);
  });

  it("should return false for a weekday slot within business hours", () => {
    // Wednesday 10:00 AM
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-07T13:00:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      false
    );
  });

  it("should return true for a weekday slot before business hours", () => {
    // Wednesday 08:30 AM
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-07T11:30:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      true
    );
  });

  it("should treat the start of business hours as within business hours", () => {
    // Wednesday 09:00 AM
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-07T12:00:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      false
    );
  });

  it("should treat a slot starting at the end of business hours as outside", () => {
    // Wednesday 06:00 PM
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-07T21:00:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      true
    );
  });

  it("should return false for the last slot that still starts within business hours", () => {
    // Wednesday 05:45 PM
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-07T20:45:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      false
    );
  });

  it("should return true for weekend slots even within business hours", () => {
    // Saturday and Sunday, both 10:00 AM
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-10T13:00:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      true
    );
    expect(isOutsideBusinessHours({ slotInIso: "2024-02-11T13:00:00.000Z", timeZone: BOOKER_TIMEZONE })).toBe(
      true
    );
  });

  describe("booker timezone", () => {
    it("should evaluate the same instant differently per timezone", () => {
      const slotInIso = "2024-02-07T13:00:00.000Z";

      // 10:00 AM in São Paulo, 10:00 PM in Tokyo
      expect(isOutsideBusinessHours({ slotInIso, timeZone: BOOKER_TIMEZONE })).toBe(false);
      expect(isOutsideBusinessHours({ slotInIso, timeZone: "Asia/Tokyo" })).toBe(true);
    });

    it("should use the day of the week in the booker timezone", () => {
      // Thursday in UTC, but Wednesday 11:00 PM in São Paulo and Thursday 11:00 AM in Tokyo
      const slotInIso = "2024-02-08T02:00:00.000Z";

      expect(isOutsideBusinessHours({ slotInIso, timeZone: BOOKER_TIMEZONE })).toBe(true);
      expect(isOutsideBusinessHours({ slotInIso, timeZone: "Asia/Tokyo" })).toBe(false);
    });
  });
});

describe("getBusinessHoursSummary", () => {
  it("should return the first and last business day translation keys", () => {
    const summary = getBusinessHoursSummary({ timeFormat: TimeFormat.TWELVE_HOUR });

    expect(summary.firstDayTranslationKey).toBe("monday");
    expect(summary.lastDayTranslationKey).toBe("friday");
  });

  it("should format the range using the booker time format", () => {
    expect(getBusinessHoursSummary({ timeFormat: TimeFormat.TWELVE_HOUR })).toMatchObject({
      startTime: "9:00am",
      endTime: "6:00pm",
    });

    expect(getBusinessHoursSummary({ timeFormat: TimeFormat.TWENTY_FOUR_HOUR })).toMatchObject({
      startTime: "09:00",
      endTime: "18:00",
    });
  });
});
