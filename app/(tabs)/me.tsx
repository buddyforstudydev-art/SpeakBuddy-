import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getLearnerProfilePresentation } from '@/application/learnerProfile';
import { spacing } from '@/design-system/tokens';

export default function MeScreen() {
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof getLearnerProfilePresentation>>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const profileSummary = await getLearnerProfilePresentation();
      setSummary(profileSummary);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h1">Me</AppText>
        <AppText muted>Your learner profile and app preferences stay on this device.</AppText>
      </View>

      {loading ? (
        <StatePanel state="loading" title="Opening your profile" description="Reading your saved onboarding preferences from this device." />
      ) : error ? (
        <StatePanel
          state="error"
          title="Profile could not be opened"
          description="Your saved answers were not changed. Try again."
          actionLabel="Try again"
          onAction={() => { void refreshProfile(); }}
        />
      ) : summary ? (
        <GlassCard>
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
