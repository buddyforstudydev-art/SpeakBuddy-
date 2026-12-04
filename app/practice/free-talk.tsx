import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreview } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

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
      <PrimaryButton
        size="compact"
        label="Back to Practice"
        variant="ghost"
        onPress={() => router.back()}
        accessibilityLabel="Go back to Practice"
      />

      <ScreenHeader
        eyebrow="FREE TALK · TEXT PREVIEW"
        title="Start with something familiar."
        description="Open conversation begins with one topic, one idea and room to express yourself."
      />

      <GlassCard variant="raised" style={styles.topicCard}>
        <View style={styles.topicTop}>
          <View style={[styles.topicIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.violet} />
          </View>
          <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE TOPIC</AppText>
          </View>
        </View>
        <AppText variant="caption" muted>YOUR TOPIC</AppText>
        <AppText variant="h2">{scenario.title}</AppText>
        <AppText variant="bodyLarge">{scenario.openingLine}</AppText>
        <View style={styles.objective}>
          <Ionicons name="flag-outline" size={17} color={colors.gold} />
          <AppText variant="bodySmall" muted>{scenario.objective}</AppText>
        </View>
        <AppText variant="caption" muted>{scenario.setting}</AppText>
      </GlassCard>

      <GlassCard variant="soft" style={styles.boundaryCard}>
        <View style={styles.boundaryHeading}>
          <Ionicons name="information-circle-outline" size={19} color={colors.info} />
          <AppText variant="h3">A scripted example</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          Buddy will not listen or generate a reply in this build. You can write a temporary response and reveal a fixed example dialogue.
        </AppText>
      </GlassCard>

      <PrimaryButton
        size="large"
        label="Explore this conversation"
        onPress={() => router.push('/practice/session?mode=free-talk&scenarioId=daily-reflection')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topicCard: { gap: spacing.md, padding: spacing.xl },
  topicTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topicIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  objective: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  boundaryCard: { gap: spacing.sm },
  boundaryHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
