import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { loadLearnerProfile } from '@/data/learnerProfileRepository';
import { presentLearnerProfile } from '@/data/profilePresentation';
import { spacing } from '@/design-system/tokens';

export default function ProfileScreen() {
  const [summary, setSummary] = useState<ReturnType<typeof presentLearnerProfile>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      setSummary(presentLearnerProfile(await loadLearnerProfile()));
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
        <PrimaryButton label="Back to Me" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Me" />
        <AppText variant="caption" muted>YOUR PROFILE</AppText>
        <AppText variant="h1">Your learning preferences.</AppText>
        <AppText muted>These are the answers saved during first-launch setup.</AppText>
      </View>

      {loading ? (
        <StatePanel state="loading" title="Loading profile" description="Reading your local learner profile." />
      ) : error ? (
        <StatePanel
          state="error"
          title="Profile could not be opened"
          description="The local database did not return your profile. Your data has not been intentionally changed."
          actionLabel="Try again"
          onAction={() => { void refreshProfile(); }}
        />
      ) : summary ? (
        <>
          <StatePanel
            state="notice"
            title="Stored on this device"
            description="This is a local learner profile, not a registered cloud account. Editing and plan recalculation are not available in this build."
          />
          <GlassCard>
            <ProfileValueRow label="Learning goal" value={summary.goal} />
            {summary.goalDetail ? <ProfileValueRow label="Additional goal detail" value={summary.goalDetail} /> : null}
            <ProfileValueRow label="Target timeline" value={summary.deadline} />
            <ProfileValueRow label="Daily practice" value={summary.dailyPractice} />
            <ProfileValueRow label="Native language" value={summary.nativeLanguage} />
            <ProfileValueRow label="Speaking comfort (self-reported)" value={summary.speakingComfort} />
            <ProfileValueRow label="Diagnostic status" value={summary.diagnosticStatus} />
          </GlassCard>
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
