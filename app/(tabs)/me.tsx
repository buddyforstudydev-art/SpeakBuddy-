import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { spacing } from '@/design-system/tokens';

export default function MeScreen() {
  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h1">Me</AppText>
        <AppText muted>Manage your learner profile, preferences and app settings.</AppText>
      </View>
      <GlassCard>
        <AppText variant="display">👤</AppText>
        <AppText variant="h3">Your profile space</AppText>
        <AppText muted>
          Your learner profile and settings will be available here as those workflows are implemented.
        </AppText>
      </GlassCard>
      {__DEV__ ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="caption" muted>DEVELOPER TOOLS</AppText>
          <PrimaryButton
            label="Open local storage checks"
            onPress={() => router.push('/dev/native-storage-check')}
          />
          <PrimaryButton
            label="Open speech input feasibility"
            onPress={() => router.push('/dev/speech-capture-check')}
          />
        </View>
      ) : null}
    </Screen>
  );
}
