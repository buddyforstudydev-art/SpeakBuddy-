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

export default function VocabularyReviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const word = reviewWords[index];

  function nextWord() {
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
          title={`You explored ${reviewWords.length} words.`}
          description="That completes this short vocabulary preview."
          trailing={
            <View style={[styles.completionIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="checkmark" size={26} color={colors.gold} />
            </View>
          }
        />
        <GlassCard variant="soft" style={styles.finishNote}>
          <AppText variant="h3">No learning record was saved</AppText>
          <AppText variant="bodySmall" muted>
            These are demonstration words. Your choices do not update mastery, coverage, review dates or a spaced-repetition schedule.
          </AppText>
        </GlassCard>
        <PrimaryButton label="Try the sample again" onPress={restartPreview} />
        <PrimaryButton label="Return to Words" variant="secondary" onPress={() => router.replace('/(tabs)/words')} />
      </Screen>
    );
  }

  return (
    <Screen>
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
        description="Look at each word, reveal its meaning and read the example in context."
      />
      <GlassCard variant="soft" style={styles.finishNote}>
        <AppText variant="caption" muted>PREVIEW ONLY</AppText>
        <AppText variant="bodySmall" muted>
          Five demonstration words, not the Core-3000 catalogue. Nothing is saved or scheduled for later.
        </AppText>
      </GlassCard>

      <ProgressBar
        value={((index + 1) / reviewWords.length) * 100}
        label={`Sample word ${index + 1} of ${reviewWords.length}`}
        showValue={false}
      />

      <GlassCard style={styles.wordCard}>
        <View style={styles.wordTop}>
          <View style={[styles.wordIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="book-outline" size={22} color={colors.violet} />
          </View>
          <AppText variant="caption" muted>WORD {index + 1}</AppText>
        </View>
        <AppText variant="display">{word.word}</AppText>
        <AppText variant="bodySmall" muted>{word.partOfSpeech}</AppText>

        {revealed ? (
          <View style={styles.reveal}>
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <AppText variant="caption" muted>MEANING</AppText>
            <AppText variant="bodyLarge">{word.meaning}</AppText>
            <AppText variant="caption" muted>EXAMPLE</AppText>
            <AppText>{word.example}</AppText>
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
          <PrimaryButton
            label={index === reviewWords.length - 1 ? 'Finish sample review' : 'Next sample word'}
            onPress={nextWord}
          />
        )}
        <AppText variant="caption" muted style={styles.disclaimer}>
          The preview keeps your place only while this screen remains open.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  finishNote: { gap: spacing.xs },
  completionIcon: { width: 56, height: 56, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  wordCard: { gap: spacing.md },
  wordTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  reveal: { gap: spacing.md },
  separator: { height: StyleSheet.hairlineWidth },
  hint: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  hintCopy: { flex: 1 },
  actions: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
