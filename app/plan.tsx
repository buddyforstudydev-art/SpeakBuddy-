import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { getLearningPlanPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function PlanOverviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const plan = getLearningPlanPreview();

  return (
    <Screen>
      <PrimaryButton label="Back" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back" />
      <ScreenHeader
        eyebrow="PLAN OVERVIEW · PREVIEW"
        title={plan.title}
        description="A sample sequence for practising useful English in short sessions."
      />

      <GlassCard variant="raised" style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="calendar-outline" size={23} color={colors.gold} />
          </View>
          <View style={styles.summaryCopy}>
            <AppText variant="caption" muted>FIXED SAMPLE OUTLINE</AppText>
            <AppText variant="h2">{plan.durationWeeks} weeks</AppText>
            <AppText variant="bodySmall" muted>{plan.weeks.length} weekly sections · authored sample topics</AppText>
          </View>
        </View>
        <AppText muted>{plan.note}</AppText>
        <PrimaryButton label="Explore all weeks" variant="secondary" onPress={() => router.push('/path')} />
      </GlassCard>

      <View style={styles.weekList}>
        {plan.weeks.map((week) => (
          <GlassCard key={week.number} style={styles.weekCard}>
            <View style={styles.weekTop}>
              <View style={[styles.weekNumber, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                  {String(week.number).padStart(2, '0')}
                </AppText>
              </View>
              <View style={styles.weekCopy}>
                <AppText variant="caption" muted>WEEK {week.number}</AppText>
                <AppText variant="h3">{week.title}</AppText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.tertiary} />
            </View>
            <AppText muted>{week.focus}</AppText>
            <AppText variant="bodySmall" muted>{week.rationale}</AppText>
            <View style={styles.weekFooter}>
              <Ionicons name="book-outline" size={15} color={colors.secondary} />
              <AppText variant="caption" muted>{week.lessons.length} sample topics · availability varies</AppText>
            </View>
          </GlassCard>
        ))}
      </View>

      <PrimaryButton label="Open first sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { gap: spacing.section, padding: spacing.xl },
  summaryTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryIcon: { width: 52, height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: spacing.xs },
  weekList: { gap: spacing.md },
  weekCard: { gap: spacing.sm },
  weekTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  weekNumber: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  weekCopy: { flex: 1, gap: spacing.xs },
  weekFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
