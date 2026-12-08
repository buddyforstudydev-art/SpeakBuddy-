import { useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getSampleVocabularyReviewSet } from '@/application/vocabularyPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type RecallChoice = 'again' | 'getting-there' | 'confident';

const recallOptions: ReadonlyArray<{
  id: RecallChoice;
  label: string;
  title: string;
  description: string;
}> = [
  {
    id: 'again',
    label: 'Review again',
    title: 'Let’s revisit this word',
    description: 'You asked to see this word again. In a production review system, an approved policy would decide what happens next. This preview does not schedule it.',
  },
  {
    id: 'getting-there',
    label: 'Getting there',
    title: 'You are building familiarity',
    description: 'You recognised some of the meaning. This is a temporary self-report, not a measured learning result.',
  },
  {
    id: 'confident',
    label: 'I know it',
    title: 'You feel comfortable with this word',
    description: 'Your confidence choice is recorded only in this preview session. The word is not marked mastered or retained.',
  },
];

const reviewStatusGuide = [
  { label: 'New', description: 'Not yet introduced in the learner’s approved vocabulary path.' },
  { label: 'Learning', description: 'Introduced; recall evidence is still developing.' },
  { label: 'Due', description: 'Ready for review according to the approved schedule.' },
  { label: 'Provisional', description: 'Evidence exists but does not yet meet the approved retention rule.' },
  { label: 'Retained', description: 'Recall meets the approved retention criteria across the required checks.' },
  { label: 'Needs relearning', description: 'Recall evidence suggests the word should be taught and practised again.' },
] as const;

const emptyChoiceCounts: Record<RecallChoice, number> = {
  again: 0,
  'getting-there': 0,
  confident: 0,
};

export default function VocabularyReviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const { wordId } = useLocalSearchParams<{ wordId?: string }>();
  const reviewWords = useMemo(() => {
    const sampleBank = getSampleVocabularyReviewSet(8);
    return wordId ? sampleBank.filter((entry) => entry.id === wordId) : sampleBank.slice(0, 5);
  }, [wordId]);
  const singleWordSession = Boolean(wordId);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [feedbackChoice, setFeedbackChoice] = useState<RecallChoice | null>(null);
  const [finished, setFinished] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [recallChoices, setRecallChoices] = useState<Record<RecallChoice, number>>(emptyChoiceCounts);
  const word = reviewWords[index];
  const feedback = feedbackChoice
    ? recallOptions.find((option) => option.id === feedbackChoice)
    : null;
  const completedChoices = Object.values(recallChoices).reduce((total, value) => total + value, 0);
  const progressValue = (completedChoices / Math.max(reviewWords.length, 1)) * 100;

  function chooseRecall(choice: RecallChoice) {
    if (feedbackChoice) return;
    setRecallChoices((current) => ({ ...current, [choice]: current[choice] + 1 }));
    setFeedbackChoice(choice);
  }

  function continueReview() {
    if (index >= reviewWords.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
    setRevealed(false);
    setFeedbackChoice(null);
  }

  function restartPreview() {
    setIndex(0);
    setRevealed(false);
    setFeedbackChoice(null);
    setFinished(false);
    setShowQueue(false);
    setShowExitConfirm(false);
    setRecallChoices({ ...emptyChoiceCounts });
  }

  if (!reviewWords.length) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This sample word is not available"
          description="It may not be part of the current demonstration catalogue."
          actionLabel="Back to Words"
          onAction={() => router.replace('/(tabs)/words')}
        />
      </Screen>
    );
  }

  if (finished) {
    return (
      <Screen testID="vocabulary-review-summary">
        <ScreenHeader
          eyebrow="SAMPLE REVIEW FINISHED"
          title={`You explored ${reviewWords.length} ${reviewWords.length === 1 ? 'word' : 'words'}.`}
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
              <Ionicons name="refresh-outline" size={22} color={colors.warning} />
            </View>
            <View style={styles.resultCopy}>
              <AppText variant="h3">Review again</AppText>
              <AppText variant="caption" muted>{recallChoices.again} {recallChoices.again === 1 ? 'response' : 'responses'}</AppText>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.resultRow}>
            <View style={[styles.resultIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="trending-up-outline" size={22} color={colors.info} />
            </View>
            <View style={styles.resultCopy}>
              <AppText variant="h3">Getting there</AppText>
              <AppText variant="caption" muted>{recallChoices['getting-there']} {recallChoices['getting-there'] === 1 ? 'response' : 'responses'}</AppText>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.resultRow}>
            <View style={[styles.resultIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="checkmark-circle-outline" size={22} color={colors.success} />
            </View>
            <View style={styles.resultCopy}>
              <AppText variant="h3">I know it</AppText>
              <AppText variant="caption" muted>{recallChoices.confident} {recallChoices.confident === 1 ? 'response' : 'responses'}</AppText>
            </View>
          </View>
        </GlassCard>
        <GlassCard variant="soft" style={styles.finishNote}>
          <AppText variant="h3">No learning record was saved</AppText>
          <AppText variant="bodySmall" muted>
            These were demonstration words. Your choices were temporary and do not update mastery, vocabulary coverage, review dates, reminders or a spaced-repetition schedule.
          </AppText>
        </GlassCard>
        <PrimaryButton label="Try this sample again" onPress={restartPreview} />
        <PrimaryButton label="Return to Words" variant="secondary" onPress={() => router.replace('/(tabs)/words')} />
      </Screen>
    );
  }

  return (
    <Screen testID="vocabulary-review">
      <View style={styles.topActions}>
        <PrimaryButton
          size="compact"
          label="Exit review"
          variant="ghost"
          onPress={() => setShowExitConfirm(true)}
          accessibilityLabel="Exit sample vocabulary review"
          style={styles.topAction}
        />
        <PrimaryButton
          size="compact"
          label="View sample queue"
          variant="secondary"
          onPress={() => setShowQueue(true)}
          accessibilityLabel="View sample review queue"
          style={styles.topAction}
        />
      </View>
      <ScreenHeader
        eyebrow="VOCABULARY · SAMPLE REVIEW"
        title={singleWordSession ? 'Practise one word at a time.' : 'Build your everyday word bank.'}
        description="Recall the word first, reveal its meaning, then choose how familiar it feels."
      />
      <GlassCard variant="soft" style={styles.finishNote}>
        <AppText variant="caption" muted>PREVIEW ONLY</AppText>
        <AppText variant="bodySmall" muted>
          {singleWordSession
            ? 'One demonstration word. Your response is temporary and is not added to a real review schedule.'
            : 'Five demonstration words, not the Core-3000 catalogue. Your choices are temporary and are not scheduled for later.'}
        </AppText>
      </GlassCard>

      <ProgressBar
        value={progressValue}
        label={`${completedChoices} of ${reviewWords.length} sample responses recorded`}
        showValue={false}
      />

      <GlassCard style={styles.wordCard}>
        <View style={styles.wordTop}>
          <View style={[styles.wordIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="book-outline" size={22} color={colors.violet} />
          </View>
          <View style={styles.wordMeta}>
            <AppText variant="caption" muted>{'WORD ' + (index + 1) + ' OF ' + reviewWords.length}</AppText>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>{revealed ? 'MEANING REVEALED' : 'RECALL FIRST'}</AppText>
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

      {feedback ? (
        <GlassCard variant="soft" style={styles.feedbackCard}>
          <View style={styles.feedbackHeading}>
            <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.violet} />
            <AppText variant="h3">{feedback.title}</AppText>
          </View>
          <AppText variant="bodySmall" muted>{feedback.description}</AppText>
          <AppText variant="caption" muted>Your choice is held only in this preview session.</AppText>
          <PrimaryButton
            label={index === reviewWords.length - 1 ? 'View review summary' : 'Next sample word'}
            onPress={continueReview}
          />
        </GlassCard>
      ) : (
        <View style={styles.actions}>
          {!revealed ? (
            <PrimaryButton label="Reveal meaning and example" onPress={() => setRevealed(true)} />
          ) : (
            <>
              <AppText variant="bodyLarge" style={styles.choicePrompt}>How familiar does this word feel?</AppText>
              <PrimaryButton label="Review again" variant="secondary" onPress={() => chooseRecall('again')} />
              <PrimaryButton label="Getting there" variant="secondary" onPress={() => chooseRecall('getting-there')} />
              <PrimaryButton label="I know it" onPress={() => chooseRecall('confident')} />
            </>
          )}
          <AppText variant="caption" muted style={styles.disclaimer}>
            Your recall choice only guides this temporary preview. Nothing is saved or scheduled.
          </AppText>
        </View>
      )}

      <AppBottomSheet
        visible={showQueue}
        title="Sample review queue"
        description="An ordered list for this preview only. These are not due or scheduled vocabulary items."
        onClose={() => setShowQueue(false)}
      >
        <GlassCard variant="soft" style={styles.queueCard}>
          {reviewWords.map((entry, queueIndex) => {
            const status = queueIndex < index
              ? 'Reviewed in this preview'
              : queueIndex === index
                ? feedbackChoice
                  ? 'Response recorded'
                  : 'Current word'
                : 'Upcoming in this preview';
            return (
              <View key={entry.id} style={styles.queueRow}>
                <View style={[styles.queueNumber, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption">{queueIndex + 1}</AppText>
                </View>
                <View style={styles.queueCopy}>
                  <AppText variant="bodyLarge">{entry.word}</AppText>
                  <AppText variant="caption" muted>{status}</AppText>
                </View>
                {queueIndex < index || (queueIndex === index && feedbackChoice) ? (
                  <Ionicons name="checkmark-circle" size={19} color={colors.success} />
                ) : queueIndex === index ? (
                  <Ionicons name="ellipse" size={10} color={colors.gold} />
                ) : (
                  <Ionicons name="time-outline" size={18} color={colors.tertiary} />
                )}
              </View>
            );
          })}
        </GlassCard>
        <GlassCard style={styles.statusGuideCard}>
          <AppText variant="h3">Production review states</AppText>
          <AppText variant="caption" muted>
            These are planned status meanings, not live states. No status, due date or retention result is assigned to this sample queue.
          </AppText>
          {reviewStatusGuide.map((item) => (
            <View key={item.label} style={styles.statusGuideRow}>
              <AppText variant="bodySmall" style={styles.statusGuideLabel}>{item.label}</AppText>
              <AppText variant="caption" muted style={styles.statusGuideDescription}>{item.description}</AppText>
            </View>
          ))}
        </GlassCard>
        <PrimaryButton label="Return to review" onPress={() => setShowQueue(false)} />
      </AppBottomSheet>

      <AppBottomSheet
        visible={showExitConfirm}
        title="Leave this sample review?"
        description="Your choices exist only in the current preview. Leaving will discard them."
        onClose={() => setShowExitConfirm(false)}
      >
        <GlassCard variant="soft" style={styles.exitCard}>
          <AppText variant="bodySmall" muted>
            {completedChoices} of {reviewWords.length} sample responses have been selected in this session.
          </AppText>
        </GlassCard>
        <PrimaryButton label="Keep reviewing" onPress={() => setShowExitConfirm(false)} />
        <PrimaryButton
          label="Exit and discard preview"
          variant="danger"
          onPress={() => router.replace('/(tabs)/words')}
        />
      </AppBottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  topAction: { flex: 1 },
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
  hintCopy: { flex: 1 },
  separator: { height: StyleSheet.hairlineWidth },
  hint: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  feedbackCard: { gap: spacing.md },
  feedbackHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  queueCard: { gap: spacing.md },
  statusGuideCard: { gap: spacing.md },
  statusGuideRow: { gap: 3, paddingVertical: spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(128,128,128,0.25)' },
  statusGuideLabel: { fontWeight: '700' },
  statusGuideDescription: { lineHeight: 18 },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  queueNumber: { width: 34, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  queueCopy: { flex: 1, gap: 2 },
  exitCard: { gap: spacing.sm },
  actions: { gap: spacing.sm },
  choicePrompt: { textAlign: 'center' },
  disclaimer: { textAlign: 'center' },
});
