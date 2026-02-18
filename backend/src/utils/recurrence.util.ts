import {
  RecurrenceRule,
  GeneratedOccurrence,
  WeekDay,
  TimeSlot,
} from "../types";

const WEEKDAY_MAP: Record<WeekDay, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

const formatDate = (date: Date): string => {
  return date.toISOString().split("T")[0];
};

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const parseTime = (timeStr: string): { hours: number; minutes: number } => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return { hours, minutes };
};

const createDateTime = (date: Date, timeStr: string): Date => {
  const { hours, minutes } = parseTime(timeStr);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
};

const createOccurrence = (
  date: Date,
  slot: TimeSlot,
  scheduleId: string,
  title: string,
  description: string | undefined,
  instructor: GeneratedOccurrence["instructor"],
  room: GeneratedOccurrence["room"],
  color: string | undefined,
  recurrenceType: GeneratedOccurrence["recurrenceType"],
): GeneratedOccurrence => ({
  scheduleId,
  title,
  description,
  instructor,
  room,
  date: formatDate(date),
  startTime: slot.startTime,
  endTime: slot.endTime,
  startDateTime: createDateTime(date, slot.startTime),
  endDateTime: createDateTime(date, slot.endTime),
  color,
  recurrenceType,
});

export const generateOccurrences = (
  rule: RecurrenceRule,
  scheduleId: string,
  title: string,
  description: string | undefined,
  instructor: GeneratedOccurrence["instructor"],
  room: GeneratedOccurrence["room"],
  color: string | undefined,
  rangeStart?: Date,
  rangeEnd?: Date,
): GeneratedOccurrence[] => {
  const occurrences: GeneratedOccurrence[] = [];
  const { type, timeSlots } = rule;

  const effectiveStart =
    rangeStart && rangeStart > rule.startDate ? rangeStart : rule.startDate;

  const effectiveEnd = rangeEnd
    ? rule.endDate
      ? new Date(Math.min(rangeEnd.getTime(), rule.endDate.getTime()))
      : rangeEnd
    : rule.endDate || addDays(rule.startDate, 365);

  const MAX_OCCURRENCES = rule.occurrenceCount || 1000;

  if (type === "none") {
    const date = rule.startDate;
    const rangeFrom = rangeStart || new Date(0);
    const rangeTo = rangeEnd || new Date("9999-12-31");
    if (date >= rangeFrom && date <= rangeTo) {
      for (const slot of timeSlots) {
        occurrences.push(
          createOccurrence(
            date,
            slot,
            scheduleId,
            title,
            description,
            instructor,
            room,
            color,
            "none",
          ),
        );
      }
    }
    return occurrences;
  }

  if (type === "daily") {
    const interval = rule.interval || 1;
    let current = new Date(effectiveStart);
    let count = 0;

    while (current <= effectiveEnd && count < MAX_OCCURRENCES) {
      for (const slot of timeSlots) {
        occurrences.push(
          createOccurrence(
            current,
            slot,
            scheduleId,
            title,
            description,
            instructor,
            room,
            color,
            "daily",
          ),
        );
        count++;
        if (count >= MAX_OCCURRENCES) break;
      }
      current = addDays(current, interval);
    }
    return occurrences;
  }

  if (type === "weekly" || type === "custom") {
    if (!rule.weekDays || rule.weekDays.length === 0) return occurrences;

    const targetDays = new Set(rule.weekDays.map((d) => WEEKDAY_MAP[d]));
    let current = new Date(effectiveStart);
    let count = 0;

    while (current <= effectiveEnd && count < MAX_OCCURRENCES) {
      if (targetDays.has(current.getDay())) {
        for (const slot of timeSlots) {
          occurrences.push(
            createOccurrence(
              current,
              slot,
              scheduleId,
              title,
              description,
              instructor,
              room,
              color,
              type,
            ),
          );
          count++;
          if (count >= MAX_OCCURRENCES) break;
        }
      }
      current = addDays(current, 1);
    }
    return occurrences;
  }

  if (type === "monthly") {
    if (!rule.monthDays || rule.monthDays.length === 0) return occurrences;

    const targetDays = new Set(rule.monthDays);
    let current = new Date(effectiveStart);
    let count = 0;

    while (current <= effectiveEnd && count < MAX_OCCURRENCES) {
      if (targetDays.has(current.getDate())) {
        for (const slot of timeSlots) {
          occurrences.push(
            createOccurrence(
              current,
              slot,
              scheduleId,
              title,
              description,
              instructor,
              room,
              color,
              "monthly",
            ),
          );
          count++;
          if (count >= MAX_OCCURRENCES) break;
        }
      }
      current = addDays(current, 1);
    }
    return occurrences;
  }

  return occurrences;
};

export const checkTimeConflict = (
  existingStart: Date,
  existingEnd: Date,
  newStart: Date,
  newEnd: Date,
): boolean => {
  return newStart < existingEnd && newEnd > existingStart;
};
