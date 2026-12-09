import type { LearnerProfileState } from '@/application/learnerProfile';

export type InitialDestination = '/welcome' | '/onboarding' | '/diagnostic' | '/(tabs)/learn';

export function resolveInitialDestination(
  profile: Pick<LearnerProfileState, 'onboardingCompleted' | 'diagnosticStatus'> | null,
  sessionActive = true,
): InitialDestination {
  if (!profile) return '/welcome';
  if (!sessionActive) return '/welcome';
  if (!profile.onboardingCompleted) return '/onboarding';
  if (profile.diagnosticStatus === 'not_started') return '/diagnostic';
  return '/(tabs)/learn';
}

export function canEnterLearnerTabs(
  onboardingCompleted: boolean,
  sessionActive = true,
): boolean {
  return onboardingCompleted && sessionActive;
}
