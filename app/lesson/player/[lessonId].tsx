import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Platform, TextInput, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { OptionCard } from '@/components/OptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import {
  getLessonPreview,
  checkSampleSentenceAnswer,
  type DemoActivity,
} from '@/application/learningPreview';
import { openLessonPreviewAttempt, completeLessonPreviewActivity, abandonLessonPreviewAttempt } from '@/application/lessonAttempt';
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
  const [loadAttempt, setLoadAttempt] = useState(0);
  const actionLocked = useRef(false);

  useEffect(() => {
    let active = true;
    setSession(null);
    setAttemptId(null);
    setLoadingAttempt(true);
    setPersistenceError(false);
    setIsPaused(false);
    setExitConfirmation(false);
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
        if (!active) return;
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
        if (active) setPersistenceError(true);
      })
      .finally(() => {
        if (active) setLoadingAttempt(false);
      });

    return () => { active = false; };
  }, [lessonKey, lessonActivityCount, loadAttempt]);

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

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (actionLocked.current) return true;

      Alert.alert(
        'Pause this sample lesson?',
        'Your activity position is saved on this device. Your typed sample response is not saved.',
        [
          { text: 'Keep learning', style: 'cancel' },
          {
            text: 'Save and exit',
            onPress: () => router.replace(`/lesson/${lessonKey}`),
          },
          {
            text: 'End attempt',
            style: 'destructive',
            onPress: () => {
              if (actionLocked.current) return;
              actionLocked.current = true;
              void abandonLessonPreviewAttempt(attemptId)
                .then(() => router.replace(`/lesson/${lessonKey}`))
                .catch(() => setPersistenceError(true))
                .finally(() => {
                  actionLocked.current = false;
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
    Alert.alert(
      'End this sample attempt?',
      'You will no longer be able to resume this attempt. Your sample responses are temporary and are not saved.',
      [
        { text: 'Keep learning', style: 'cancel' },
        {
          text: 'End attempt',
          style: 'destructive',
          onPress: () => {
            actionLocked.current = true;
            void abandonLessonPreviewAttempt(attemptId)
              .then(() => router.replace(`/lesson/${activeLesson.id}`))
              .catch(() => setPersistenceError(true))
              .finally(() => {
                actionLocked.current = false;
              });
          },
        },
      ],
    );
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
            : 'Take a break. Your current activity position is saved on this device. Your response remains temporary.'}
        />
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
            <PrimaryButton size="large" label="Resume preview" onPress={() => setIsPaused(false)} />
            <PrimaryButton size="large" variant="secondary" label="Exit preview" onPress={() => setExitConfirmation(true)} />
          </View>
        )}
        <AppText variant="caption" muted style={styles.disclaimer}>
          Preview only. No assessment, speech recording or learner result is produced.
        </AppText>
      </Screen>
    );
  }

  function handlePrimaryAction() {
    if (actionLocked.current || activeSession.status !== 'active') return;
    actionLocked.current = true;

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
        .then(() => {
          if (next.status === 'completed') {
            router.replace(`/lesson/summary/${activeLesson.id}`);
            return;
          }
          setSession(next);
          setShowHint(false);
          setPersistenceError(false);
        })
        .catch(() => {
          void openLessonPreviewAttempt(
            activeLesson.id,
            activeLesson.activities.map((item) => item.id),
          ).then((restored) => {
            if (restored.status === 'completed') {
              router.replace(`/lesson/summary/${activeLesson.id}`);
              return;
            }
            const restoredIndex = restored.activities.findIndex(
              (item) => item.activityId === restored.currentActivityId,
            );
            setAttemptId(restored.attemptId);
            setSession(createActiveLessonSession(
              activeLesson.id,
              activeLesson.activities.length,
              Math.max(0, restoredIndex),
            ));
            setPersistenceError(false);
          }).catch(() => {
            setPersistenceError(true);
          });
        })
        .finally(() => {
          actionLocked.current = false;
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
        accessibilityLabel="End and abandon this sample lesson attempt"
      />

      <ScreenHeader
        eyebrow={`ACTIVITY ${activeSession.activityIndex + 1} OF ${activeLesson.activities.length} · ${activeActivity.type.replaceAll('-', ' ').toUpperCase()}`}
        title={activeActivity.title}
        description={activeActivity.instruction}
        trailing={
          <View style={[styles.previewPill, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="eye-outline" size={14} color={colors.violet} />
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText>
          </View>
        }
      />

      <ProgressBar
        value={((activeSession.activityIndex + 1) / activeLesson.activities.length) * 100}
        label={`Preview step ${activeSession.activityIndex + 1} of ${activeLesson.activities.length}`}
        showValue={false}
        height={6}
      />

      <GlassCard variant="raised" style={styles.activityCard}>
        <AppText variant="caption" muted>SAMPLE PROMPT</AppText>
        <AppText variant="h2">{activeActivity.prompt}</AppText>
        {activeActivity.type === 'sentence-completion' && activeActivity.sampleText ? (
          <View style={styles.hintGroup}>
            <PrimaryButton
              size="compact"
              variant="secondary"
              label={showHint ? 'Hide hint' : 'Show hint'}
              onPress={() => setShowHint((visible) => !visible)}
            />
            {showHint ? (
              <GlassCard variant="soft" style={styles.sampleText}>
                <AppText variant="bodyLarge">{activeActivity.sampleText}</AppText>
              </GlassCard>
            ) : null}
          </View>
        ) : activeActivity.sampleText && activeActivity.sampleText !== activeActivity.prompt ? (
          <GlassCard variant="soft" style={styles.sampleText}>
            <AppText variant="bodyLarge">{activeActivity.sampleText}</AppText>
          </GlassCard>
        ) : null}

        {activeActivity.type === 'repeat' || activeActivity.type === 'read-aloud' ? (
          <View style={[styles.inlineNotice, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="volume-mute-outline" size={17} color={colors.secondary} />
            <AppText variant="bodySmall" muted>Text-only activity. Audio playback and microphone capture are not connected.</AppText>
          </View>
        ) : null}

        {activeActivity.type === 'listen-and-pick' ? (
          <View
            style={styles.choices}
            accessibilityRole="radiogroup"
            accessibilityLabel="Choose the meaning of the sample transcript"
          >
            {activeActivity.choices?.map((choice) => (
              <OptionCard
                key={choice.id}
                label={choice.label}
                selected={activeSession.selectedChoiceId === choice.id}
                onPress={() => selectChoice(choice.id)}
              />
            ))}
          </View>
        ) : null}

        {activeActivity.type === 'sentence-completion' || activeActivity.type === 'quick-fire-qa' || activeActivity.type === 'guided-dialogue' ? (
          <View style={styles.inputGroup}>
            <AppText variant="bodySmall" style={{ fontWeight: '700' }}>YOUR SAMPLE RESPONSE</AppText>
            <TextInput
              value={activeSession.response}
              onChangeText={updateResponse}
              placeholder={activeActivity.type === 'sentence-completion' ? 'Type the missing word' : 'Write a short response'}
              placeholderTextColor={colors.tertiary}
              accessibilityLabel="Your sample response"
              multiline={activeActivity.type !== 'sentence-completion'}
              textAlignVertical={activeActivity.type === 'sentence-completion' ? 'center' : 'top'}
              returnKeyType={activeActivity.type === 'sentence-completion' ? 'done' : 'default'}
              maxLength={280}
              style={[
                styles.textInput,
                { color: colors.text, backgroundColor: colors.raised, borderColor: colors.border },
              ]}
            />
            {activeActivity.sampleResponse ? (
              <AppText variant="caption" muted>Example: {activeActivity.sampleResponse}</AppText>
            ) : null}
          </View>
        ) : null}

        {activeSession.feedback ? (
          <View style={styles.feedbackGroup}>
            <View accessible accessibilityRole="text" accessibilityLiveRegion="polite">
              <GlassCard variant="soft" style={styles.feedback}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.gold} />
                <AppText variant="bodySmall">{activeSession.feedback.message}</AppText>
              </GlassCard>
            </View>
            {activeSession.feedback.kind === 'retry' && activeActivity.type === 'sentence-completion' ? (
              <PrimaryButton
                size="compact"
                variant="secondary"
                label="Clear response and try again"
                onPress={() => updateResponse('')}
              />
            ) : null}
          </View>
        ) : null}
      </GlassCard>

      <View style={styles.footer}>
        <PrimaryButton
          size="large"
          label={getLessonPreviewActionLabel(activeSession, activeActivity, activeLesson.activities.length)}
          onPress={handlePrimaryAction}
          disabled={!shouldAdvanceLessonPreviewActivity(activeSession, activeActivity) && !canSubmitLessonPreviewActivity(activeSession, activeActivity)}
        />
        <AppText variant="caption" muted style={styles.disclaimer}>
          Sample responses are temporary and are not saved, uploaded or used to estimate English proficiency. Activity position is saved locally so this preview can resume.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.xs },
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
