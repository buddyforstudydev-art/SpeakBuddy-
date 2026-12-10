import type { SQLiteDatabase } from 'expo-sqlite';

import { createApplicationError } from '../domain/applicationError';
import { loadLearnerProfile } from '../data/learnerProfileRepository';
import { iterateAllLessonAttempts } from '../data/lessonAttemptRepository';
import type { LessonAttemptSnapshot } from '../domain/lessonAttemptLifecycle';
import { getLocalReminderSettings } from '../data/localReminderRepository';
import { getStreakRecords } from '../data/streakRepository';
import { disableDailyReminder, enableDailyReminder } from './localReminders';
import {
  deleteAllLocalLearnerRecords,
  withLocalLearnerDataReadSnapshot,
} from '../data/localLearnerDataRepository';

const MAX_EXPORT_CHARACTERS = 2_000_000;

type Dependencies = {
  getProfile: (database?: SQLiteDatabase) => ReturnType<typeof loadLearnerProfile>;
  iterateAttempts: (database?: SQLiteDatabase) => AsyncIterable<LessonAttemptSnapshot>;
  getReminderSettings: (database?: SQLiteDatabase) => ReturnType<typeof getLocalReminderSettings>;
  getStreakRecords: (database?: SQLiteDatabase) => ReturnType<typeof getStreakRecords>;
  withReadSnapshot?: <T>(read: (database: SQLiteDatabase) => Promise<T>) => Promise<T>;
  disableReminder: typeof disableDailyReminder;
  enableReminder: typeof enableDailyReminder;
  deleteLearnerRecords: typeof deleteAllLocalLearnerRecords;
  now: () => Date;
};

function localExportTooLarge() {
  return createApplicationError({
    code: 'DATABASE_READ_FAILED',
    category: 'database',
    recoverability: 'fallback',
    retryable: false,
    correlationId: 'local-learner-data-export-size',
    safeMessageKey: 'storage.localExportTooLarge',
    context: { feature: 'settings' },
  });
}

export type LocalDataExportPreview = Readonly<{
  profileIncluded: boolean;
  lessonAttemptCount: number;
  practiceDayCount: number;
  protectedRestDayCount: number;
  reminderEnabled: boolean;
  reminderTime: string;
  characterCount: number;
}>;

export function createLocalLearnerDataService(dependencies: Dependencies) {
  async function createExport(): Promise<{ json: string; preview: LocalDataExportPreview }> {
    const collectSnapshot = async (database?: SQLiteDatabase): Promise<{
      json: string;
      preview: LocalDataExportPreview;
    }> => {
      // Every read uses the same transaction connection. The snapshot is
      // established by the first SELECT and remains stable across the cursor.
      const profile = await dependencies.getProfile(database);
      const reminder = await dependencies.getReminderSettings(database);
      const streaks = await dependencies.getStreakRecords(database);

      const practiceDays = new Map<string, { localDate: string; timeZones: Set<string>; activityKinds: Set<string>; activityCount: number }>();
      for (const activity of streaks.activities) {
        const current = practiceDays.get(activity.localDate) ?? {
          localDate: activity.localDate,
          timeZones: new Set<string>(),
          activityKinds: new Set<string>(),
          activityCount: 0,
        };
        current.timeZones.add(activity.timeZone);
        current.activityKinds.add(activity.kind);
        current.activityCount += 1;
        practiceDays.set(activity.localDate, current);
      }

      const practiceConsistency = {
        practiceDays: [...practiceDays.values()].map((day) => ({
          localDate: day.localDate,
          timeZones: [...day.timeZones],
          activityKinds: [...day.activityKinds],
          activityCount: day.activityCount,
        })).sort((a, b) => a.localDate.localeCompare(b.localDate)),
        protectedRestDays: streaks.restDays.map((day) => ({
          localDate: day.localDate,
          isoWeek: day.isoWeek,
          timeZone: day.timeZone,
          claimedAt: day.claimedAt,
        })),
      };
      const reminderPreferences = {
        enabled: reminder.enabled,
        hour: reminder.hour,
        minute: reminder.minute,
      };
      const excludedData = [
        'Microphone audio and audio files',
        'Speech transcripts and typed practice answers',
        'Authentication credentials, because this build has no learner account',
        'Device-local session state; it is app navigation metadata, not an identity or credential',
        'Cloud or remote activity, because this build has no learner sync',
        'Application binaries and separately managed content/model files',
      ];

      // Stream lesson history from the same transaction connection; no
      // unbounded getAllAsync array or complete attempt-snapshot array.
      const prefix = JSON.stringify({
        exportSchemaVersion: 1,
        exportedAt: dependencies.now().toISOString(),
        product: 'SpeakBuddy',
        learnerProfile: profile ? {
          ...profile.draft,
          onboardingCompleted: profile.onboardingCompleted,
          diagnosticStatus: profile.diagnosticStatus,
        } : null,
      }).slice(0, -1) + ',\"lessonHistory\":[';
      const suffix = '],\"reminderPreferences\":' + JSON.stringify(reminderPreferences) +
        ',\"practiceConsistency\":' + JSON.stringify(practiceConsistency) +
        ',\"excludedData\":' + JSON.stringify(excludedData) + '}';
      let lessonHistoryJson = '';
      let historyCharacters = 0;
      let attemptCount = 0;

      for await (const attempt of dependencies.iterateAttempts(database)) {
        const exportedAttempt = {
          lessonId: attempt.lessonId,
          lessonVersion: attempt.lessonVersion,
          status: attempt.status,
          startedAt: attempt.startedAt,
          lastEventAt: attempt.lastEventAt,
          activities: attempt.activities.map((activity) => ({
            activityId: activity.activityId,
            required: activity.required,
            status: activity.status,
          })),
        };
        const fragment = JSON.stringify(exportedAttempt);
        const addedCharacters = fragment.length + (attemptCount > 0 ? 1 : 0);
        if (prefix.length + historyCharacters + addedCharacters + suffix.length > MAX_EXPORT_CHARACTERS) {
          throw localExportTooLarge();
        }
        lessonHistoryJson += (attemptCount > 0 ? ',' : '') + fragment;
        historyCharacters += addedCharacters;
        attemptCount += 1;
      }

      const json = prefix + lessonHistoryJson + suffix;
      if (json.length > MAX_EXPORT_CHARACTERS) throw localExportTooLarge();

      return {
        json,
        preview: {
          profileIncluded: profile !== null,
          lessonAttemptCount: attemptCount,
          practiceDayCount: practiceDays.size,
          protectedRestDayCount: streaks.restDays.length,
          reminderEnabled: reminder.enabled,
          reminderTime: String(reminder.hour).padStart(2, '0') + ':' + String(reminder.minute).padStart(2, '0'),
          characterCount: json.length,
        },
      };
    };

    // Production uses Expo's isolated native transaction. The no-wrapper path
    // is retained only for pure service tests with injected in-memory readers.
    return dependencies.withReadSnapshot
      ? dependencies.withReadSnapshot((database) => collectSnapshot(database))
      : collectSnapshot();
  }
  let deletionInFlight: Promise<void> | null = null;

  function deleteLearnerData(): Promise<void> {
    // Share one destructive operation across rapid repeated taps. This keeps
    // reminder cancellation, SQLite deletion and any rollback reconciliation
    // from interleaving with a second deletion request.
    if (deletionInFlight) return deletionInFlight;

    let operation!: Promise<void>;
    operation = (async () => {
      // Keep the prior reminder state so cross-system work can be reconciled if
      // cancellation or the subsequent SQLite delete transaction fails.
      const reminderBeforeDeletion = await dependencies.getReminderSettings();

      try {
        // Do not delete learner data unless reminder shutdown has completed.
        await dependencies.disableReminder();
        await dependencies.deleteLearnerRecords();
      } catch (originalError) {
        if (reminderBeforeDeletion.enabled) {
          try {
            const restored = await dependencies.enableReminder();
            if (restored.status !== 'enabled') {
              throw new Error('The previous reminder could not be restored.');
            }
          } catch {
            // A device scheduler and SQLite cannot participate in one atomic
            // commit. Surface an explicit typed recovery failure instead of
            // claiming that cross-system deletion was rolled back atomically.
            throw createApplicationError({
              code: 'DATABASE_WRITE_FAILED',
              category: 'database',
              recoverability: 'retry',
              retryable: true,
              correlationId: 'learner-data-delete-reminder-reconciliation',
              safeMessageKey: 'storage.learnerDataDeleteReminderReconciliationFailed',
              context: { feature: 'settings' },
            });
          }
        }

        throw originalError;
      }
    })().finally(() => {
      if (deletionInFlight === operation) deletionInFlight = null;
    });

    deletionInFlight = operation;
    return operation;
  }

  return { createExport, deleteLearnerData };
}

const service = createLocalLearnerDataService({
  getProfile: loadLearnerProfile,
  iterateAttempts: iterateAllLessonAttempts,
  getReminderSettings: getLocalReminderSettings,
  getStreakRecords,
  withReadSnapshot: withLocalLearnerDataReadSnapshot,
  disableReminder: disableDailyReminder,
  enableReminder: enableDailyReminder,
  deleteLearnerRecords: deleteAllLocalLearnerRecords,
  now: () => new Date(),
});

export const createLocalLearnerDataExport = service.createExport;
export const deleteLocalLearnerData = service.deleteLearnerData;
