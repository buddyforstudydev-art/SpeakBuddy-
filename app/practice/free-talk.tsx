import { router } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreview } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function FreeTalkPreviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const scenario = getPracticeScenarioPreview('free-talk');

  if (!scenario) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="Free Talk preview is unavailable"
          description="Return to Practice to explore another available activity."
          actionLabel="Back to Practice"
          onAction={() => router.replace('/(tabs)/practice')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back to Practice" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Practice" />
        <AppText variant="caption" muted>FREE TALK · TEXT PREVIEW</AppText>
        <AppText variant="h1">Start with something familiar.</AppText>
        <AppText muted>{scenario.objective}</AppText>
      </View>

      <GlassCard>
        <View style={styles.promptIcon}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.violet} />
        </View>
        <AppText variant="caption" muted>SAMPLE TOPIC</AppText>
        <AppText variant="h2">{scenario.title}</AppText>
        <AppText variant="bodyLarge">{scenario.openingLine}</AppText>
        <AppText variant="bodySmall" muted>{scenario.setting}</AppText>
      </GlassCard>

      <StatePanel
        state="notice"
        title="This is a scripted preview"
        description="Buddy will not listen or generate a reply in this build. You can explore a fixed example dialogue without using the microphone."
      />
      <PrimaryButton
        label="Open text-only conversation"
        onPress={() => router.push('/practice/session?mode=free-talk&scenarioId=daily-reflection')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  promptIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
