import {
  getLearnerProfile,
} from './learnerProfile';
import { listAllLessonAttempts } from '../data/lessonAttemptRepository';
import { getLocalReminderSettings } from '../data/localReminderRepository';
import { getStreakRecords } from '../data/streakRepository';
import { disableDailyReminder } from './localReminders';
import { deleteAllLocalLearnerRecords } from '../data/localLearnerDataRepository';

const MAX_EXPORT_CHARACTERS = 2_000_000;

type Dependencies = {
  getProfile: typeof getLearnerProfile;
  listAttempts: typeof listAllLessonAttempts;
  getReminderSettings: typeof getLocalReminderSettings;
  getStreakRecords: typeof getStreakRecords;
  disableReminder: typeof disableDailyReminder;
  deleteLearnerRecords: typeof deleteAllLocalLearnerRecords;
  now: () => Date;
};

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
    const [profile, attempts, reminder, streaks] = await Promise.all([
      dependencies.getProfile(),
      dependencies.listAttempts(),
      dependencies.getReminderSettings(),
      dependencies.getStreakRecords(),
    ]);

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

    const bundle = {
      exportSchemaVersion: 1,
      exportedAt: dependencies.now().toISOString(),
      product: 'SpeakBuddy',
      learnerProfile: profile ? {
        ...profile.draft,
        onboardingCompleted: profile.onboardingCompleted,
        diagnosticStatus: profile.diagnosticStatus,
      } : null,
      lessonHistory: attempts.map((attempt) => ({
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
      })),
      reminderPreferences: {
        enabled: reminder.enabled,
        hour: reminder.hour,
        minute: reminder.minute,
      },
      practiceConsistency: {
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
      },
      excludedData: [
        'Microphone audio and audio files',
        'Speech transcripts and typed practice answers',
        'Authentication credentials, because this build has no learner account',
        'Cloud or remote activity, because this build has no learner sync',
        'Application binaries and separately managed content/model files',
      ],
    };

    const json = JSON.stringify(bundle, null, 2);
    if (json.length > MAX_EXPORT_CHARACTERS) {
      throw new RangeError('The local export is too large to share safely in one Android share action.');
    }

    return {
      json,
      preview: {
        profileIncluded: profile !== null,
        lessonAttemptCount: attempts.length,
        practiceDayCount: practiceDays.size,
        protectedRestDayCount: streaks.restDays.length,
        reminderEnabled: reminder.enabled,
        reminderTime: String(reminder.hour).padStart(2, '0') + ':' + String(reminder.minute).padStart(2, '0'),
        characterCount: json.length,
      },
    };
  }

  async function deleteLearnerData(): Promise<void> {
    // Cancel the scheduled OS notification first. If cancellation fails,
    // do not erase the learner's local records.
    await dependencies.disableReminder();
    await dependencies.deleteLearnerRecords();
  }

  return { createExport, deleteLearnerData };
}

const service = createLocalLearnerDataService({
  getProfile: getLearnerProfile,
  listAttempts: listAllLessonAttempts,
  getReminderSettings: getLocalReminderSettings,
  getStreakRecords,
  disableReminder: disableDailyReminder,
  deleteLearnerRecords: deleteAllLocalLearnerRecords,
  now: () => new Date(),
});

export const createLocalLearnerDataExport = service.createExport;
export const deleteLocalLearnerData = service.deleteLearnerData;
