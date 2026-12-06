import { useCallback, useRef } from 'react';
import { router, useFocusEffect } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearnerProfilePresentation } from '@/application/learnerProfile';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { spacing } from '@/design-system/tokens';

export default function ProfileScreen() {
  const loadProfile = useCallback(() => getLearnerProfilePresentation(), []);
  const { state, retry } = useAsyncResource(loadProfile);
  const hasFocusedOnce = useRef(false);

  useFocusEffect(useCallback(() => {
    if (hasFocusedOnce.current) {
      retry();
    } else {
      hasFocusedOnce.current = true;
    }
  }, [retry]));

  const summary = state.status === 'success' ? state.value : null;

  return (
    <Screen>
      <PrimaryButton label="Back to Me" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Me" />
      <ScreenHeader
        eyebrow="YOUR PROFILE · DEVICE LOCAL"
        title="Your learning preferences."
        description="Review and update the answers saved during first-launch setup."
      />

      {state.status === 'loading' ? (
        <StatePanel state="loading" title="Loading profile" description="Reading your local learner profile." />
      ) : state.status === 'error' ? (
        <StatePanel
          state="error"
          title="Profile could not be opened"
          description="The local database did not return your profile. Your data has not been intentionally changed."
          actionLabel="Try again"
          onAction={retry}
        />
      ) : summary ? (
        <>
          <GlassCard variant="soft" style={{ gap: spacing.xs }}>
            <AppText variant="caption" muted>DEVICE-LOCAL PROFILE</AppText>
            <AppText variant="bodySmall" muted>
              Your preferences are stored on this device. Updating them does not assign a proficiency level, repeat the diagnostic or automatically generate a new study plan.
            </AppText>
          </GlassCard>
          <GlassCard>
            <ProfileValueRow label="Learning goal" value={summary.goal} />
            {summary.goalDetail ? <ProfileValueRow label="Additional goal detail" value={summary.goalDetail} /> : null}
            <ProfileValueRow label="Target timeline" value={summary.deadline} />
            <ProfileValueRow label="Daily practice" value={summary.dailyPractice} />
            <ProfileValueRow label="Native language" value={summary.nativeLanguage} />
            <ProfileValueRow label="Speaking comfort (self-reported)" value={summary.speakingComfort} />
            <ProfileValueRow label="Diagnostic status" value={summary.diagnosticStatus} />
          </GlassCard>
          <PrimaryButton label="Edit learning preferences" onPress={() => router.push('/profile/edit')} />
        </>
      ) : (
        <StatePanel
          state="empty"
          title="No completed learner profile"
          description="Complete the five onboarding answers to create your local learning profile."
          actionLabel="Start setup"
          onAction={() => router.replace('/welcome')}
        />
      )}
      <PrimaryButton label="Open Settings" onPress={() => router.push('/settings')} />
    </Screen>
  );
}
