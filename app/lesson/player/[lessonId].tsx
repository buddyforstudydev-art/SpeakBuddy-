import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, BackHandler, Platform, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { LessonActivityPanel } from '@/components/LessonActivityPanel';
import {
  getLessonPreview,
  checkSampleSentenceAnswer,
  type DemoActivity,
} from '@/application/learningPreview';
import { openLessonPreviewAttempt, completeLessonPreviewActivity, skipLessonPreviewActivity, getSkippedRequiredActivityCount, abandonLessonPreviewAttempt, interruptLessonPreviewAttempt } from '@/application/lessonAttempt';
import {
  advanceLessonPreviewActivity,
  canSubmitLessonPreviewActivity,
  createLessonPreviewSession,
  getLessonPreviewActionLabel,
  selectLessonPreviewChoice,
  shouldAdvanceLessonPreviewActivity,
  submitLessonPreviewActivity,
  updateLessonPreviewResponse,
  type LessonPreviewSessionState,
} from '@/application/lessonPreviewSession';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

function createActiveLessonSession(
  lessonId: string,
  activityCount: number,
  activityIndex: number,
): Extract<LessonPreviewSessionState, { status: 'active' }> {
  const session = createLessonPreviewSession(lessonId, activityCount);
  if (session.status !== 'active') {
    throw new Error('A lesson preview must begin in the active state.');
  }
  return { ...session, activityIndex };
}

export default function LessonPlayerScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const lesson = getLessonPreview(lessonId);
  const lessonKey = lesson?.id ?? null;
  const lessonActivityCount = lesson?.activities.length ?? 0;
  const [session, setSession] = useState<LessonPreviewSessionState | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [loadingAttempt, setLoadingAttempt] = useState(true);
  const [persistenceError, setPersistenceError] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [exitConfirmation, setExitConfirmation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showExampleResponse, setShowExampleResponse] = useState(false);
  const [reviewingActivityIndex, setReviewingActivityIndex] = useState<number | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const actionLocked = useRef(false);
  const mountedRef = useRef(false);
  const lessonGenerationRef = useRef(0);
  const backgroundInterruptionRef = useRef(false);
  const resumeInFlightRef = useRef(false);
  const [backgroundInterrupted, setBackgroundInterrupted] = useState(false);
  const [resumeBusy, setResumeBusy] = useState(false);

  function isCurrentGeneration(generation: number): boolean {
    return mountedRef.current && lessonGenerationRef.current === generation;
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      lessonGenerationRef.current += 1;
      actionLocked.current = false;
    };
  }, []);

  useEffect(() => {
    const generation = ++lessonGenerationRef.current;
    let active = true;
    setSession(null);
    setAttemptId(null);
    setLoadingAttempt(true);
    setPersistenceError(false);
    setIsPaused(false);
    setExitConfirmation(false);
    setBackgroundInterrupted(false);
    backgroundInterruptionRef.current = false;
    resumeInFlightRef.current = false;
    setResumeBusy(false);
    setShowHint(false);
    setShowExampleResponse(false);
    setReviewingActivityIndex(null);
    actionLocked.current = false;

    if (!lessonKey || lessonActivityCount === 0) {
      setLoadingAttempt(false);
      return () => { active = false; };
    }

    const activityIds = getLessonPreview(lessonKey)?.activities.map((activity) => activity.id) ?? [];
    if (activityIds.length === 0) {
      setLoadingAttempt(false);
      return () => { active = false; };
    }

    void openLessonPreviewAttempt(lessonKey, activityIds)
      .then((attempt) => {
        if (!active || !isCurrentGeneration(generation)) return;
        if (attempt.status === 'completed') {
          router.replace(`/lesson/summary/${lessonKey}`);
          return;
        }
        const currentIndex = attempt.activities.findIndex(
          (activity) => activity.activityId === attempt.currentActivityId,
        );
        setAttemptId(attempt.attemptId);
        setSession(createActiveLessonSession(
          lessonKey,
          lessonActivityCount,
          Math.max(0, currentIndex),
        ));
      })
      .catch(() => {
        if (active && isCurrentGeneration(generation)) setPersistenceError(true);
      })
      .finally(() => {
        if (active && isCurrentGeneration(generation)) setLoadingAttempt(false);
      });

    return () => {
      active = false;
      if (lessonGenerationRef.current === generation) {
        lessonGenerationRef.current += 1;
      }
      actionLocked.current = false;
    };
  }, [lessonKey, lessonActivityCount, loadAttempt]);


  useEffect(() => {
    if (
      !attemptId ||
      loadingAttempt ||
      session?.status !== 'active'
    ) {
      return undefined;
    }

    const generation = lessonGenerationRef.current;
    let lastAppState = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const enteredBackground = nextAppState === 'background' && lastAppState !== 'background';
      lastAppState = nextAppState;
      if (!enteredBackground || backgroundInterruptionRef.current || actionLocked.current) return;

      // Set the ref synchronously so repeated background notifications cannot
      // enqueue duplicate interruption events before SQLite responds.
      backgroundInterruptionRef.current = true;
      void interruptLessonPreviewAttempt(attemptId)
        .then((interruptedAttempt) => {
          if (!isCurrentGeneration(generation)) return;
          if (interruptedAttempt?.status === 'interrupted') {
            setBackgroundInterrupted(true);
            setIsPaused(true);
          } else {
            backgroundInterruptionRef.current = false;
          }
        })
        .catch(() => {
          if (!isCurrentGeneration(generation)) return;
          backgroundInterruptionRef.current = false;
          setPersistenceError(true);
        });
    });

    return () => subscription.remove();
  }, [attemptId, lessonKey, loadingAttempt, session?.status]);

  useEffect(() => {
    if (
      Platform.OS !== 'android' ||
      !lessonKey ||
      !attemptId ||
      loadingAttempt ||
      session?.status !== 'active'
    ) {
      return undefined;
    }

    const generation = lessonGenerationRef.current;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (actionLocked.current) return true;

      Alert.alert(
        'Pause this sample lesson?',
        'Your activity position is saved on this device. Your typed sample response is not saved.',
        [
          { text: 'Keep learning', style: 'cancel' },
          {
            text: 'Save and exit',
            onPress: () => {
              if (isCurrentGeneration(generation)) router.replace(`/lesson/${lessonKey}`);
            },
          },
          {
            text: 'End attempt',
            style: 'destructive',
            onPress: () => {
              if (!isCurrentGeneration(generation) || actionLocked.current) return;
              actionLocked.current = true;
              void abandonLessonPreviewAttempt(attemptId)
                .then(() => {
                  if (isCurrentGeneration(generation)) router.replace(`/lesson/${lessonKey}`);
                })
                .catch(() => {
                  if (isCurrentGeneration(generation)) setPersistenceError(true);
                })
                .finally(() => {
                  if (isCurrentGeneration(generation)) actionLocked.current = false;
                });
            },
          },
        ],
      );
      return true;
    });

    return () => subscription.remove();
  }, [attemptId, lessonKey, loadingAttempt, session?.status]);

  if (!lesson) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This sample lesson is unavailable"
          description="Return to the learning path and open the lesson that is included in this preview."
          actionLabel="View learning path"
          onAction={() => router.replace('/path')}
        />
      </Screen>
    );
  }

  const activeLesson = lesson;

  function confirmEndAttempt() {
    if (!attemptId || actionLocked.current) return;
    const generation = lessonGenerationRef.current;
    Alert.alert(
      'End this sample attempt?',
      'You will no longer be able to resume this attempt. Your sample responses are temporary and are not saved.',
      [
        { text: 'Keep learning', style: 'cancel' },
        {
          text: 'End attempt',
          style: 'destructive',
          onPress: () => {
            if (!isCurrentGeneration(generation) || actionLocked.current) return;
            actionLocked.current = true;
            void abandonLessonPreviewAttempt(attemptId)
              .then(() => {
                if (isCurrentGeneration(generation)) router.replace(`/lesson/${activeLesson.id}`);
              })
              .catch(() => {
                if (isCurrentGeneration(generation)) setPersistenceError(true);
              })
              .finally(() => {
                if (isCurrentGeneration(generation)) actionLocked.current = false;
              });
          },
        },
      ],
    );
  }


  function resumePreview() {
    if (resumeInFlightRef.current) return;
    if (!backgroundInterrupted) {
      setIsPaused(false);
      return;
    }
    if (!attemptId) {
      setPersistenceError(true);
      return;
    }

    resumeInFlightRef.current = true;
    const generation = lessonGenerationRef.current;
    setResumeBusy(true);
    void openLessonPreviewAttempt(activeLesson.id, activeLesson.activities.map((item) => item.id))
      .then((attempt) => {
        if (!isCurrentGeneration(generation)) return;
        if (attempt.status === 'completed') {
          router.replace(`/lesson/summary/${activeLesson.id}?attemptId=${attempt.attemptId}`);
          return;
        }
        const restoredIndex = attempt.activities.findIndex(
          (item) => item.activityId === attempt.currentActivityId,
        );
        setAttemptId(attempt.attemptId);
        setSession(createActiveLessonSession(
          activeLesson.id,
          activeLesson.activities.length,
          Math.max(0, restoredIndex),
        ));
        backgroundInterruptionRef.current = false;
        setBackgroundInterrupted(false);
        setPersistenceError(false);
        setIsPaused(false);
        setShowHint(false);
        setShowExampleResponse(false);
        setReviewingActivityIndex(null);
      })
      .catch(() => {
        if (isCurrentGeneration(generation)) setPersistenceError(true);
      })
      .finally(() => {
        resumeInFlightRef.current = false;
        if (isCurrentGeneration(generation)) setResumeBusy(false);
      });
  }

  if (loadingAttempt) {
    return (
      <Screen>
        <StatePanel state="loading" title="Restoring your sample lesson" description="Loading the saved activity position on this device." />
      </Screen>
    );
  }

  if (persistenceError && !session) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="Your lesson could not be opened"
          description="Your local lesson progress could not be loaded. Try again; no sample response text is saved."
          actionLabel="Try again"
          onAction={() => {
            setPersistenceError(false);
            setLoadAttempt((current) => current + 1);
            setLoadingAttempt(true);
            setSession(null);
            setAttemptId(null);
            actionLocked.current = false;
          }}
          secondaryLabel="Back to lesson"
          onSecondaryAction={() => router.replace(`/lesson/${activeLesson.id}`)}
        />
      </Screen>
    );
  }

  if (!session || session.status === 'completed') {
    return (
      <Screen>
        <StatePanel
          state="notice"
          title="Sample preview finished"
          description="Opening the sample summary."
          actionLabel="View summary"
          onAction={() => router.replace(`/lesson/summary/${activeLesson.id}`)}
        />
      </Screen>
    );
  }

  const activeSession = session;
  const activity: DemoActivity | undefined = activeLesson.activities[activeSession.activityIndex];
  if (!activity) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="This activity is unavailable"
          description="The sample activity list changed. Return to the lesson details and start again."
          actionLabel="Return to lesson"
          onAction={() => router.replace(`/lesson/${activeLesson.id}`)}
        />
      </Screen>
    );
  }

  const activeActivity = activity;

  if (isPaused || exitConfirmation) {
    return (
      <Screen testID="lesson-preview-paused">
        <ScreenHeader
          eyebrow="SAMPLE LESSON · PREVIEW"
          title={exitConfirmation ? 'Leave this sample lesson?' : 'Preview paused'}
          description={exitConfirmation
            ? 'Your current activity position is saved on this device. Your typed response and selected answer are not saved.'
            : backgroundInterrupted
              ? 'SpeakBuddy saved this lesson as interrupted. Resume to continue from this activity; your typed response remains temporary.'
              : 'Take a break. Your current activity position is saved on this device. Your response remains temporary.'}
        />
        {persistenceError ? (
          <StatePanel
            state="error"
            title="Your lesson could not be resumed"
            description="Your saved activity position has not been changed. Retry to restore the interrupted lesson."
          />
        ) : null}
        <GlassCard variant="raised" style={styles.pauseCard}>
          <View style={[styles.pauseIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name={exitConfirmation ? 'exit-outline' : 'pause-circle-outline'} size={26} color={colors.gold} />
          </View>
          <View style={styles.pauseCopy}>
            <AppText variant="h3">{activeActivity.title}</AppText>
            <AppText variant="bodySmall" muted>
              Activity {activeSession.activityIndex + 1} of {activeLesson.activities.length}
            </AppText>
          </View>
        </GlassCard>
        {exitConfirmation ? (
          <View style={styles.pauseActions}>
            <PrimaryButton size="large" label="Keep learning" onPress={() => setExitConfirmation(false)} />
            <PrimaryButton size="large" variant="secondary" label="Save and exit" onPress={() => router.replace(`/lesson/${activeLesson.id}`)} />
          </View>
        ) : (
          <View style={styles.pauseActions}>
            <PrimaryButton size="large" label="Resume preview" onPress={resumePreview} loading={resumeBusy} />
            <PrimaryButton size="large" variant="secondary" label="Exit preview" onPress={() => setExitConfirmation(true)} />
          </View>
        )}
        <AppText variant="caption" muted style={styles.disclaimer}>
          Preview only. No assessment, speech recording or learner result is produced.
        </AppText>
      </Screen>
    );
  }

  const displayedActivityIndex = reviewingActivityIndex ?? activeSession.activityIndex;
  const displayedActivity = activeLesson.activities[displayedActivityIndex];
  const isReviewingPrevious = reviewingActivityIndex !== null;

  if (!displayedActivity) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="This activity is unavailable"
          description="The selected activity is no longer part of this sample lesson."
          actionLabel="Return to current activity"
          onAction={() => setReviewingActivityIndex(null)}
        />
      </Screen>
    );
  }

  function reviewPreviousActivity() {
    if (displayedActivityIndex <= 0) return;
    setReviewingActivityIndex(displayedActivityIndex - 1);
    setShowHint(false);
    setShowExampleResponse(false);
  }

  function reviewNextActivity() {
    if (!isReviewingPrevious) return;
    const nextIndex = displayedActivityIndex + 1;
    setReviewingActivityIndex(nextIndex >= activeSession.activityIndex ? null : nextIndex);
    setShowHint(false);
    setShowExampleResponse(false);
  }

  function handlePrimaryAction() {
    if (actionLocked.current || activeSession.status !== 'active') return;
    actionLocked.current = true;
    const generation = lessonGenerationRef.current;

    if (shouldAdvanceLessonPreviewActivity(activeSession, activeActivity)) {
      if (!attemptId) {
        actionLocked.current = false;
        setPersistenceError(true);
        return;
      }
      const next = advanceLessonPreviewActivity(activeSession, activeActivity, activeLesson.activities.length);
      const nextActivityId = next.status === 'completed'
        ? null
        : activeLesson.activities[next.activityIndex]?.id ?? null;
      void completeLessonPreviewActivity(attemptId, activeActivity.id, nextActivityId)
        .then((completedAttempt) => {
          if (!isCurrentGeneration(generation)) return;
          if (completedAttempt.status === 'completed') {
            router.replace(`/lesson/summary/${activeLesson.id}?attemptId=${completedAttempt.attemptId}`);
            return;
          }
          const savedNextIndex = activeLesson.activities.findIndex((item) => item.id === completedAttempt.currentActivityId);
          setSession(createActiveLessonSession(activeLesson.id, activeLesson.activities.length, Math.max(0, savedNextIndex)));
          setShowHint(false);
          setShowExampleResponse(false);
          setReviewingActivityIndex(null);
          setPersistenceError(false);
        })
        .catch(async () => {
          if (!isCurrentGeneration(generation)) return;
          const skippedRequiredCount = await getSkippedRequiredActivityCount(attemptId).catch(() => 0);
          if (!isCurrentGeneration(generation)) return;
          try {
            const restored = await openLessonPreviewAttempt(activeLesson.id, activeLesson.activities.map((item) => item.id));
            if (!isCurrentGeneration(generation)) return;
            if (restored.status === 'completed') {
              router.replace(`/lesson/summary/${activeLesson.id}?attemptId=${restored.attemptId}`);
              return;
            }
            const restoredIndex = restored.activities.findIndex((item) => item.activityId === restored.currentActivityId);
            const restoredSession = createActiveLessonSession(activeLesson.id, activeLesson.activities.length, Math.max(0, restoredIndex));
            setAttemptId(restored.attemptId);
            setSession(skippedRequiredCount > 0 ? { ...restoredSession, feedback: { kind: 'info', message: `You still have ${skippedRequiredCount} required ${skippedRequiredCount === 1 ? 'activity' : 'activities'} to complete. ${skippedRequiredCount === 1 ? 'It was' : 'They were'} skipped earlier and remain incomplete; complete them before this sample preview can finish.` } } : restoredSession);
            setPersistenceError(false);
          } catch {
            if (isCurrentGeneration(generation)) setPersistenceError(true);
          }
        })
        .finally(() => {
          if (isCurrentGeneration(generation)) actionLocked.current = false;
        });
      return;
    }

    if (canSubmitLessonPreviewActivity(activeSession, activeActivity)) {
      const next = submitLessonPreviewActivity(activeSession, activeActivity, checkSampleSentenceAnswer);
      if (next !== activeSession) {
        setSession(next);
        actionLocked.current = false;
        return;
      }
    }

    actionLocked.current = false;
  }

  function handleSkipActivity() {
    if (actionLocked.current || activeSession.status !== 'active' || isReviewingPrevious) return;
    if (!attemptId) { setPersistenceError(true); return; }
    actionLocked.current = true;
    const generation = lessonGenerationRef.current;
    void skipLessonPreviewActivity(attemptId, activeActivity.id)
      .then((result) => {
        if (!isCurrentGeneration(generation)) return;
        const nextIndex = activeLesson.activities.findIndex((item) => item.id === result.activityId);
        if (nextIndex < 0) throw new Error('The next sample activity is not part of this lesson.');
        setAttemptId(result.attempt.attemptId);
        setSession({ ...createActiveLessonSession(activeLesson.id, activeLesson.activities.length, nextIndex), feedback: { kind: 'info', message: result.revisitedSkippedActivity ? 'This required activity remains incomplete. It has been returned to you so you can complete it before the sample preview finishes.' : 'Skipped for now. This required activity remains incomplete and must be revisited before the sample preview can finish.' } });
        setShowHint(false); setShowExampleResponse(false); setReviewingActivityIndex(null); setPersistenceError(false);
      })
      .catch((error: unknown) => {
        if (!isCurrentGeneration(generation)) return;
        if (error instanceof Error && error.message === 'No other unfinished activity is available. Complete this activity to finish the preview.') {
          setSession((current) => current ? { ...current, feedback: { kind: 'info', message: error.message } } : current);
          return;
        }
        void openLessonPreviewAttempt(activeLesson.id, activeLesson.activities.map((item) => item.id))
          .then((restored) => {
            if (!isCurrentGeneration(generation)) return;
            if (restored.status === 'completed') { router.replace(`/lesson/summary/${activeLesson.id}?attemptId=${restored.attemptId}`); return; }
            const index = restored.activities.findIndex((item) => item.activityId === restored.currentActivityId);
            setAttemptId(restored.attemptId);
            setSession({ ...createActiveLessonSession(activeLesson.id, activeLesson.activities.length, Math.max(0, index)), feedback: { kind: 'info', message: 'Your saved lesson position was restored. Continue this activity or try the skip action again.' } });
            setPersistenceError(false);
          }).catch(() => {
            if (isCurrentGeneration(generation)) setPersistenceError(true);
          });
      })
      .finally(() => {
        if (isCurrentGeneration(generation)) actionLocked.current = false;
      });
  }
  function updateResponse(response: string) {
    setSession((current) => current ? updateLessonPreviewResponse(current, response) : current);
  }

  function selectChoice(choiceId: string) {
    setSession((current) => current
      ? selectLessonPreviewChoice(current, activeActivity, choiceId)
      : current);
  }

  return (
    <Screen testID="lesson-preview-player">
      {persistenceError ? (
        <StatePanel state="error" title="Progress was not saved" description="Your sample answer remains temporary. Try the activity action again to save the lesson position." />
      ) : null}

      <View style={styles.topActions}>
        <PrimaryButton
          size="compact"
          label="Pause preview"
          variant="ghost"
          onPress={() => setIsPaused(true)}
        />
        <PrimaryButton
          size="compact"
          label="Exit preview"
          variant="ghost"
          onPress={() => setExitConfirmation(true)}
        />
      </View>

      <PrimaryButton
        size="compact"
        label="End this attempt"
        variant="ghost"
        onPress={confirmEndAttempt}
      />

      <ScreenHeader
        eyebrow={isReviewingPrevious
          ? `REVIEWING ACTIVITY ${displayedActivityIndex + 1} OF ${activeLesson.activities.length}`
          : `ACTIVITY ${activeSession.activityIndex + 1} OF ${activeLesson.activities.length} · ${activeActivity.type.replaceAll('-', ' ').toUpperCase()}`}
        title={displayedActivity.title}
        description={displayedActivity.instruction}
        trailing={
          <View style={[styles.previewPill, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="eye-outline" size={14} color={colors.violet} />
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText>
          </View>
        }
      />

      <ProgressBar
        value={((displayedActivityIndex + 1) / activeLesson.activities.length) * 100}
        label={`${isReviewingPrevious ? 'Review' : 'Preview'} step ${displayedActivityIndex + 1} of ${activeLesson.activities.length}`}
        showValue={false}
        height={6}
      />

      <View style={styles.stepReviewActions}>
        <PrimaryButton
          size="compact"
          variant="secondary"
          label="Previous step"
          onPress={reviewPreviousActivity}
          disabled={displayedActivityIndex === 0}
        />
        <AppText variant="caption" muted style={styles.stepReviewLabel}>
          {isReviewingPrevious ? 'READ-ONLY REVIEW' : 'CURRENT STEP'}
        </AppText>
        <PrimaryButton
          size="compact"
          variant="secondary"
          label="Next step"
          onPress={reviewNextActivity}
          disabled={!isReviewingPrevious}
        />
      </View>

      <LessonActivityPanel
        activity={displayedActivity}
        response={isReviewingPrevious ? '' : activeSession.response}
        selectedChoiceId={isReviewingPrevious ? null : activeSession.selectedChoiceId}
        feedback={isReviewingPrevious ? null : activeSession.feedback}
        showHint={showHint}
        showExampleResponse={showExampleResponse}
        readOnly={isReviewingPrevious}
        onChangeResponse={updateResponse}
        onSelectChoice={selectChoice}
        onToggleHint={() => setShowHint((visible) => !visible)}
        onToggleExampleResponse={() => setShowExampleResponse((visible) => !visible)}
      />

      <View style={styles.footer}>
        <PrimaryButton
          size="large"
          label={isReviewingPrevious
            ? 'Return to current activity'
            : getLessonPreviewActionLabel(activeSession, activeActivity, activeLesson.activities.length)}
          onPress={isReviewingPrevious ? () => setReviewingActivityIndex(null) : handlePrimaryAction}
          disabled={!isReviewingPrevious &&
            !shouldAdvanceLessonPreviewActivity(activeSession, activeActivity) &&
            !canSubmitLessonPreviewActivity(activeSession, activeActivity)}
        />
        {!isReviewingPrevious ? (
          <>
            <PrimaryButton size="large" variant="secondary" label="Skip for now" onPress={handleSkipActivity} />
            <AppText variant="caption" muted>Skipping does not count as completion. Required activities must be revisited before this preview can finish.</AppText>
          </>
        ) : null}
        <AppText variant="caption" muted style={styles.disclaimer}>
          Sample responses are temporary and are not saved, uploaded or used to estimate English proficiency. Activity position is saved locally so this preview can resume.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.xs },
  stepReviewActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  stepReviewLabel: { flex: 1, textAlign: 'center' },
  previewPill: { minHeight: 30, borderRadius: radius.pill, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pauseCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  pauseIcon: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  pauseCopy: { flex: 1, gap: spacing.xs },
  pauseActions: { gap: spacing.sm },
  activityCard: { gap: spacing.section, padding: spacing.xl },
  sampleText: { gap: spacing.xs },
  hintGroup: { gap: spacing.sm, alignItems: 'flex-start' },
  feedbackGroup: { gap: spacing.sm },
  inlineNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderRadius: radius.md, padding: spacing.md },
  choices: { gap: spacing.sm },
  inputGroup: { gap: spacing.sm },
  textInput: { minHeight: 56, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 17, lineHeight: 25 },
  feedback: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
