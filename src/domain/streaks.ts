export type StreakActivityKind = 'lesson_activity' | 'vocabulary_review' | 'speaking_session';

export type StreakActivityRecord = Readonly<{
  eventId: string;
  localDate: string;
  timeZone: string;
  kind: StreakActivityKind;
  sourceId: string;
}>;

export type StreakRestDayRecord = Readonly<{
  localDate: string;
  isoWeek: string;
  timeZone: string;
  claimedAt: string;
}>;

export type StreakSummary = Readonly<{
  hasAnyActivity: boolean;
  currentStreakDays: number;
  currentPracticeDays: number;
  currentRestDays: number;
  longestStreakDays: number;
  totalPracticeDays: number;
  restDaysUsedThisWeek: number;
  recoveryDate: string | null;
}>;

export type StreakRecords = Readonly<{
  activities: readonly StreakActivityRecord[];
  restDays: readonly StreakRestDayRecord[];
}>;

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const TIMESTAMP_PATTERN = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.(\\d{1,3}))?(Z|([+-])(\\d{2}):(\\d{2}))$/;
const ACTIVITY_KINDS: readonly StreakActivityKind[] = [
  'lesson_activity',
  'vocabulary_review',
  'speaking_session',
];

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= daysInMonth[month - 1];
}

export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim() === '') return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value }).format(new Date(0));
    return true;
  } catch {
    return false;
  }
}

/**
 * Strict ISO-8601 timestamp validation for persisted and incoming learner data.
 * Requires a real calendar date, valid clock time and explicit bounded UTC offset.
 */
export function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = TIMESTAMP_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offset = match[8];

  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > daysInMonth[month - 1]) return false;

  if (offset !== 'Z') {
    const offsetHours = Number(match[10]);
    const offsetMinutes = Number(match[11]);
    if (
      offsetHours > 14 ||
      offsetMinutes > 59 ||
      (offsetHours === 14 && offsetMinutes !== 0)
    ) return false;
  }

  return Number.isFinite(Date.parse(value));
}

function assertTimestamp(value: string, label: string): void {
  if (!isValidIsoTimestamp(value)) {
    throw new Error(label + ' must be a valid ISO 8601 timestamp with an explicit time zone.');
  }
}

export function getLocalDateKey(timestamp: string, timeZone: string): string {
  assertTimestamp(timestamp, 'Event time');
  if (!isValidTimeZone(timeZone)) throw new Error('A valid IANA time zone is required.');
  const parts = new Intl.DateTimeFormat('en', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(Date.parse(timestamp)));
  const values = new Map(parts.map((part) => [part.type, part.value]));
  const result = values.get('year') + '-' + values.get('month') + '-' + values.get('day');
  if (!isValidDateKey(result)) throw new Error('The local activity date could not be resolved.');
  return result;
}

export function getDeviceTimeZone(): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!isValidTimeZone(timeZone)) throw new Error('The device time zone is unavailable.');
  return timeZone;
}

export function getIsoWeekKey(localDate: string): string {
  if (!isValidDateKey(localDate)) throw new Error('A valid local calendar date is required.');
  const [year, month, day] = localDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - weekday + 3);
  const isoYear = date.getUTCFullYear();
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4));
  const firstWeekday = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstWeekday + 3);
  const week = 1 + Math.round((date.getTime() - firstThursday.getTime()) / 604800000);
  return isoYear + '-W' + String(week).padStart(2, '0');
}

function addDays(localDate: string, offset: number): string {
  const [year, month, day] = localDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset));
  return date.getUTCFullYear() + '-' +
    String(date.getUTCMonth() + 1).padStart(2, '0') + '-' +
    String(date.getUTCDate()).padStart(2, '0');
}

function assertActivityRecord(value: StreakActivityRecord): void {
  if (!value || typeof value.eventId !== 'string' || !IDENTIFIER_PATTERN.test(value.eventId) ||
      typeof value.sourceId !== 'string' || !IDENTIFIER_PATTERN.test(value.sourceId)) {
    throw new Error('Streak activity identifiers are invalid.');
  }
  if (!isValidDateKey(value.localDate) || !isValidTimeZone(value.timeZone)) {
    throw new Error('Streak activity date or time zone is invalid.');
  }
  if (!ACTIVITY_KINDS.includes(value.kind)) throw new Error('Streak activity kind is invalid.');
}

function assertRestDayRecord(value: StreakRestDayRecord): void {
  if (!value || !isValidDateKey(value.localDate) || !isValidTimeZone(value.timeZone)) {
    throw new Error('Streak rest-day date or time zone is invalid.');
  }
  if (value.isoWeek !== getIsoWeekKey(value.localDate)) {
    throw new Error('Streak rest-day week does not match its local date.');
  }
  assertTimestamp(value.claimedAt, 'Rest-day claim time');
}

/**
 * Production lesson versions use the approved: prefix only after the content
 * release gate has accepted the lesson manifest and its rights metadata.
 */
export function isApprovedLessonVersion(value: string): boolean {
  return typeof value === 'string' &&
    /^approved:[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
}

/**
 * A streak day needs at least one completed learning activity from an approved
 * source. The repository never records preview-v1 lesson events here.
 */
export function buildStreakSummary(input: {
  activities: readonly StreakActivityRecord[];
  restDays: readonly StreakRestDayRecord[];
  today: string;
}): StreakSummary {
  if (!Array.isArray(input.activities) || !Array.isArray(input.restDays)) {
    throw new Error('Streak records must be arrays.');
  }
  if (!isValidDateKey(input.today)) throw new Error('Today must be a valid local calendar date.');

  const eventIds = new Set<string>();
  const activityDates = new Set<string>();
  for (const activity of input.activities) {
    assertActivityRecord(activity);
    if (eventIds.has(activity.eventId)) throw new Error('Streak event IDs must be unique.');
    eventIds.add(activity.eventId);
    activityDates.add(activity.localDate);
  }

  const restDates = new Set<string>();
  const restWeeks = new Set<string>();
  for (const restDay of input.restDays) {
    assertRestDayRecord(restDay);
    if (restDates.has(restDay.localDate) || restWeeks.has(restDay.isoWeek)) {
      throw new Error('A learner may use only one rest day per ISO week.');
    }
    if (activityDates.has(restDay.localDate)) {
      throw new Error('A date with completed learning activity cannot also be a rest day.');
    }
    restDates.add(restDay.localDate);
    restWeeks.add(restDay.isoWeek);
  }
  for (const restDay of input.restDays) {
    if (!activityDates.has(addDays(restDay.localDate, -1))) {
      throw new Error('A protected rest day must immediately follow a real practice day.');
    }
  }

  const coveredDates = new Set([...activityDates, ...restDates]);
  const sortedDates = [...coveredDates].sort();
  let longestStreakDays = 0;
  let runLength = 0;
  let runHasPractice = false;
  let previousDate: string | null = null;

  for (const localDate of sortedDates) {
    if (previousDate !== null && addDays(previousDate, 1) === localDate) {
      runLength += 1;
    } else {
      if (runHasPractice) longestStreakDays = Math.max(longestStreakDays, runLength);
      runLength = 1;
      runHasPractice = false;
    }
    if (activityDates.has(localDate)) runHasPractice = true;
    previousDate = localDate;
  }
  if (runHasPractice) longestStreakDays = Math.max(longestStreakDays, runLength);

  const todayWeek = getIsoWeekKey(input.today);
  const restDaysUsedThisWeek = input.restDays.filter((day) => day.isoWeek === todayWeek).length;
  const todayIsCovered = coveredDates.has(input.today);
  let cursor = todayIsCovered ? input.today : addDays(input.today, -1);
  let currentStreakDays = 0;
  let currentPracticeDays = 0;
  let currentRestDays = 0;

  while (coveredDates.has(cursor)) {
    currentStreakDays += 1;
    if (activityDates.has(cursor)) currentPracticeDays += 1;
    else currentRestDays += 1;
    cursor = addDays(cursor, -1);
  }

  if (currentPracticeDays === 0) {
    currentStreakDays = 0;
    currentRestDays = 0;
  }

  const yesterday = addDays(input.today, -1);
  const dayBeforeYesterday = addDays(input.today, -2);
  const yesterdayWeek = getIsoWeekKey(yesterday);
  const recoveryDate =
    !activityDates.has(yesterday) &&
    !restDates.has(yesterday) &&
    !restWeeks.has(yesterdayWeek) &&
    activityDates.has(dayBeforeYesterday)
      ? yesterday
      : null;

  return {
    hasAnyActivity: activityDates.size > 0,
    currentStreakDays,
    currentPracticeDays,
    currentRestDays,
    longestStreakDays,
    totalPracticeDays: activityDates.size,
    restDaysUsedThisWeek,
    recoveryDate,
  };
}
