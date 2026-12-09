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
import { resumeLocalLearnerSession } from '@/application/localLearnerSession';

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
  await finishOnboarding(draft);
  const resumed = await resumeLocalLearnerSession();
  if (!resumed) throw new Error('The completed local learner profile could not start its session.');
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
