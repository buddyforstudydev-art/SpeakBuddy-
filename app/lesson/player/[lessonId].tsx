import { useEffect, useRef, useState } from 'react';
import { TextInput, StyleSheet, View } from 'react-native';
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

export default function LessonPlayerScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const lesson = getLessonPreview(lessonId);
  const lessonKey = lesson?.id ?? null;
  const lessonActivityCount = lesson?.activities.length ?? 0;
  const [session, setSession] = useState<LessonPreviewSessionState | null>(
    () => lessonKey && lessonActivityCount > 0
      ? createLessonPreviewSession(lessonKey, lessonActivityCount)
      : null,
  );
  const actionLocked = useRef(false);

  useEffect(() => {
    setSession(lessonKey && lessonActivityCount > 0
      ? createLessonPreviewSession(lessonKey, lessonActivityCount)
      : null);
    actionLocked.current = false;
  }, [lessonKey, lessonActivityCount]);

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

  function handlePrimaryAction() {
    if (actionLocked.current || activeSession.status !== 'active') return;
    actionLocked.current = true;

    if (shouldAdvanceLessonPreviewActivity(activeSession, activeActivity)) {
      const next = advanceLessonPreviewActivity(activeSession, activeActivity, activeLesson.activities.length);
      if (next.status === 'completed') {
        router.replace(`/lesson/summary/${activeLesson.id}`);
        return;
      }
      setSession(next);
      return;
    }

    if (canSubmitLessonPreviewActivity(activeSession, activeActivity)) {
      const next = submitLessonPreviewActivity(activeSession, activeActivity, checkSampleSentenceAnswer);
      if (next !== activeSession) {
        setSession(next);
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
      <PrimaryButton
        size="compact"
        label="Exit preview"
        variant="ghost"
        onPress={() => router.replace(`/lesson/${activeLesson.id}`)}
        accessibilityLabel="Exit sample lesson preview"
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
        {activeActivity.sampleText && activeActivity.sampleText !== activeActivity.prompt ? (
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
          <View accessible accessibilityRole="text" accessibilityLiveRegion="polite">
            <GlassCard variant="soft" style={styles.feedback}>
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.gold} />
              <AppText variant="bodySmall">{activeSession.feedback.message}</AppText>
            </GlassCard>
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
          Sample responses are temporary and are not saved, uploaded or used to estimate English proficiency.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewPill: { minHeight: 30, borderRadius: radius.pill, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  activityCard: { gap: spacing.section, padding: spacing.xl },
  sampleText: { gap: spacing.xs },
  inlineNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderRadius: radius.md, padding: spacing.md },
  choices: { gap: spacing.sm },
  inputGroup: { gap: spacing.sm },
  textInput: { minHeight: 56, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 17, lineHeight: 25 },
  feedback: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
