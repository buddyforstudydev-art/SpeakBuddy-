import { createApplicationError } from '../domain/applicationError';
import {
  isOnboardingDraftComplete,
  nativeLanguages,
  type DailyMinutes,
  type LearningDeadline,
  type LearningGoal,
  type OnboardingDraft,
  type SpeakingComfort,
} from './onboarding';

export type PersistedLearnerProfileRow = Readonly<{
  goal: LearningGoal | null;
  goal_detail: string | null;
  deadline: LearningDeadline | null;
  daily_minutes: DailyMinutes | null;
  native_language_code: string | null;
  native_language_name: string | null;
  speaking_comfort: SpeakingComfort | null;
  onboarding_completed: 0 | 1;
  diagnostic_status: 'not_started' | 'deferred';
}>;

const ROW_KEYS = [
  'goal', 'goal_detail', 'deadline', 'daily_minutes',
  'native_language_code', 'native_language_name', 'speaking_comfort',
  'onboarding_completed', 'diagnostic_status',
] as const;

const GOALS: readonly LearningGoal[] = ['everyday', 'education', 'interviews', 'work', 'fluency', 'other'];
const DEADLINES: readonly LearningDeadline[] = ['asap', 'one_month', 'three_months', 'six_months', 'none'];
const DAILY_MINUTES: readonly DailyMinutes[] = [5, 10, 15, 20, 30];
const COMFORT: readonly SpeakingComfort[] = [
  'not_speaking', 'words_only', 'simple_sentences', 'short_conversation', 'hesitant', 'comfortable',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const DRAFT_KEYS = [
  'goal', 'goalDetail', 'deadline', 'dailyMinutes', 'nativeLanguage', 'speakingComfort',
] as const;

function isNativeLanguageSelection(value: unknown): value is OnboardingDraft['nativeLanguage'] {
  if (value === null) return true;
  if (!isRecord(value)) return false;
  const keys = Object.keys(value);
  if (keys.length !== 2 || !keys.includes('code') || !keys.includes('name')) return false;
  if (typeof value.code !== 'string' || typeof value.name !== 'string') return false;
  if (value.name.trim().length < 2 || value.name.length > 100) return false;
  if (value.code === 'other') return true;

  const option = nativeLanguages.find((language) => language.code === value.code);
  return Boolean(
    option &&
    (option.name === value.name || option.name.split(' · ')[0] === value.name),
  );
}

/**
 * Runtime guard for onboarding values crossing the repository boundary.
 * Partial drafts are supported, but every supplied value must be allowlisted.
 */
export function isValidOnboardingDraft(value: unknown): value is OnboardingDraft {
  if (!isRecord(value)) return false;
  const keys = Object.keys(value);
  if (keys.length !== DRAFT_KEYS.length || keys.some((key) => !DRAFT_KEYS.includes(key as typeof DRAFT_KEYS[number]))) {
    return false;
  }
  if (!isNullableEnum(value.goal, GOALS)) return false;
  if (typeof value.goalDetail !== 'string' || value.goalDetail.length > 500) return false;
  if (!isNullableEnum(value.deadline, DEADLINES)) return false;
  if (value.dailyMinutes !== null && !DAILY_MINUTES.includes(value.dailyMinutes as DailyMinutes)) return false;
  if (!isNativeLanguageSelection(value.nativeLanguage)) return false;
  if (!isNullableEnum(value.speakingComfort, COMFORT)) return false;
  return true;
}

/** Runtime guard for operations that require all five onboarding answers. */
export function isCompleteOnboardingDraft(value: unknown): value is OnboardingDraft {
  return isValidOnboardingDraft(value) && isOnboardingDraftComplete(value);
}

function isNullableEnum<T extends string>(value: unknown, values: readonly T[]): value is T | null {
  return value === null || (typeof value === 'string' && values.includes(value as T));
}

function isNullableText(value: unknown, maxLength: number): value is string | null {
  return value === null || (typeof value === 'string' && value.length <= maxLength);
}

function isLanguageCode(value: unknown): value is string | null {
  return value === null || (
    typeof value === 'string' &&
    (value === 'other' || nativeLanguages.some((language) => language.code === value))
  );
}

function isLanguageName(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && value.trim().length > 0 && value.length <= 100);
}

function isValidPersistedLanguagePair(code: unknown, name: unknown): boolean {
  if (code === null || name === null) return code === null && name === null;
  if (!isLanguageCode(code) || !isLanguageName(name)) return false;
  if (code === 'other') return name.trim().length >= 2;

  const option = nativeLanguages.find((language) => language.code === code);
  return Boolean(
    option &&
    (option.name === name || option.name.split(' · ')[0] === name),
  );
}

export function isPersistedLearnerProfileRow(value: unknown): value is PersistedLearnerProfileRow {
  if (!isRecord(value)) return false;
  const keys = Object.keys(value);
  if (keys.length !== ROW_KEYS.length || keys.some((key) => !ROW_KEYS.includes(key as typeof ROW_KEYS[number]))) {
    return false;
  }
  if (!isNullableEnum(value.goal, GOALS)) return false;
  if (!isNullableText(value.goal_detail, 500)) return false;
  if (!isNullableEnum(value.deadline, DEADLINES)) return false;
  if (value.daily_minutes !== null && !DAILY_MINUTES.includes(value.daily_minutes as DailyMinutes)) return false;
  if (!isValidPersistedLanguagePair(value.native_language_code, value.native_language_name)) return false;
  if (!isNullableEnum(value.speaking_comfort, COMFORT)) return false;
  if (value.onboarding_completed !== 0 && value.onboarding_completed !== 1) return false;
  if (value.diagnostic_status !== 'not_started' && value.diagnostic_status !== 'deferred') return false;
  if (
    value.onboarding_completed === 1 &&
    (!value.goal || !value.deadline || !value.daily_minutes || !value.native_language_code || !value.speaking_comfort)
  ) return false;
  return true;
}

export function parsePersistedLearnerProfileRow(value: unknown): {
  draft: OnboardingDraft;
  onboardingCompleted: boolean;
  diagnosticStatus: 'not_started' | 'deferred';
} {
  if (!isPersistedLearnerProfileRow(value)) {
    throw createApplicationError({
      code: 'DATABASE_CORRUPT',
      category: 'database',
      recoverability: 'terminal_for_feature',
      retryable: false,
      correlationId: 'learner-profile-row',
      safeMessageKey: 'storage.learnerProfileCorrupt',
      context: { feature: 'profile' },
    });
  }

  return {
    draft: {
      goal: value.goal as LearningGoal | null,
      goalDetail: value.goal_detail ?? '',
      deadline: value.deadline as LearningDeadline | null,
      dailyMinutes: value.daily_minutes as DailyMinutes | null,
      nativeLanguage: value.native_language_code && value.native_language_name
        ? { code: value.native_language_code, name: value.native_language_name }
        : null,
      speakingComfort: value.speaking_comfort as SpeakingComfort | null,
    },
    onboardingCompleted: value.onboarding_completed === 1,
    diagnosticStatus: value.diagnostic_status as 'not_started' | 'deferred',
  };
}
