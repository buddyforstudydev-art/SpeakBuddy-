import { useCallback } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

export default function MeScreen() {
  const loadProfile = useCallback(() => getLearnerProfilePresentation(), []);
  const { state, retry } = useAsyncResource(loadProfile);
  const summary = state.status === 'success' ? state.value : null;

  return (
    <Screen>
      <ScreenHeader
        title="Me"
        description="Your learner profile and app preferences stay on this device."
      />

      {state.status === 'loading' ? (
        <StatePanel state="loading" title="Opening your profile" description="Reading your saved onboarding preferences from this device." />
      ) : state.status === 'error' ? (
        <StatePanel
          state="error"
          title="Profile could not be opened"
          description="Your saved answers were not changed. Try again."
          actionLabel="Try again"
          onAction={retry}
        />
      ) : summary ? (
        <GlassCard variant="raised">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Ionicons name="person-circle-outline" size={42} color="#8B7BFF" />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="h3">Your learning profile</AppText>
              <AppText variant="caption" muted>DEVICE-LOCAL PROFILE</AppText>
            </View>
          </View>
          <ProfileValueRow label="Learning goal" value={summary.goal} />
          <ProfileValueRow label="Daily practice" value={summary.dailyPractice} />
          <ProfileValueRow label="Diagnostic" value={summary.diagnosticStatus} />
          <PrimaryButton label="View full profile" onPress={() => router.push('/profile')} />
        </GlassCard>
      ) : (
        <StatePanel
          state="empty"
          title="Your profile is not available"
          description="Complete first-launch setup to create a learner profile on this device."
          actionLabel="Start setup"
          onAction={() => router.replace('/welcome')}
        />
      )}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="caption" muted>APP PREFERENCES</AppText>
        <PrimaryButton label="Settings" variant="secondary" onPress={() => router.push('/settings')} />
      </View>

      {__DEV__ ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="caption" muted>DEVELOPER TOOLS</AppText>
          <PrimaryButton label="Open local storage checks" variant="ghost" onPress={() => router.push('/dev/native-storage-check')} />
          <PrimaryButton label="Open speech input feasibility" variant="ghost" onPress={() => router.push('/dev/speech-capture-check')} />
        </View>
      ) : null}
    </Screen>
  );
}
