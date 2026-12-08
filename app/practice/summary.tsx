import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { getPracticeScenarioPreview } from '@/application/practicePreview';
import { radius, spacing } from '@/design-system/tokens';

export default function PracticeSummaryPreviewScreen() {
  const params = useLocalSearchParams<{ mode?: string; scenarioId?: string; level?: string }>();
  const practiceMode = params.mode === 'role-play' ? 'role-play' : 'free-talk';
  const mode = practiceMode === 'role-play' ? 'Role-play' : 'Free Talk';
  const scenarioId = Array.isArray(params.scenarioId) ? params.scenarioId[0] : params.scenarioId;
  const rawLevel = Array.isArray(params.level) ? params.level[0] : params.level;
  const practiceLevel = rawLevel && ['A1', 'A2', 'B1', 'B2'].includes(rawLevel) ? rawLevel : 'A1';
  const scenario = getPracticeScenarioPreview(practiceMode, scenarioId);
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <ScreenHeader
        eyebrow="TEXT PREVIEW ENDED"
        title={`You explored ${mode}.`}
        description={scenario ? scenario.title + ' · ' + scenario.objective : 'A short example can be a useful first step. Continue with another practice area when you are ready.'}
      />

      <GlassCard variant="raised" style={styles.summaryCard}>
        <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="checkmark" size={26} color={colors.gold} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText variant="h2">Example explored</AppText>
          <AppText muted>You opened a scripted conversation preview.</AppText>
        </View>
        <View style={[styles.demoTag, { backgroundColor: colors.glassStrong }]}>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>DEMO ONLY</AppText>
        </View>
      </GlassCard>

      <GlassCard style={styles.availableCard}>
        <AppText variant="h3">Your session setup</AppText>
        <AppText variant="caption" muted>PREVIEW LEVEL</AppText>
        <AppText variant="bodyLarge">{practiceLevel}</AppText>
        {scenario ? <><AppText variant="caption" muted>SCENARIO</AppText><AppText>{scenario.setting}</AppText><AppText variant="caption" muted>SESSION GOAL</AppText><AppText>{scenario.objective}</AppText></> : null}
        <AppText variant="caption" muted>This is the setup you selected for the preview, not an assessed CEFR level.</AppText>
      </GlassCard>

      <StatePanel
        state="notice"
        title="No session result was recorded"
        description="Your typed response was temporary. It was not saved, sent to an AI service or assessed. No proficiency or pronunciation score was created."
      />

      <GlassCard style={styles.availableCard}>
        <AppText variant="h3">What this preview included</AppText>
        <View style={styles.listRow}>
          <Ionicons name="chatbubble-outline" size={17} color={colors.violet} />
          <AppText variant="bodySmall">A fixed conversation prompt</AppText>
        </View>
        <View style={styles.listRow}>
          <Ionicons name="create-outline" size={17} color={colors.violet} />
          <AppText variant="bodySmall">A temporary text response area</AppText>
        </View>
        <View style={styles.listRow}>
          <Ionicons name="book-outline" size={17} color={colors.violet} />
          <AppText variant="bodySmall">An authored example dialogue</AppText>
        </View>
      </GlassCard>

      <PrimaryButton size="large" label="Explore another practice" onPress={() => router.replace('/(tabs)/practice')} />
      <PrimaryButton label="Return to Today" variant="secondary" onPress={() => router.replace('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  summaryIcon: { width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: spacing.xs },
  demoTag: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  availableCard: { gap: spacing.md },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
