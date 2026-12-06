import {
  comfortOptions,
  deadlines,
  learningGoals,
  type OnboardingDraft,
} from '../data/onboarding';
import type { LearnerProfileState } from '../data/learnerProfileRepository';

export type LearnerProfilePresentation = {
  isDeviceLocal: true;
  goal: string;
  goalDetail: string | null;
  deadline: string;
  dailyPractice: string;
  nativeLanguage: string;
  speakingComfort: string;
  diagnosticStatus: 'Deferred' | 'Not yet attempted';
};

function findLabel<T extends string>(
  options: { value: T; label: string }[],
  value: T | null,
): string {
  if (!value) return 'Not set';
  return options.find((option) => option.value === value)?.label ?? 'Not available';
}

export function presentLearnerProfile(
  profile: LearnerProfileState | null,
): LearnerProfilePresentation | null {
  if (!profile || !profile.onboardingCompleted) return null;

  const draft: OnboardingDraft = profile.draft;

  return {
    isDeviceLocal: true,
    goal: findLabel(learningGoals, draft.goal),
    goalDetail: draft.goalDetail.trim() || null,
    deadline: findLabel(deadlines, draft.deadline),
    dailyPractice: draft.dailyMinutes === null
      ? 'Not set'
      : `${draft.dailyMinutes} minutes per day`,
    nativeLanguage: draft.nativeLanguage?.name ?? 'Not set',
    speakingComfort: findLabel(comfortOptions, draft.speakingComfort),
    diagnosticStatus: profile.diagnosticStatus === 'deferred'
      ? 'Deferred'
      : 'Not yet attempted',
  };
}
