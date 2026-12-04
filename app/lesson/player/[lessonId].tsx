import { useState } from 'react';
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
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

function activityActionLabel(activity: DemoActivity, readyForNext: boolean): string {
  if (readyForNext) return 'Continue to next activity';
  if (activity.type === 'repeat' || activity.type === 'read-aloud') return 'Continue text preview';
  if (activity.type === 'sentence-completion' || activity.type === 'listen-and-pick') return 'Check sample answer';
  if (activity.type === 'quick-fire-qa') return 'Show sample response';
  return 'Preview my reply';
}

export default function LessonPlayerScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const lesson = getLessonPreview(lessonId);
  const [activityIndex, setActivityIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [choiceId, setChoiceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [readyForNext, setReadyForNext] = useState(false);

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
  const activity = activeLesson.activities[activityIndex];
  const activityLabel = activity.type.replaceAll('-', ' ').toUpperCase();
  const canCheck = activity.type === 'listen-and-pick'
    ? Boolean(choiceId)
    : answer.trim().length > 0;

  function checkAnswer() {
    if (activity.type === 'sentence-completion') {
      const correct = checkSampleSentenceAnswer(answer, activity.acceptedAnswers ?? []);
      setFeedback(correct
        ? 'That completes this sample sentence. This simple text check is not a proficiency score.'
        : `Try “${activity.acceptedAnswers?.[0] ?? 'the example word'}” in the blank. This is only a sample exercise.`);
      setReadyForNext(correct);
      return;
    }

    if (activity.type === 'listen-and-pick') {
      const correct = choiceId === activity.correctChoiceId;
      setFeedback(correct
        ? 'That matches the meaning of the sample transcript.'
        : 'Read the sample transcript again. The speaker says they come from Jaipur.');
      setReadyForNext(true);
      return;
    }

    if (activity.type === 'quick-fire-qa') {
      setFeedback('Your text is visible only in this temporary preview. It is not saved, sent or evaluated.');
      setReadyForNext(true);
      return;
    }

    if (activity.type === 'guided-dialogue') {
      setFeedback('Your reply is ready for the preview. No AI model is connected to generate a response.');
      setReadyForNext(true);
    }
  }

  function advance() {
    if (activityIndex >= activeLesson.activities.length - 1) {
      router.replace(`/lesson/summary/${activeLesson.id}`);
      return;
    }
    setActivityIndex((index) => index + 1);
    setAnswer('');
    setChoiceId(null);
    setFeedback(null);
    setReadyForNext(false);
  }

  function handlePrimaryAction() {
    if (readyForNext || activity.type === 'repeat' || activity.type === 'read-aloud') {
      advance();
    } else {
      checkAnswer();
    }
  }

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Exit preview"
        variant="ghost"
        onPress={() => router.replace(`/lesson/${activeLesson.id}`)}
        accessibilityLabel="Exit sample lesson preview"
      />

      <ScreenHeader
        eyebrow={`ACTIVITY ${activityIndex + 1} OF ${activeLesson.activities.length} · ${activityLabel}`}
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
        value={((activityIndex + 1) / activeLesson.activities.length) * 100}
        label={`Preview step ${activityIndex + 1} of ${activeLesson.activities.length}`}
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
          <View style={styles.choices} accessibilityRole="radiogroup">
            {activity.choices?.map((choice) => (
              <OptionCard
                key={choice.id}
                label={choice.label}
                selected={choiceId === choice.id}
                onPress={() => { setChoiceId(choice.id); setFeedback(null); setReadyForNext(false); }}
              />
            ))}
          </View>
        ) : null}

        {activity.type === 'sentence-completion' || activity.type === 'quick-fire-qa' || activity.type === 'guided-dialogue' ? (
          <View style={styles.inputGroup}>
            <AppText variant="bodySmall" style={{ fontWeight: '700' }}>YOUR SAMPLE RESPONSE</AppText>
            <TextInput
              value={answer}
              onChangeText={(value) => { setAnswer(value); setFeedback(null); setReadyForNext(false); }}
              placeholder={activity.type === 'sentence-completion' ? 'Type the missing word' : 'Write a short response'}
              placeholderTextColor={colors.tertiary}
              accessibilityLabel="Your sample response"
              multiline={activity.type !== 'sentence-completion'}
              textAlignVertical={activity.type === 'sentence-completion' ? 'center' : 'top'}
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

        {feedback ? (
          <GlassCard variant="soft" style={styles.feedback}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.gold} />
            <AppText variant="bodySmall">{feedback}</AppText>
          </GlassCard>
        ) : null}
      </GlassCard>

      <View style={styles.footer}>
        <PrimaryButton
          size="large"
          label={activityActionLabel(activity, readyForNext)}
          onPress={handlePrimaryAction}
          disabled={
            !readyForNext &&
            activity.type !== 'repeat' &&
            activity.type !== 'read-aloud' &&
            !canCheck
          }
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
