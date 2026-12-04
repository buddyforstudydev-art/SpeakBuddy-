import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { OptionCard } from '@/components/OptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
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

  const question = questions[questionIndex];
  const correct = checked && selectedOption
    ? checkGrammarSampleAnswer(question.id, selectedOption)
    : false;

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
      <View style={styles.header}>
        <PrimaryButton
          label="Back to Practice"
          variant="ghost"
          onPress={() => router.back()}
          accessibilityLabel="Go back to Practice"
        />
        <AppText variant="caption" muted>GRAMMAR IN USE · SAMPLE</AppText>
        <AppText variant="h1">Build clear sentences.</AppText>
        <AppText muted>Practise one useful language pattern at a time.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Sample exercise only"
        description="These authored examples demonstrate the grammar practice flow. Answers stay in this screen and do not update learner progress or a proficiency score."
      />

      <SectionHeader
        title={"Question " + String(questionIndex + 1)}
        description={String(questionIndex + 1) + ' of ' + String(questions.length)}
      />

      <GlassCard style={styles.exerciseCard}>
        <AppText variant="caption" muted>COMPLETE THE SENTENCE</AppText>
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
          <View style={[
            styles.feedback,
            {
              backgroundColor: colors.glassStrong,
              borderColor: correct ? colors.success : colors.warning,
            },
          ]}>
            <AppText variant="bodyLarge" style={{ color: correct ? colors.success : colors.warning, fontWeight: '700' }}>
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
            ? 'This is practice feedback for the example only. Nothing has been saved.'
            : 'Choose one answer to reveal the sample explanation.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  exerciseCard: { gap: spacing.md },
  options: { gap: spacing.sm },
  feedback: { borderWidth: 1, borderRadius: 14, padding: spacing.md, gap: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
