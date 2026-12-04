import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getLearningPlanPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function PlanOverviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const plan = getLearningPlanPreview();

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back" />
        <AppText variant="caption" muted>PLAN OVERVIEW · PREVIEW</AppText>
        <AppText variant="h1">{plan.title}</AppText>
        <AppText muted>
          A suggested sequence for practising useful English in short sessions.
        </AppText>
      </View>
      <StatePanel
        state="notice"
        title="This is not a personalized plan"
        description={plan.note}
      />
      <GlassCard>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="calendar-outline" size={22} color={colors.gold} />
          </View>
          <View style={styles.summaryCopy}>
            <AppText variant="h3">{plan.durationWeeks} weeks</AppText>
            <AppText variant="bodySmall" muted>Starter learning outline</AppText>
          </View>
        </View>
        <PrimaryButton label="Explore all weeks" variant="secondary" onPress={() => router.push('/path')} />
      </GlassCard>
      {plan.weeks.map((week) => (
        <GlassCard key={week.number}>
          <AppText variant="caption" muted>WEEK {week.number}</AppText>
          <AppText variant="h3">{week.title}</AppText>
          <AppText muted>{week.focus}</AppText>
          <AppText variant="bodySmall" muted>{week.rationale}</AppText>
          <AppText variant="caption" style={{ color: colors.tertiary }}>
            {week.lessons.length} planned sample topics · content availability varies
          </AppText>
        </GlassCard>
      ))}
      <PrimaryButton label="Start first sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: 2 },
});
