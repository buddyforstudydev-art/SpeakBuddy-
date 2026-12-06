import type { SQLiteDatabase } from 'expo-sqlite';

import {
  type OnboardingDraft,
  comfortOptions,
  dailyMinutesOptions,
  deadlines,
  isOnboardingDraftComplete,
  learningGoals,
  nativeLanguages,
} from './onboarding';
import { getDatabase } from './database';
import { parsePersistedLearnerProfileRow } from './learnerProfileValidator';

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

function isValidLearnerPreferences(draft: OnboardingDraft): boolean {
  const language = draft.nativeLanguage;
  return Boolean(
    isOnboardingDraftComplete(draft) &&
    learningGoals.some((option) => option.value === draft.goal) &&
    deadlines.some((option) => option.value === draft.deadline) &&
    dailyMinutesOptions.includes(draft.dailyMinutes as (typeof dailyMinutesOptions)[number]) &&
    comfortOptions.some((option) => option.value === draft.speakingComfort) &&
    typeof draft.goalDetail === 'string' &&
    draft.goalDetail.length <= 500 &&
    language &&
    typeof language.code === 'string' &&
    typeof language.name === 'string' &&
    language.name.trim().length >= 2 &&
    language.name.length <= 100 &&
    (language.code === 'other' || nativeLanguages.some((option) =>
      option.code === language.code &&
      (option.name === language.name || option.name.split(' · ')[0] === language.name)
    )),
  );
}

export function createLearnerProfileRepository(
  getDatabaseConnection: () => Promise<SQLiteDatabase>,
) {
  async function loadLearnerProfile(): Promise<LearnerProfileState | null> {
    const database = await getDatabaseConnection();
    const row = await database.getFirstAsync<unknown>(
      'SELECT goal, goal_detail, deadline, daily_minutes, native_language_code, native_language_name, speaking_comfort, onboarding_completed, diagnostic_status FROM learner_profile WHERE learner_id = 1',
    );

    if (!row) return null;

    return parsePersistedLearnerProfileRow(row);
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

  /**
   * Updates only learner preferences. Onboarding completion, diagnostic status
   * and completion timestamp are intentionally preserved. No plan or
   * assessment is recalculated by this local profile edit.
   */
  async function updateLearnerPreferences(draft: OnboardingDraft): Promise<void> {
    if (!isValidLearnerPreferences(draft)) {
      throw new Error('Review your learning preferences and complete each required answer.');
    }

    const database = await getDatabaseConnection();
    const now = new Date().toISOString();

    await database.withTransactionAsync(async () => {
      const current = await database.getFirstAsync<{ onboarding_completed: number }>(
        'SELECT onboarding_completed FROM learner_profile WHERE learner_id = 1',
      );
      if (!current || current.onboarding_completed !== 1) {
        throw new Error('A completed learner profile is required before preferences can be edited.');
      }

      const result = await database.runAsync(
        'UPDATE learner_profile SET goal = ?, goal_detail = ?, deadline = ?, daily_minutes = ?, native_language_code = ?, native_language_name = ?, speaking_comfort = ?, updated_at = ? WHERE learner_id = 1 AND onboarding_completed = 1',
        draft.goal,
        draft.goalDetail.trim() || null,
        draft.deadline,
        draft.dailyMinutes,
        draft.nativeLanguage?.code ?? null,
        draft.nativeLanguage?.name.trim() ?? null,
        draft.speakingComfort,
        now,
      );

      if (result.changes !== 1) {
        throw new Error('Your learner preferences were not saved. Reload the profile and try again.');
      }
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
    updateLearnerPreferences,
    deferDiagnostic,
    hasCompletedOnboarding,
  };
}

const learnerProfileRepository = createLearnerProfileRepository(getDatabase);

export const loadLearnerProfile = learnerProfileRepository.loadLearnerProfile;
export const saveOnboardingDraft = learnerProfileRepository.saveOnboardingDraft;
export const completeOnboarding = learnerProfileRepository.completeOnboarding;
export const updateLearnerPreferences = learnerProfileRepository.updateLearnerPreferences;
export const deferDiagnostic = learnerProfileRepository.deferDiagnostic;
export const hasCompletedOnboarding = learnerProfileRepository.hasCompletedOnboarding;
export const emptyLearnerDraft = blankDraft;
