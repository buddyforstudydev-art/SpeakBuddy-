import type { SQLiteDatabase } from 'expo-sqlite';

import {
  type DailyMinutes,
  type LearningDeadline,
  type LearningGoal,
  type OnboardingDraft,
  type SpeakingComfort,
  isOnboardingDraftComplete,
} from './onboarding';
import { getDatabase } from './database';

type LearnerProfileRow = {
  goal: LearningGoal | null;
  goal_detail: string | null;
  deadline: LearningDeadline | null;
  daily_minutes: DailyMinutes | null;
  native_language_code: string | null;
  native_language_name: string | null;
  speaking_comfort: SpeakingComfort | null;
  onboarding_completed: number;
  diagnostic_status: 'not_started' | 'deferred';
};

export type LearnerProfileState = {
  draft: OnboardingDraft;
  onboardingCompleted: boolean;
  diagnosticStatus: 'not_started' | 'deferred';
};

const blankDraft: OnboardingDraft = {
  goal: null,
  goalDetail: '',
  deadline: null,
  dailyMinutes: null,
  nativeLanguage: null,
  speakingComfort: null,
};

export function createLearnerProfileRepository(
  getDatabaseConnection: () => Promise<SQLiteDatabase>,
) {
  async function loadLearnerProfile(): Promise<LearnerProfileState | null> {
    const database = await getDatabaseConnection();
    const row = await database.getFirstAsync<LearnerProfileRow>(
      'SELECT goal, goal_detail, deadline, daily_minutes, native_language_code, native_language_name, speaking_comfort, onboarding_completed, diagnostic_status FROM learner_profile WHERE learner_id = 1',
    );

    if (!row) return null;

    return {
      draft: {
        goal: row.goal,
        goalDetail: row.goal_detail ?? '',
        deadline: row.deadline,
        dailyMinutes: row.daily_minutes,
        nativeLanguage:
          row.native_language_code && row.native_language_name
            ? { code: row.native_language_code, name: row.native_language_name }
            : null,
        speakingComfort: row.speaking_comfort,
      },
      onboardingCompleted: row.onboarding_completed === 1,
      diagnosticStatus: row.diagnostic_status,
    };
  }

  async function upsertOnboardingDraft(
    database: SQLiteDatabase,
    draft: OnboardingDraft,
    now: string,
  ): Promise<void> {
    await database.runAsync(
      "INSERT INTO learner_profile (learner_id, goal, goal_detail, deadline, daily_minutes, native_language_code, native_language_name, speaking_comfort, onboarding_completed, diagnostic_status, created_at, updated_at) VALUES (1, ?, ?, ?, ?, ?, ?, ?, 0, 'not_started', ?, ?) ON CONFLICT(learner_id) DO UPDATE SET goal = excluded.goal, goal_detail = excluded.goal_detail, deadline = excluded.deadline, daily_minutes = excluded.daily_minutes, native_language_code = excluded.native_language_code, native_language_name = excluded.native_language_name, speaking_comfort = excluded.speaking_comfort, updated_at = excluded.updated_at",
      draft.goal,
      draft.goalDetail.trim() || null,
      draft.deadline,
      draft.dailyMinutes,
      draft.nativeLanguage?.code ?? null,
      draft.nativeLanguage?.name ?? null,
      draft.speakingComfort,
      now,
      now,
    );
  }

  async function saveOnboardingDraft(draft: OnboardingDraft): Promise<void> {
    const database = await getDatabaseConnection();
    await upsertOnboardingDraft(database, draft, new Date().toISOString());
  }

  async function completeOnboarding(draft: OnboardingDraft): Promise<void> {
    if (!isOnboardingDraftComplete(draft)) {
      throw new Error('Complete all five onboarding answers before continuing.');
    }

    const database = await getDatabaseConnection();
    const now = new Date().toISOString();

    await database.withTransactionAsync(async () => {
      await upsertOnboardingDraft(database, draft, now);
      await database.runAsync(
        'UPDATE learner_profile SET onboarding_completed = 1, onboarding_completed_at = ?, updated_at = ? WHERE learner_id = 1',
        now,
        now,
      );
    });
  }

  async function deferDiagnostic(): Promise<void> {
    const database = await getDatabaseConnection();
    await database.runAsync(
      "UPDATE learner_profile SET diagnostic_status = 'deferred', updated_at = ? WHERE learner_id = 1 AND onboarding_completed = 1",
      new Date().toISOString(),
    );
  }

  async function hasCompletedOnboarding(): Promise<boolean> {
    const profile = await loadLearnerProfile();
    return profile?.onboardingCompleted ?? false;
  }

  return {
    loadLearnerProfile,
    saveOnboardingDraft,
    completeOnboarding,
    deferDiagnostic,
    hasCompletedOnboarding,
  };
}

const learnerProfileRepository = createLearnerProfileRepository(getDatabase);

export const loadLearnerProfile = learnerProfileRepository.loadLearnerProfile;
export const saveOnboardingDraft = learnerProfileRepository.saveOnboardingDraft;
export const completeOnboarding = learnerProfileRepository.completeOnboarding;
export const deferDiagnostic = learnerProfileRepository.deferDiagnostic;
export const hasCompletedOnboarding = learnerProfileRepository.hasCompletedOnboarding;
export const emptyLearnerDraft = blankDraft;
