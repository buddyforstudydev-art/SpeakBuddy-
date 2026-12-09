import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { OptionCard } from '@/components/OptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getGrammarSampleQuestions, checkGrammarSampleAnswer } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function GrammarPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const questions = getGrammarSampleQuestions();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (questions.length === 0) {
    return (
      <Screen>
        <ScreenHeader
          eyebrow="LANGUAGE SKILLS"
          title="Grammar in Use"
          description="Short sentence-building practice."
        />
        <StatePanel
          state="empty"
          title="No sample questions are available"
          description="The grammar preview is unavailable in this build."
          actionLabel="Back to Practice"
          onAction={() => router.replace('/(tabs)/practice')}
        />
      </Screen>
    );
  }

  if (completed) {
    return (
      <Screen testID="grammar-preview-complete">
        <ScreenHeader
          eyebrow="GRAMMAR · PREVIEW COMPLETE"
          title="You explored the sample questions."
          description={questions.length + ' authored grammar examples reviewed at your own pace.'}
        />
        <GlassCard variant="raised" style={styles.completeCard}>
          <View style={[styles.completeIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="checkmark-circle-outline" size={30} color={colors.success} />
          </View>
          <View style={styles.completeCopy}>
            <AppText variant="h3">Grammar preview complete</AppText>
            <AppText variant="bodySmall" muted>{questions.length} sample questions explored</AppText>
          </View>
          <View style={[styles.demoTag, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>DEMO ONLY</AppText>
          </View>
        </GlassCard>
        <StatePanel
          state="notice"
          title="No grammar result was recorded"
          description="Your selections were temporary example interactions. No grammar mastery, learner score or learning-progress record was created."
        />
        <PrimaryButton
          label="Try the grammar sample again"
          onPress={() => {
            setQuestionIndex(0);
            setSelectedOption(null);
            setChecked(false);
            setCompleted(false);
          }}
        />
        <PrimaryButton
          label="Return to Practice"
          variant="secondary"
          onPress={() => router.replace('/(tabs)/practice')}
        />
      </Screen>
    );
  }

  const question = questions[questionIndex];
  const correct = checked && selectedOption
    ? checkGrammarSampleAnswer(question.id, selectedOption)
    : false;
  const progress = ((questionIndex + 1) / questions.length) * 100;

  function retryQuestion() {
    setSelectedOption(null);
    setChecked(false);
  }

  function continuePreview() {
    if (questionIndex === questions.length - 1) {
      setCompleted(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setSelectedOption(null);
    setChecked(false);
  }

  return (
    <Screen testID="grammar-practice">
      <PrimaryButton
        size="compact"
        label="Back to Practice"
        variant="ghost"
        onPress={() => router.replace('/(tabs)/practice')}
        accessibilityLabel="Return to Practice"
      />
      <PrimaryButton
        variant="secondary"
        label="Explore Grammar in Use inside a Language World"
        onPress={() => router.push('/language/mission/meet-someone-new/grammar')}
      />

      <ScreenHeader
        eyebrow="LANGUAGE SKILLS · SAMPLE"
        title="Grammar in Use"
        description="Build clear sentences by practising one useful pattern at a time."
      />

      <GlassCard variant="soft" style={styles.introCard}>
        <View style={[styles.iconWrap, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="book-outline" size={24} color={colors.gold} />
        </View>
        <View style={styles.introCopy}>
          <AppText variant="caption" muted>THREE-QUESTION PREVIEW</AppText>
          <AppText variant="bodyLarge" style={styles.introTitle}>
            Small steps make sentences easier.
          </AppText>
          <AppText variant="bodySmall" muted>
            Choose an answer, review the explanation and retry before moving on.
          </AppText>
        </View>
      </GlassCard>

      <ProgressBar
        value={progress}
        label={`Sample question ${questionIndex + 1} of ${questions.length}`}
        showValue={false}
      />

      <GlassCard style={styles.exerciseCard}>
        <View style={styles.questionMeta}>
          <AppText variant="caption" muted>QUESTION {questionIndex + 1}</AppText>
          <AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>
            {checked ? (correct ? 'ANSWER CHECKED' : 'TRY AGAIN') : 'CHOOSE ONE ANSWER'}
          </AppText>
        </View>
        <AppText variant="h2">{question.prompt}</AppText>
        <AppText muted>{question.instruction}</AppText>

        <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Grammar answer choices">
          {question.options.map((option) => (
            <OptionCard
              key={option.id}
              label={option.label}
              selected={selectedOption === option.id}
              disabled={checked}
              onPress={() => setSelectedOption(option.id)}
            />
          ))}
        </View>

        {checked ? (
          <View
            accessible
            accessibilityLiveRegion="polite"
            style={[
              styles.feedback,
              {
                backgroundColor: colors.glassStrong,
                borderColor: correct ? colors.success : colors.warning,
              },
            ]}
          >
            <AppText
              variant="bodyLarge"
              style={{ color: correct ? colors.success : colors.text, fontWeight: '700' }}
            >
              {correct ? 'That completes the sample sentence.' : 'Review the grammar pattern and try once more.'}
            </AppText>
            <AppText muted>{question.explanation}</AppText>
            {!correct ? (
              <AppText variant="bodySmall" muted>
                The accepted option stays hidden so you can make another attempt.
              </AppText>
            ) : null}
          </View>
        ) : null}
      </GlassCard>

      <View style={styles.footer}>
        {!checked ? (
          <PrimaryButton
            label="Check sample answer"
            onPress={() => setChecked(true)}
            disabled={!selectedOption}
          />
        ) : correct ? (
          <PrimaryButton
            label={questionIndex === questions.length - 1 ? 'View preview summary' : 'Next sample question'}
            onPress={continuePreview}
          />
        ) : (
          <PrimaryButton
            label="Try this question again"
            onPress={retryQuestion}
          />
        )}
        <AppText variant="caption" muted style={styles.disclaimer}>
          {checked
            ? 'This feedback refers to an authored example only. Nothing is saved to learner progress.'
            : 'Your answer stays on this screen and is not added to learner progress.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  introCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  introCopy: { flex: 1, gap: spacing.xs },
  introTitle: { fontWeight: '700' },
  exerciseCard: { gap: spacing.md },
  questionMeta: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
  options: { gap: spacing.sm },
  feedback: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
  completeCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  completeIcon: { width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  completeCopy: { flex: 1, gap: spacing.xs },
  demoTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
});
