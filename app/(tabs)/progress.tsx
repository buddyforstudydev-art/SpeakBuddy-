import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getProgressOverviewPreview } from '@/application/progressPreview';
import { getVerifiedProgressSummary, type VerifiedProgressTimelineItem } from '@/application/progressSummary';
import { getPracticeStreakSnapshot, claimWeeklyStreakRestDay } from '@/application/streaks';
import { getLessonPreviewHistory, type LessonPreviewHistoryItem } from '@/application/lessonAttempt';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { shouldOfferAsyncResourceRetry } from '@/domain/asyncResourceErrorPolicy';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

function formatStreakDate(value: string): string {
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isSafeInteger(part))) return 'Date unavailable';
  return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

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

function getVerifiedAttemptStatusLabel(status: VerifiedProgressTimelineItem['status']): string {
  switch (status) {
    case 'completed': return 'COMPLETED LESSON';
    case 'abandoned': return 'ENDED EARLY';
    case 'interrupted': return 'PAUSED';
    case 'in_progress': return 'IN PROGRESS';
  }
  return 'STATUS UNAVAILABLE';
}

function getVerifiedAttemptStatusIcon(status: VerifiedProgressTimelineItem['status']) {
  switch (status) {
    case 'completed': return 'checkmark-circle-outline';
    case 'abandoned': return 'close-circle-outline';
    case 'interrupted': return 'pause-circle-outline';
    case 'in_progress': return 'time-outline';
  }
  return 'help-circle-outline';
}

export default function ProgressScreen() {
  const { colors, mode } = useSpeakBuddyTheme();
  const heroTextColor = mode === 'light' ? '#FFFFFF' : '#0A0C12';
  const heroMutedColor = mode === 'light' ? '#F3F0FF' : '#19142F';
  const overview = getProgressOverviewPreview();
  const loadHistory = useCallback(() => getLessonPreviewHistory(8), []);
  const loadVerifiedProgress = useCallback(() => getVerifiedProgressSummary(), []);
  const verifiedProgress = useAsyncResource(loadVerifiedProgress);
  const history = useAsyncResource(loadHistory);
  const loadStreak = useCallback(() => getPracticeStreakSnapshot(), []);
  const streak = useAsyncResource(loadStreak);
  const retryHistory = history.retry;
  const retryStreak = streak.retry;
  const retryVerifiedProgress = verifiedProgress.retry;
  const [restDayBusy, setRestDayBusy] = useState(false);
  const [restDayError, setRestDayError] = useState<string | null>(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<LessonPreviewHistoryItem | null>(null);
  const mountedRef = useRef(false);
  const restDayInFlightRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleUseRestDay = useCallback(async () => {
    // React state updates are asynchronous. This synchronous guard closes the
    // rapid double-tap window before the button's loading state is rendered.
    if (restDayInFlightRef.current) return;
    restDayInFlightRef.current = true;
    if (mountedRef.current) {
      setRestDayBusy(true);
      setRestDayError(null);
    }

    try {
      const result = await claimWeeklyStreakRestDay();
      if (!mountedRef.current) return;

      if (result.status !== 'claimed') {
        setRestDayError('This rest day is no longer available. Refresh your progress and try again.');
      }
      retryStreak();
    } catch {
      if (mountedRef.current) {
        setRestDayError('The rest day could not be saved. Your learning history has not been changed.');
      }
    } finally {
      restDayInFlightRef.current = false;
      if (mountedRef.current) setRestDayBusy(false);
    }
  }, [retryStreak]);
  const hasFocusedOnce = useRef(false);
  const historyError = history.state.status === 'error' ? history.state.error : undefined;
  const historyIsCorrupt = historyError?.code === 'DATABASE_CORRUPT';
  const historyCanRetry = shouldOfferAsyncResourceRetry(historyError);
  const verifiedProgressError = verifiedProgress.state.status === 'error' ? verifiedProgress.state.error : undefined;
  const verifiedProgressCanRetry = shouldOfferAsyncResourceRetry(verifiedProgressError);
  const streakError = streak.state.status === 'error' ? streak.state.error : undefined;
  const streakCanRetry = shouldOfferAsyncResourceRetry(streakError);

  useFocusEffect(useCallback(() => {
    if (!hasFocusedOnce.current) {
      hasFocusedOnce.current = true;
      return;
    }
    retryHistory();
    retryStreak();
    retryVerifiedProgress();
  }, [retryHistory, retryStreak, retryVerifiedProgress]));

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR LEARNING JOURNEY"
        title="Progress that means something."
        description="See what you have practised and what you are ready to work on next."
      />

      <GlassCard
        variant="raised"
        style={{ ...styles.evidenceNote, backgroundColor: colors.violet, borderColor: colors.violet }}
      >
        <View style={styles.noteHeader}>
          <Ionicons name="shield-checkmark-outline" size={19} color={heroTextColor} />
          <AppText variant="h3" style={{ color: heroTextColor }}>Evidence before scores</AppText>
        </View>
        <AppText variant="bodySmall" style={{ color: heroMutedColor }}>{overview.note}</AppText>
      </GlassCard>

      <GlassCard variant="soft" style={styles.streakCard}>
        <View style={styles.noteHeader}>
          <Ionicons name="checkmark-done-circle-outline" size={19} color={colors.info} />
          <AppText variant="h3">Verified lesson activity</AppText>
        </View>
        {verifiedProgress.state.status === 'loading' ? (
          <StatePanel state="loading" title="Loading verified activity" description="Reading approved lesson records stored on this device." />
        ) : null}
        {verifiedProgress.state.status === 'error' ? (
          <StatePanel
            state="error"
            title="Verified activity is unavailable"
            description="SpeakBuddy could not read the complete approved lesson history. No partial progress summary has been shown."
            {...(verifiedProgressCanRetry ? { actionLabel: 'Retry', onAction: verifiedProgress.retry } : {})}
          />
        ) : null}
        {verifiedProgress.state.status === 'success' && verifiedProgress.state.value.status === 'no_approved_activity' ? (
          <AppText variant="bodySmall" muted>
            No approved lesson activity has been recorded yet. Sample previews appear separately below and do not count as verified progress.
          </AppText>
        ) : null}
        {verifiedProgress.state.status === 'success' && verifiedProgress.state.value.status === 'measured' ? (
          <>
            <AppText variant="h2">
              {verifiedProgress.state.value.completedRequiredActivityCount + ' of ' + verifiedProgress.state.value.assignedRequiredActivityCount + ' required activities'}
            </AppText>
            <AppText variant="bodySmall" muted>
              {Math.round(verifiedProgress.state.value.activityCompletionPercentage ?? 0) + '% activity completion · ' + verifiedProgress.state.value.completedLessonAttemptCount + ' completed lesson attempts'}
            </AppText>
            <AppText variant="caption" muted>
              This is an activity-completion metric only; it does not estimate English ability.
            </AppText>
          </>
        ) : null}
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Verified activity timeline"
          description="Recent attempts from approved lesson versions only. Sample previews are kept separate below."
        />
        {verifiedProgress.state.status === 'success' && verifiedProgress.state.value.recentApprovedAttempts.length === 0 ? (
          <GlassCard variant="soft" style={styles.emptyHistory}>
            <AppText variant="h3">No approved lesson activity yet</AppText>
            <AppText variant="bodySmall" muted>
              When you work through an approved lesson, its activity will appear here. Sample previews do not enter this timeline.
            </AppText>
          </GlassCard>
        ) : null}
        {verifiedProgress.state.status === 'success'
          ? verifiedProgress.state.value.recentApprovedAttempts.map((item) => {
            const statusLabel = getVerifiedAttemptStatusLabel(item.status);
            const statusIcon = getVerifiedAttemptStatusIcon(item.status);
            return (
              <GlassCard key={item.attemptId} variant="soft" style={styles.timelineCard}>
                <View style={styles.timelineRow}>
                  <View style={[styles.timelineIcon, { backgroundColor: colors.glassStrong }]}>
                    <Ionicons
                      name={statusIcon}
                      size={19}
                      color={item.status === 'completed' ? colors.success : colors.info}
                    />
                  </View>
                  <View style={styles.timelineCopy}>
                    <AppText variant="bodyLarge">{statusLabel}</AppText>
                    <AppText variant="caption" muted>Last activity · {formatHistoryDate(item.lastEventAt)}</AppText>
                  </View>
                </View>
                <AppText variant="bodySmall" muted>
                  {item.assignedRequiredActivityCount > 0
                    ? item.completedRequiredActivityCount + ' of ' + item.assignedRequiredActivityCount + ' required activities completed'
                    : 'No required activity count is available for this lesson attempt.'}
                </AppText>
              </GlassCard>
            );
          })
          : null}
      </View>

      <GlassCard variant="soft" style={styles.streakCard}>
        <View style={styles.noteHeader}>
          <Ionicons name="flame-outline" size={19} color={colors.info} />
          <AppText variant="h3">Practice consistency</AppText>
        </View>
        {streak.state.status === 'loading' ? (
          <StatePanel state="loading" title="Loading your practice streak" description="Reading local learning activity and rest days." />
        ) : null}
        {streak.state.status === 'error' ? (
          <StatePanel
            state="error"
            title="Practice streak is unavailable"
            description={
              streakError?.safeMessageKey === 'storage.streakHistoryLimitExceeded'
                ? 'Your complete practice history exceeds the supported summary window. SpeakBuddy has not changed or truncated any stored records.'
                : 'Your learning history has not been changed. Retry to read local streak data.'
            }
            {...(streakCanRetry ? { actionLabel: 'Retry', onAction: streak.retry } : {})}
          />
        ) : null}
        {streak.state.status === 'success' && !streak.state.value.hasAnyActivity ? (
          <>
            <AppText variant="h2">Your streak starts with real practice</AppText>
            <AppText variant="bodySmall" muted>
              Complete an activity in an approved lesson to begin. Sample previews, app opens and reminders are not counted.
            </AppText>
          </>
        ) : null}
        {streak.state.status === 'success' && streak.state.value.hasAnyActivity ? (
          <>
            <AppText variant="h1">
              {streak.state.value.currentStreakDays} day{streak.state.value.currentStreakDays === 1 ? '' : 's'}
            </AppText>
            <AppText variant="bodySmall" muted>
              {streak.state.value.currentPracticeDays} practice day{streak.state.value.currentPracticeDays === 1 ? '' : 's'} · {streak.state.value.currentRestDays} protected rest day{streak.state.value.currentRestDays === 1 ? '' : 's'}
            </AppText>
            <AppText variant="caption" muted>
              Longest streak: {streak.state.value.longestStreakDays} days · Total practice days: {streak.state.value.totalPracticeDays}
            </AppText>
            {streak.state.value.recoveryDate ? (
              <>
                <AppText variant="bodySmall" muted>
                  One free rest day is available for {formatStreakDate(streak.state.value.recoveryDate)}. It protects streak continuity but is never counted as practice.
                </AppText>
                <PrimaryButton
                  label={'Use weekly rest day for ' + formatStreakDate(streak.state.value.recoveryDate)}
                  variant="secondary"
                  onPress={() => void handleUseRestDay()}
                  loading={restDayBusy}
                />
              </>
            ) : streak.state.value.restDaysUsedThisWeek > 0 ? (
              <AppText variant="caption" muted>The free rest day for this week has been used.</AppText>
            ) : null}
            {restDayError ? (
              <StatePanel state="error" title="Rest day not applied" description={restDayError} />
            ) : null}
            <AppText variant="caption" muted>Streaks show practice consistency, not English proficiency.</AppText>
          </>
        ) : null}
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Learning insights"
          description="Metrics appear when SpeakBuddy has a reliable source for them."
        />
        <View style={styles.insightGrid}>
          <GlassCard variant="soft" style={styles.insightCard}>
            <View style={styles.insightHeading}>
              <Ionicons name="time-outline" size={19} color={colors.info} />
              <AppText variant="caption" muted>PRACTICE MINUTES</AppText>
            </View>
            <AppText variant="h1">—</AppText>
            <AppText variant="caption" muted>Not measured yet</AppText>
            <AppText variant="bodySmall" muted>Session duration tracking is not connected. No time total is estimated from app opens.</AppText>
          </GlassCard>
          <GlassCard variant="soft" style={styles.insightCard}>
            <View style={styles.insightHeading}>
              <Ionicons name="book-outline" size={19} color={colors.info} />
              <AppText variant="caption" muted>VOCABULARY COVERAGE</AppText>
            </View>
            <AppText variant="h1">—</AppText>
            <AppText variant="caption" muted>Not measured yet</AppText>
            <AppText variant="bodySmall" muted>The approved Core-3000 catalogue and retained-word evidence are not connected.</AppText>
          </GlassCard>
        </View>
      </View>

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
            <Pressable
              key={item.attemptId}
              accessibilityRole="button"
              accessibilityLabel={'View sample attempt: ' + item.lessonTitle}
              accessibilityHint="Opens the attempt details and available lesson action."
              onPress={() => setSelectedHistoryItem(item)}
              style={({ pressed }) => ({ opacity: pressed ? 0.84 : 1 })}
            >
              <GlassCard variant="soft" style={styles.historyCard}>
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
                <View style={[styles.historyFooter, { borderTopColor: colors.border }]}>
                  <AppText variant="caption" muted>Last activity {formatHistoryDate(item.lastEventAt)}</AppText>
                  <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>View attempt</AppText>
                </View>
              </GlassCard>
            </Pressable>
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

      <AppBottomSheet
        visible={selectedHistoryItem !== null}
        title={selectedHistoryItem?.lessonTitle ?? 'Sample attempt'}
        description={selectedHistoryItem ? getAttemptStatusLabel(selectedHistoryItem.status) : undefined}
        onClose={() => setSelectedHistoryItem(null)}
      >
        {selectedHistoryItem ? (
          <>
            <GlassCard variant="soft" style={styles.historySheetCard}>
              <AppText variant="caption" muted>PREVIEW ATTEMPT</AppText>
              <AppText variant="h3">
                {selectedHistoryItem.completedActivityCount} of {selectedHistoryItem.totalActivityCount} sample activities explored
              </AppText>
              {selectedHistoryItem.currentActivityTitle ? (
                <ProfileValueRow
                  label={selectedHistoryItem.status === 'abandoned' ? 'Ended during' : 'Last activity'}
                  value={selectedHistoryItem.currentActivityTitle}
                />
              ) : null}
              <ProfileValueRow label="Last updated" value={formatHistoryDate(selectedHistoryItem.lastEventAt)} />
              <AppText variant="caption" muted>
                Sample attempts do not produce an English score or verified proficiency evidence. Typed responses are not stored.
              </AppText>
            </GlassCard>
            <PrimaryButton
              label={selectedHistoryItem.status === 'in_progress' || selectedHistoryItem.status === 'interrupted'
                ? 'Resume sample lesson'
                : 'Open lesson details'}
              onPress={() => {
                const lessonId = selectedHistoryItem.lessonId;
                const canResume = selectedHistoryItem.status === 'in_progress' || selectedHistoryItem.status === 'interrupted';
                setSelectedHistoryItem(null);
                if (canResume) router.push(`/lesson/player/${lessonId}`);
                else router.push(`/lesson/${lessonId}`);
              }}
            />
            <PrimaryButton variant="secondary" label="Close attempt details" onPress={() => setSelectedHistoryItem(null)} />
          </>
        ) : null}
      </AppBottomSheet>

      <AppText variant="caption" muted style={styles.footerNote}>
        App opens and streaks are not proof of English ability. Skill insights appear only after relevant learning evidence is available.
      </AppText>

      <PrimaryButton label="Explore a sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
      <PrimaryButton label="Open weekly review" variant="secondary" onPress={() => router.push('/weekly-review')} />
      <PrimaryButton label="Open Practice" variant="secondary" onPress={() => router.navigate('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  insightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  insightCard: { flexGrow: 1, flexBasis: 220, gap: spacing.sm },
  insightHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  streakCard: { gap: spacing.md },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  skillCopy: { flex: 1, gap: spacing.xs },
  evidenceNote: { gap: spacing.sm },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  historyCard: { gap: spacing.sm },
  timelineCard: { gap: spacing.sm },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  timelineIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  timelineCopy: { flex: 1, gap: 2 },
  historyFooter: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  historySheetCard: { gap: spacing.md },
  historyTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  historyCopy: { flex: 1, gap: spacing.xs },
  emptyHistory: { gap: spacing.sm },
  footerNote: { textAlign: 'center' },
});
