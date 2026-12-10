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

  type RestDayClaimResult =
    | { status: 'claimed' }
    | { status: 'unavailable' | 'already-used' | 'activity-exists' };

  let claimInFlight: Promise<RestDayClaimResult> | null = null;

  function claimWeeklyRestDay(): Promise<RestDayClaimResult> {
    // Coalesce concurrent taps into one read/claim operation. The repository
    // still enforces the weekly uniqueness rule transactionally.
    if (claimInFlight) return claimInFlight;

    let operation!: Promise<RestDayClaimResult>;
    operation = (async (): Promise<RestDayClaimResult> => {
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
    })().finally(() => {
      if (claimInFlight === operation) claimInFlight = null;
    });

    claimInFlight = operation;
    return operation;
  }

  return { getSnapshot, claimWeeklyRestDay };
}

const service = createStreakService({
  getRecords: getStreakRecords,
  claimRestDay: claimStreakRestDay,
});

export const getPracticeStreakSnapshot = service.getSnapshot;
export const claimWeeklyStreakRestDay = service.claimWeeklyRestDay;
