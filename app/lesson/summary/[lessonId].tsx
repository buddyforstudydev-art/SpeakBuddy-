import { useCallback } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getCompletedLessonPreviewSummary } from '@/application/lessonAttempt';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LessonSummaryScreen() {
  const { lessonId, attemptId } = useLocalSearchParams<{ lessonId: string; attemptId?: string }>();
  const { colors } = useSpeakBuddyTheme();
  const loadSummary = useCallback(() => getCompletedLessonPreviewSummary(lessonId, attemptId), [lessonId, attemptId]);
  const { state, retry } = useAsyncResource(loadSummary);
  if (state.status === 'loading') return <Screen><StatePanel state="loading" title="Loading your sample summary" description="Checking the saved preview attempt on this device." /></Screen>;
  if (state.status === 'error') return <Screen><StatePanel state="error" title="Your sample summary could not be loaded" description="Your saved lesson attempt has not been changed. Retry to read its activity history." actionLabel="Try again" onAction={retry} secondaryLabel="Return to learning path" onSecondaryAction={() => router.replace('/path')} /></Screen>;
  if (!state.value) return <Screen><StatePanel state="empty" title="No completed sample preview yet" description="Complete the sample lesson before opening its summary. A skipped required activity is not counted as complete and must be revisited before the preview can finish." actionLabel="Start sample lesson" onAction={() => router.replace(`/lesson/player/${lessonId}`)} secondaryLabel="Return to learning path" onSecondaryAction={() => router.replace('/path')} /></Screen>;
  const completed = state.value;
  return (
    <Screen>
      <ScreenHeader eyebrow="PREVIEW FINISHED" title="You explored the sample lesson." description={completed.lessonTitle} />
      <GlassCard variant="raised" style={styles.completionCard}>
        <View style={[styles.completionIcon, { backgroundColor: colors.glassStrong }]}><Ionicons name="checkmark" size={26} color={colors.gold} /></View>
        <View style={styles.completionCopy}>
          <AppText variant="h2">Sample activities explored</AppText>
          <AppText muted>{completed.completedActivityCount} of {completed.totalActivityCount} sample activity patterns were explored in this walkthrough.</AppText>
        </View>
        <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}><AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>DEMO ONLY</AppText></View>
      </GlassCard>
      <StatePanel state="notice" title="No learner result was recorded" description="This summary reflects the saved preview activity sequence only. Your sample responses were temporary; they were not saved, scored or used to estimate your English level." />
      <View style={styles.section}>
        <AppText variant="h3">Activity patterns you explored</AppText>
        <GlassCard>
          {completed.activities.map((activity, index) => {
            const detail = activity.status === 'skipped' ? 'Skipped · not counted as complete' : activity.type === 'repeat' || activity.type === 'read-aloud' ? 'Not assessed · Text-only preview' : 'Explored in this preview · ' + activity.type.replaceAll('-', ' ');
            return <View key={activity.id} style={styles.activityRow}>
              <View style={[styles.activityNumber, { backgroundColor: colors.glassStrong }]}><AppText variant="caption">{String(index + 1).padStart(2, '0')}</AppText></View>
              <View style={styles.activityCopy}><AppText>{activity.title}</AppText><AppText variant="caption" muted>{detail}</AppText></View>
              <Ionicons name={activity.status === 'skipped' ? 'remove-circle-outline' : 'checkmark-circle-outline'} size={18} color={colors.tertiary} />
            </View>;
          })}
        </GlassCard>
      </View>
      <PrimaryButton size="large" label="Explore learning path" onPress={() => router.replace('/path')} />
      <PrimaryButton variant="secondary" label="Return to Learn" onPress={() => router.replace('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  completionCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  completionIcon: { width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  completionCopy: { flex: 1, gap: spacing.xs },
  previewTag: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  section: { gap: spacing.md },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  activityNumber: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  activityCopy: { flex: 1, gap: 2 },
});
