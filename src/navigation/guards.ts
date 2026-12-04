import type { LearnerProfileState } from '@/application/learnerProfile';

export type InitialDestination = '/welcome' | '/onboarding' | '/diagnostic' | '/(tabs)/learn';

export function resolveInitialDestination(
  profile: Pick<LearnerProfileState, 'onboardingCompleted' | 'diagnosticStatus'> | null,
): InitialDestination {
  if (!profile) return '/welcome';
  if (!profile.onboardingCompleted) return '/onboarding';
  if (profile.diagnosticStatus === 'not_started') return '/diagnostic';
  return '/(tabs)/learn';
}

export function canEnterLearnerTabs(onboardingCompleted: boolean): boolean {
  return onboardingCompleted;
}
