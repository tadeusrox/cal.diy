import dayjs from "@calcom/dayjs";

export type BusinessHours = {
  /** Hour of the day (0-23) the business day starts at, inclusive. */
  startHour: number;
  /** Hour of the day (0-23) the business day ends at, exclusive. */
  endHour: number;
  /** Days of the week considered business days, as returned by `dayjs().day()` (0 = Sunday). */
  weekdays: number[];
};

/**
 * Standard business hours used to warn the booker when the time they picked falls outside of them.
 * They are intentionally not configurable per event type, it is only a hint and never blocks a booking.
 */
export const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  startHour: 9,
  endHour: 18,
  weekdays: [1, 2, 3, 4, 5],
};

/**
 * Checks whether a time slot starts outside of business hours in the given timezone.
 * A false negative is preferred over a false positive, an invalid input is never flagged.
 *
 * @param time - The slot start time in ISO format (UTC).
 * @param timeZone - The timezone the check is done in, usually the booker's one.
 */
export const isOutsideBusinessHours = ({
  time,
  timeZone,
  businessHours = DEFAULT_BUSINESS_HOURS,
}: {
  time: string;
  timeZone: string;
  businessHours?: BusinessHours;
}) => {
  const timeInUtc = dayjs.utc(time);
  if (!timeInUtc.isValid()) return false;

  const timeInTimeZone = timeInUtc.tz(timeZone);

  if (!businessHours.weekdays.includes(timeInTimeZone.day())) return true;

  const minutesIntoTheDay = timeInTimeZone.hour() * 60 + timeInTimeZone.minute();
  return minutesIntoTheDay < businessHours.startHour * 60 || minutesIntoTheDay >= businessHours.endHour * 60;
};
