import { useState } from 'react';
import { router } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getSampleVocabularyReviewSet } from '@/application/vocabularyPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const reviewWords = getSampleVocabularyReviewSet(5);

type RecallChoice = 'still-learning' | 'know-it';

export default function VocabularyReviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [recallChoices, setRecallChoices] = useState<Record<RecallChoice, number>>({
    'still-learning': 0,
    'know-it': 0,
  });
  const word = reviewWords[index];

  function chooseRecall(choice: RecallChoice) {
    setRecallChoices((current) => ({ ...current, [choice]: current[choice] + 1 }));
    if (index >= reviewWords.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
    setRevealed(false);
  }

  function restartPreview() {
    setIndex(0);
    setRevealed(false);
    setFinished(false);
    setRecallChoices({ 'still-learning': 0, 'know-it': 0 });
  }

  if (!reviewWords.length) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="No sample words are available"
          description="The vocabulary preview does not contain any review items."
          actionLabel="Back to Words"
          onAction={() => router.replace('/(tabs)/words')}
        />
      </Screen>
    );
  }

  if (finished) {
    return (
      <Screen>
        <ScreenHeader
          eyebrow="SAMPLE REVIEW FINISHED"
          title={'You explored ' + reviewWords.length + ' words.'}
          description="That completes this short vocabulary preview."
          trailing={
            <View style={[styles.completionIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="checkmark" size={26} color={colors.gold} />
            </View>
          }
        />
        <GlassCard variant="raised" style={styles.resultCard}>
          <AppText variant="caption" muted>YOUR TEMPORARY RECALL CHOICES</AppText>
          <View style={styles.resultRow}>
            <View style={[styles.resultIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="checkmark-circle-outline" size={22} color={colors.success} />
            </View>
            <View style={styles.resultCopy}>
              <AppText variant="h3">I know it</AppText>
              <AppText variant="caption" muted>{recallChoices['know-it']} sample choices</AppText>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.resultRow}>
            <View style={[styles.resultIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="book-outline" size={22} color={colors.warning} />
            </View>
            <View style={styles.resultCopy}>
              <AppText variant="h3">Still learning</AppText>
              <AppText variant="caption" muted>{recallChoices['still-learning']} sample choices</AppText>
            </View>
          </View>
        </GlassCard>
        <GlassCard variant="soft" style={styles.finishNote}>
          <AppText variant="h3">No learning record was saved</AppText>
          <AppText variant="bodySmall" muted>
            These are demonstration words. Your recall choices were temporary and do not update mastery, coverage, review dates or a spaced-repetition schedule.
          </AppText>
        </GlassCard>
        <PrimaryButton label="Try the sample again" onPress={restartPreview} />
        <PrimaryButton label="Return to Words" variant="secondary" onPress={() => router.replace('/(tabs)/words')} />
      </Screen>
    );
  }

  return (
    <Screen testID="vocabulary-review">
      <PrimaryButton
        size="compact"
        label="Back to Words"
        variant="ghost"
        onPress={() => router.back()}
        accessibilityLabel="Go back to Words"
      />
      <ScreenHeader
        eyebrow="VOCABULARY · SAMPLE REVIEW"
        title="Build your everyday word bank."
        description="Recall the word first, reveal its meaning, then choose how familiar it feels."
      />
      <GlassCard variant="soft" style={styles.finishNote}>
        <AppText variant="caption" muted>PREVIEW ONLY</AppText>
        <AppText variant="bodySmall" muted>
          Five demonstration words, not the Core-3000 catalogue. Your choices are temporary and are not scheduled for later.
        </AppText>
      </GlassCard>

      <ProgressBar
        value={((index + 1) / reviewWords.length) * 100}
        label={'Sample word ' + (index + 1) + ' of ' + reviewWords.length}
        showValue={false}
      />

      <GlassCard style={styles.wordCard}>
        <View style={styles.wordTop}>
          <View style={[styles.wordIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="book-outline" size={22} color={colors.violet} />
          </View>
          <View style={styles.wordMeta}>
            <AppText variant="caption" muted>{'WORD ' + (index + 1) + ' OF ' + reviewWords.length}</AppText>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>{revealed ? 'BACK OF CARD' : 'FRONT OF CARD'}</AppText>
          </View>
        </View>
        <AppText variant="h1" style={styles.wordTitle}>{word.word}</AppText>
        <AppText variant="bodySmall" muted>{word.partOfSpeech}</AppText>
        <View style={[styles.audioNote, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="volume-mute-outline" size={18} color={colors.tertiary} />
          <AppText variant="caption" muted>Audio and IPA are not included with these sample words.</AppText>
        </View>

        {revealed ? (
          <View style={styles.reveal}>
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <AppText variant="caption" muted>MEANING</AppText>
            <AppText variant="bodyLarge">{word.meaning}</AppText>
            <AppText variant="caption" muted>EASY EXAMPLE</AppText>
            <AppText variant="h3">“{word.example}”</AppText>
            <View style={[styles.hint, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="bulb-outline" size={18} color={colors.gold} />
              <View style={styles.hintCopy}>
                <AppText variant="bodySmall" muted>{word.learningHint}</AppText>
              </View>
            </View>
          </View>
        ) : (
          <AppText muted>Try to recall what this word means before revealing the explanation.</AppText>
        )}
      </GlassCard>

      <View style={styles.actions}>
        {!revealed ? (
          <PrimaryButton label="Reveal meaning and example" onPress={() => setRevealed(true)} />
        ) : (
          <>
            <AppText variant="bodyLarge" style={styles.choicePrompt}>How familiar does this word feel?</AppText>
            <PrimaryButton label="I know it" onPress={() => chooseRecall('know-it')} />
            <PrimaryButton label="Still learning" variant="secondary" onPress={() => chooseRecall('still-learning')} />
          </>
        )}
        <AppText variant="caption" muted style={styles.disclaimer}>
          Your recall choice only guides this temporary preview. Nothing is saved or scheduled.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  finishNote: { gap: spacing.xs },
  completionIcon: { width: 56, height: 56, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  resultCard: { gap: spacing.md },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  resultIcon: { width: 42, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  resultCopy: { flex: 1, gap: 2 },
  wordCard: { gap: spacing.md, padding: spacing.xl },
  wordTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  wordIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  wordMeta: { gap: 2 },
  wordTitle: { textAlign: 'center' },
  audioNote: { borderRadius: radius.md, padding: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  reveal: { gap: spacing.md },
  separator: { height: StyleSheet.hairlineWidth },
  hint: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  hintCopy: { flex: 1 },
  actions: { gap: spacing.sm },
  choicePrompt: { textAlign: 'center' },
  disclaimer: { textAlign: 'center' },
});