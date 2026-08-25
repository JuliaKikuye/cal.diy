import dayjs from "@calcom/dayjs";
import type { TimeFormat } from "@calcom/lib/timeFormat";

const WEEK_DAY_TRANSLATION_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

/**
 * A fixed range on purpose: the booker only ever sees slots the organizer opened, so the point
 * of this range is the booker's own local day. A slot that is 10 AM for the organizer can be
 * 3 AM for someone booking from another timezone.
 * `weekDays` follows dayjs' convention where 0 is Sunday.
 */
export const BUSINESS_HOURS = {
  startHour: 9,
  endHour: 18,
  weekDays: [1, 2, 3, 4, 5],
};

/**
 * Whether the given slot falls outside business hours when read in the booker's timezone.
 * Returns false whenever the slot can't be interpreted, so an unparseable value never
 * produces a misleading warning.
 */
export const isOutsideBusinessHours = ({
  slotInIso,
  timeZone,
}: {
  slotInIso: string | null;
  timeZone: string;
}) => {
  if (!slotInIso) return false;

  const slotInUtc = dayjs.utc(slotInIso);
  if (!slotInUtc.isValid()) return false;

  const slot = slotInUtc.tz(timeZone);
  if (!BUSINESS_HOURS.weekDays.includes(slot.day())) return true;

  const slotHour = slot.hour() + slot.minute() / 60;
  return slotHour < BUSINESS_HOURS.startHour || slotHour >= BUSINESS_HOURS.endHour;
};

/**
 * Human readable pieces of BUSINESS_HOURS, so the copy shown to the booker stays in sync
 * with the range used to detect the warning.
 */
export const getBusinessHoursSummary = ({ timeFormat }: { timeFormat: TimeFormat }) => {
  const businessDays = [...BUSINESS_HOURS.weekDays].sort((dayA, dayB) => dayA - dayB);
  const startOfDay = dayjs().startOf("day");

  return {
    firstDayTranslationKey: WEEK_DAY_TRANSLATION_KEYS[businessDays[0]],
    lastDayTranslationKey: WEEK_DAY_TRANSLATION_KEYS[businessDays[businessDays.length - 1]],
    startTime: startOfDay.hour(BUSINESS_HOURS.startHour).format(timeFormat),
    endTime: startOfDay.hour(BUSINESS_HOURS.endHour).format(timeFormat),
  };
};
