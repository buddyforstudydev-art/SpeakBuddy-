import {
  loadLearnerProfile as loadProfile,
  hasCompletedOnboarding as checkOnboardingComplete,
  saveOnboardingDraft as saveDraft,
  completeOnboarding as finishOnboarding,
  updateLearnerPreferences as saveLearnerPreferences,
  deferDiagnostic as saveDiagnosticDeferral,
} from '@/data/learnerProfileRepository';
import { presentLearnerProfile } from './profilePresentation';
import type { LearnerProfileState } from '@/data/learnerProfileRepository';

export type { LearnerProfileState };

export function getLearnerProfile(): Promise<LearnerProfileState | null> {
  return loadProfile();
}

export function hasCompletedOnboarding(): Promise<boolean> {
  return checkOnboardingComplete();
}

export function saveOnboardingDraft(draft: Parameters<typeof saveDraft>[0]): Promise<void> {
  return saveDraft(draft);
}

export async function completeOnboarding(draft: Parameters<typeof finishOnboarding>[0]): Promise<void> {
  // The profile repository persists the completed profile and active local
  // session marker in one SQLite transaction.
  await finishOnboarding(draft);
}

export function updateLearnerPreferences(draft: Parameters<typeof saveLearnerPreferences>[0]): Promise<void> {
  return saveLearnerPreferences(draft);
}

export function deferDiagnostic(): Promise<void> {
  return saveDiagnosticDeferral();
}

export async function getLearnerProfilePresentation() {
  return presentLearnerProfile(await loadProfile());
}

export async function getDailyPracticeMinutes(fallback = 10): Promise<number> {
  const profile = await loadProfile();
  return profile?.draft.dailyMinutes ?? fallback;
}
