import {
  buildStreakSummary,
  getDeviceTimeZone,
  getIsoWeekKey,
  getLocalDateKey,
  type StreakSummary,
} from '../domain/streaks';
import { claimStreakRestDay, getStreakRecords } from '../data/streakRepository';

type Repository = {
  getRecords: typeof getStreakRecords;
  claimRestDay: typeof claimStreakRestDay;
};

export function createStreakService(
  repository: Repository,
  clock: () => Date = () => new Date(),
  getTimeZone: () => string = getDeviceTimeZone,
) {
  function getContext() {
    const now = clock();
    if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
      throw new Error('The current local time is unavailable.');
    }
    const timestamp = now.toISOString();
    const timeZone = getTimeZone();
    return {
      now: timestamp,
      timeZone,
      today: getLocalDateKey(timestamp, timeZone),
    };
  }

  async function getSnapshot(): Promise<StreakSummary> {
    const context = getContext();
    const records = await repository.getRecords();
    return buildStreakSummary({
      activities: records.activities,
      restDays: records.restDays,
      today: context.today,
    });
  }

  async function claimWeeklyRestDay(): Promise<
    { status: 'claimed' } |
    { status: 'unavailable' | 'already-used' | 'activity-exists' }
  > {
    const context = getContext();
    const records = await repository.getRecords();
    const summary = buildStreakSummary({
      activities: records.activities,
      restDays: records.restDays,
      today: context.today,
    });
    if (!summary.recoveryDate) return { status: 'unavailable' };
    const status = await repository.claimRestDay({
      localDate: summary.recoveryDate,
      isoWeek: getIsoWeekKey(summary.recoveryDate),
      timeZone: context.timeZone,
      claimedAt: context.now,
    });
    return { status };
  }

  return { getSnapshot, claimWeeklyRestDay };
}

const service = createStreakService({
  getRecords: getStreakRecords,
  claimRestDay: claimStreakRestDay,
});

export const getPracticeStreakSnapshot = service.getSnapshot;
export const claimWeeklyStreakRestDay = service.claimWeeklyRestDay;
