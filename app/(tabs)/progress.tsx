import { useCallback, useRef } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getProgressOverviewPreview } from '@/application/progressPreview';
import { getLessonPreviewHistory, type LessonPreviewHistoryItem } from '@/application/lessonAttempt';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { shouldOfferAsyncResourceRetry } from '@/domain/asyncResourceErrorPolicy';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

function formatHistoryDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Date unavailable';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function getAttemptStatusLabel(status: LessonPreviewHistoryItem['status']): string {
  switch (status) {
    case 'completed': return 'COMPLETED PREVIEW';
    case 'abandoned': return 'ENDED EARLY';
    case 'interrupted': return 'PAUSED';
    case 'in_progress': return 'IN PROGRESS';
  }
}

function getAttemptStatusIcon(status: LessonPreviewHistoryItem['status']) {
  switch (status) {
    case 'completed': return 'checkmark-circle-outline';
    case 'abandoned': return 'close-circle-outline';
    case 'interrupted': return 'pause-circle-outline';
    case 'in_progress': return 'time-outline';
  }
}

export default function ProgressScreen() {
  const { colors } = useSpeakBuddyTheme();
  const overview = getProgressOverviewPreview();
  const loadHistory = useCallback(() => getLessonPreviewHistory(8), []);
  const history = useAsyncResource(loadHistory);
  const hasFocusedOnce = useRef(false);
  const historyError = history.state.status === 'error' ? history.state.error : undefined;
  const historyIsCorrupt = historyError?.code === 'DATABASE_CORRUPT';
  const historyCanRetry = shouldOfferAsyncResourceRetry(historyError);

  useFocusEffect(useCallback(() => {
    if (!hasFocusedOnce.current) {
      hasFocusedOnce.current = true;
      return;
    }
    history.retry();
  }, [history.retry]));

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR LEARNING JOURNEY"
        title="Progress that means something."
        description="See what you have practised and what you are ready to work on next."
      />

      <GlassCard variant="soft" style={styles.evidenceNote}>
        <View style={styles.noteHeader}>
          <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
          <AppText variant="h3">Evidence before scores</AppText>
        </View>
        <AppText variant="bodySmall" muted>{overview.note}</AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Sample activity history"
          description="A local record of sample lesson activity. Preview completion is not an English assessment."
        />
        {history.state.status === 'loading' ? (
          <StatePanel state="loading" title="Loading sample history" description="Reading preview activity records saved on this device." />
        ) : null}
        {history.state.status === 'error' ? (
          <StatePanel
            state="error"
            title="Sample history is unavailable"
            description={
              historyIsCorrupt
                ? 'Saved sample history could not be read. SpeakBuddy has not changed or reset the stored record. Your skill areas remain available.'
                : historyCanRetry
                  ? 'Your skill areas are still available. Retry to read the local sample activity history.'
                  : 'Sample history could not be loaded. Your skill areas remain available.'
            }
            {...(historyCanRetry ? { actionLabel: 'Retry', onAction: history.retry } : {})}
          />
        ) : null}
        {history.state.status === 'success' && history.state.value.length === 0 ? (
          <GlassCard variant="soft" style={styles.emptyHistory}>
            <AppText variant="h3">Your sample history will appear here</AppText>
            <AppText variant="bodySmall" muted>
              Explore a sample lesson to see its activity progress recorded on this device. Your sample responses are not saved.
            </AppText>
            <PrimaryButton label="Explore a sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
          </GlassCard>
        ) : null}
        {history.state.status === 'success' ? history.state.value.map((item) => {
          const currentActivityCopy = item.currentActivityTitle
            ? item.status === 'abandoned'
              ? `Ended during: ${item.currentActivityTitle}`
              : `Last active at: ${item.currentActivityTitle}`
            : null;
          return (
            <GlassCard key={item.attemptId} variant="soft" style={styles.historyCard}>
              <View style={styles.historyTitleRow}>
                <View style={styles.historyCopy}>
                  <AppText variant="h3">{item.lessonTitle}</AppText>
                  <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>
                    {getAttemptStatusLabel(item.status)}
                  </AppText>
                </View>
                <Ionicons name={getAttemptStatusIcon(item.status)} size={22} color={colors.tertiary} />
              </View>
              <AppText variant="bodySmall" muted>
                {item.completedActivityCount} of {item.totalActivityCount} sample activities completed
              </AppText>
              {currentActivityCopy ? <AppText variant="bodySmall" muted>{currentActivityCopy}</AppText> : null}
              <AppText variant="caption" muted>Last activity {formatHistoryDate(item.lastEventAt)}</AppText>
            </GlassCard>
          );
        }) : null}
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Skill areas"
          description="These are the areas SpeakBuddy will track from completed learning evidence."
        />
        {overview.skills.map((skill) => (
          <Pressable
            key={skill.id}
            accessibilityRole="button"
            accessibilityLabel={`View ${skill.name} evidence status`}
            onPress={() => router.push(`/progress/skill/${skill.id}`)}
            style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
          >
            <GlassCard>
              <View style={styles.skillRow}>
                <View style={styles.skillCopy}>
                  <AppText variant="h3">{skill.name}</AppText>
                  <AppText variant="bodySmall" muted>{skill.description}</AppText>
                  <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>
                    NOT YET MEASURED
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      <AppText variant="caption" muted style={styles.footerNote}>
        App opens and streaks are not proof of English ability. Skill insights appear only after relevant learning evidence is available.
      </AppText>

      <PrimaryButton label="Explore a sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
      <PrimaryButton label="Open Practice" variant="secondary" onPress={() => router.navigate('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  skillCopy: { flex: 1, gap: spacing.xs },
  evidenceNote: { gap: spacing.sm },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  historyCard: { gap: spacing.sm },
  historyTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  historyCopy: { flex: 1, gap: spacing.xs },
  emptyHistory: { gap: spacing.sm },
  footerNote: { textAlign: 'center' },
});
