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

  if (!session || session.status === 'completed') {
    return (
      <Screen>
        <StatePanel
          state="notice"
          title="Sample preview finished"
          description="Opening the sample summary."
          actionLabel="View summary"
          onAction={() => router.replace(`/lesson/summary/${lesson.id}`)}
        />
      </Screen>
    );
  }

  const activity: DemoActivity | undefined = lesson.activities[session.activityIndex];
  if (!activity) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="This activity is unavailable"
          description="The sample activity list changed. Return to the lesson details and start again."
          actionLabel="Return to lesson"
          onAction={() => router.replace(`/lesson/${lesson.id}`)}
        />
      </Screen>
    );
  }

  function handlePrimaryAction() {
    if (actionLocked.current || session.status !== 'active') return;
    actionLocked.current = true;

    if (shouldAdvanceLessonPreviewActivity(session, activity)) {
      const next = advanceLessonPreviewActivity(session, activity, lesson.activities.length);
      if (next.status === 'completed') {
        router.replace(`/lesson/summary/${lesson.id}`);
        return;
      }
      setSession(next);
      return;
    }

    if (canSubmitLessonPreviewActivity(session, activity)) {
      const next = submitLessonPreviewActivity(session, activity, checkSampleSentenceAnswer);
      if (next !== session) {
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
      ? selectLessonPreviewChoice(current, activity, choiceId)
      : current);
  }

  return (
    <Screen testID="lesson-preview-player">
      <PrimaryButton
        size="compact"
        label="Exit preview"
        variant="ghost"
        onPress={() => router.replace(`/lesson/${lesson.id}`)}
        accessibilityLabel="Exit sample lesson preview"
      />

      <ScreenHeader
        eyebrow={`ACTIVITY ${session.activityIndex + 1} OF ${lesson.activities.length} · ${activity.type.replaceAll('-', ' ').toUpperCase()}`}
        title={activity.title}
        description={activity.instruction}
        trailing={
          <View style={[styles.previewPill, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="eye-outline" size={14} color={colors.violet} />
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText>
          </View>
        }
      />

      <ProgressBar
        value={((session.activityIndex + 1) / lesson.activities.length) * 100}
        label={`Preview step ${session.activityIndex + 1} of ${lesson.activities.length}`}
        showValue={false}
        height={6}
      />

      <GlassCard variant="raised" style={styles.activityCard}>
        <AppText variant="caption" muted>SAMPLE PROMPT</AppText>
        <AppText variant="h2">{activity.prompt}</AppText>
        {activity.sampleText && activity.sampleText !== activity.prompt ? (
          <GlassCard variant="soft" style={styles.sampleText}>
            <AppText variant="bodyLarge">{activity.sampleText}</AppText>
          </GlassCard>
        ) : null}

        {activity.type === 'repeat' || activity.type === 'read-aloud' ? (
          <View style={[styles.inlineNotice, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="volume-mute-outline" size={17} color={colors.secondary} />
            <AppText variant="bodySmall" muted>Text-only activity. Audio playback and microphone capture are not connected.</AppText>
          </View>
        ) : null}

        {activity.type === 'listen-and-pick' ? (
          <View
            style={styles.choices}
            accessibilityRole="radiogroup"
            accessibilityLabel="Choose the meaning of the sample transcript"
          >
            {activity.choices?.map((choice) => (
              <OptionCard
                key={choice.id}
                label={choice.label}
                selected={session.selectedChoiceId === choice.id}
                onPress={() => selectChoice(choice.id)}
              />
            ))}
          </View>
        ) : null}

        {activity.type === 'sentence-completion' || activity.type === 'quick-fire-qa' || activity.type === 'guided-dialogue' ? (
          <View style={styles.inputGroup}>
            <AppText variant="bodySmall" style={{ fontWeight: '700' }}>YOUR SAMPLE RESPONSE</AppText>
            <TextInput
              value={session.response}
              onChangeText={updateResponse}
              placeholder={activity.type === 'sentence-completion' ? 'Type the missing word' : 'Write a short response'}
              placeholderTextColor={colors.tertiary}
              accessibilityLabel="Your sample response"
              multiline={activity.type !== 'sentence-completion'}
              textAlignVertical={activity.type === 'sentence-completion' ? 'center' : 'top'}
              returnKeyType={activity.type === 'sentence-completion' ? 'done' : 'default'}
              maxLength={280}
              style={[
                styles.textInput,
                { color: colors.text, backgroundColor: colors.raised, borderColor: colors.border },
              ]}
            />
            {activity.sampleResponse ? (
              <AppText variant="caption" muted>Example: {activity.sampleResponse}</AppText>
            ) : null}
          </View>
        ) : null}

        {session.feedback ? (
          <GlassCard
            variant="soft"
            style={styles.feedback}
            accessible
            accessibilityRole="text"
            accessibilityLiveRegion="polite"
          >
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.gold} />
            <AppText variant="bodySmall">{session.feedback.message}</AppText>
          </GlassCard>
        ) : null}
      </GlassCard>

      <View style={styles.footer}>
        <PrimaryButton
          size="large"
          label={getLessonPreviewActionLabel(session, activity, lesson.activities.length)}
          onPress={handlePrimaryAction}
          disabled={!shouldAdvanceLessonPreviewActivity(session, activity) && !canSubmitLessonPreviewActivity(session, activity)}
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
});
