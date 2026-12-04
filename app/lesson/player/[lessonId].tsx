import { useState } from 'react';
import { TextInput, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { OptionCard } from '@/components/OptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import {
  getLessonPreview,
  checkSampleSentenceAnswer,
  type DemoActivity,
} from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

function activityActionLabel(activity: DemoActivity, readyForNext: boolean): string {
  if (readyForNext) return 'Continue to next activity';
  if (activity.type === 'repeat' || activity.type === 'read-aloud') return 'Continue text preview';
  if (activity.type === 'sentence-completion' || activity.type === 'listen-and-pick') return 'Check sample answer';
  if (activity.type === 'quick-fire-qa') return 'Save sample response';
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
  const canCheck = activity.type === 'listen-and-pick'
    ? Boolean(choiceId)
    : answer.trim().length > 0;

  function checkAnswer() {
    if (activity.type === 'sentence-completion') {
      const correct = checkSampleSentenceAnswer(answer, activity.acceptedAnswers ?? []);
      setFeedback(correct
        ? 'That completes this sample sentence. This is a simple text check, not a proficiency score.'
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
      <View style={styles.header}>
        <PrimaryButton label="Exit preview" variant="ghost" onPress={() => router.replace(`/lesson/${activeLesson.id}`)} />
        <AppText variant="caption" muted>LESSON PLAYER · DEMO ONLY</AppText>
        <AppText variant="h1">{activeLesson.title}</AppText>
        <ProgressBar
          value={((activityIndex + 1) / activeLesson.activities.length) * 100}
          label={`Preview step ${activityIndex + 1} of ${activeLesson.activities.length}`}
        />
      </View>

      <GlassCard>
        <AppText variant="caption" muted>ACTIVITY {activityIndex + 1} · {activity.type.replaceAll('-', ' ').toUpperCase()}</AppText>
        <AppText variant="h2">{activity.title}</AppText>
        <AppText muted>{activity.instruction}</AppText>
        <View style={[styles.promptCard, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
          <AppText variant="bodyLarge">{activity.prompt}</AppText>
          {activity.sampleText ? <AppText>{activity.sampleText}</AppText> : null}
        </View>

        {activity.type === 'repeat' || activity.type === 'read-aloud' ? (
          <StatePanel
            state="notice"
            title="Text-only speaking preview"
            description="Read the sample aloud privately, then continue. This screen does not open the microphone or listen to your voice."
          />
        ) : null}

        {activity.type === 'sentence-completion' || activity.type === 'quick-fire-qa' || activity.type === 'guided-dialogue' ? (
          <View style={styles.inputGroup}>
            <AppText variant="bodySmall">Your sample response</AppText>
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
                {
                  color: colors.text,
                  backgroundColor: colors.raised,
                  borderColor: colors.border,
                },
              ]}
            />
            {activity.sampleResponse ? (
              <AppText variant="caption" muted>Example: {activity.sampleResponse}</AppText>
            ) : null}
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

        {feedback ? (
          <View style={[styles.feedback, { borderColor: colors.border, backgroundColor: colors.glass }]}>
            <AppText variant="bodySmall">{feedback}</AppText>
          </View>
        ) : null}
      </GlassCard>

      <View style={styles.footer}>
        <PrimaryButton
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
          Preview interactions are temporary. They do not update learner progress or estimate English proficiency.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  promptCard: { borderWidth: 1, borderRadius: 16, padding: spacing.card, gap: spacing.sm },
  inputGroup: { gap: spacing.sm },
  textInput: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 17,
    lineHeight: 25,
  },
  choices: { gap: spacing.sm },
  feedback: { borderWidth: 1, borderRadius: 12, padding: spacing.md },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
