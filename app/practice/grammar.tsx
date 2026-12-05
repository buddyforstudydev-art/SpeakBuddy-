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
import { spacing } from '@/design-system/tokens';

export default function GrammarPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const questions = getGrammarSampleQuestions();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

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

  const question = questions[questionIndex];
  const correct = checked && selectedOption
    ? checkGrammarSampleAnswer(question.id, selectedOption)
    : false;
  const progress = ((questionIndex + 1) / questions.length) * 100;

  function continuePreview() {
    if (questionIndex === questions.length - 1) {
      router.replace('/(tabs)/practice');
      return;
    }
    setQuestionIndex((current) => current + 1);
    setSelectedOption(null);
    setChecked(false);
  }

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Back to Practice"
        variant="ghost"
        onPress={() => router.replace('/(tabs)/practice')}
        accessibilityLabel="Return to Practice"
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
            Choose an answer, read the explanation and continue at your own pace.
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
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
            {checked ? (correct ? 'ANSWER CHECKED' : 'REVIEW THE EXAMPLE') : 'CHOOSE ONE ANSWER'}
          </AppText>
        </View>
        <AppText variant="h2">{question.prompt}</AppText>
        <AppText muted>{question.instruction}</AppText>

        <View style={styles.options} accessibilityRole="radiogroup">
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
              style={{ color: correct ? colors.success : colors.warning, fontWeight: '700' }}
            >
              {correct ? 'That completes the sample sentence.' : 'Good try. Review the example below.'}
            </AppText>
            <AppText muted>{question.explanation}</AppText>
            {!correct ? (
              <AppText variant="bodySmall">
                Sample answer: {question.options.find((option) => option.id === question.correctOptionId)?.label}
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
        ) : (
          <PrimaryButton
            label={questionIndex === questions.length - 1 ? 'Finish preview' : 'Next sample question'}
            onPress={continuePreview}
          />
        )}
        <AppText variant="caption" muted style={styles.disclaimer}>
          {checked
            ? 'This is feedback on an authored example only. Nothing has been saved.'
            : 'Your answers stay on this screen and are not added to learner progress.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  introCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  introCopy: { flex: 1, gap: spacing.xs },
  introTitle: { fontWeight: '700' },
  exerciseCard: { gap: spacing.md },
  questionMeta: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
  options: { gap: spacing.sm },
  feedback: { borderWidth: 1, borderRadius: 14, padding: spacing.md, gap: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
