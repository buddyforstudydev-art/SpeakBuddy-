import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { loadLearnerProfile } from '@/data/learnerProfileRepository';
import { resolveInitialDestination, type InitialDestination } from '@/navigation/guards';

export default function IndexRoute() {
  const { colors } = useSpeakBuddyTheme();
  const [destination, setDestination] = useState<InitialDestination | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadLearnerProfile()
      .then((profile) => {
        if (active) setDestination(resolveInitialDestination(profile));
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, [attempt]);

  if (destination) return <Redirect href={destination} />;

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background, gap: 16 }}>
        <AppText variant="h2">Your learning data could not be opened</AppText>
        <AppText muted>SpeakBuddy stopped before changing anything. Retry to reopen your local learner profile.</AppText>
        <PrimaryButton label="Try again" onPress={() => { setError(false); setDestination(null); setAttempt((value) => value + 1); }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background, gap: 12 }}>
      <ActivityIndicator color={colors.gold} />
      <AppText muted>Preparing your learning space…</AppText>
    </View>
  );
}
