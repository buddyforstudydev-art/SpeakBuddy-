import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { checkVocabularyRecallAnswer, getLanguageMission } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function MissionRetrievalScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mission = getLanguageMission(missionId);
  const missionVocabulary = mission?.vocabulary ?? [];
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const word = missionVocabulary[index] ?? null;
  const evaluation = checked && word
    ? checkVocabularyRecallAnswer(missionId, word.id, answer)
    : null;

  if (!mission) {
    return <Screen><StatePanel state="empty" title="Recall practice is unavailable" description="No mission vocabulary is installed for this route." actionLabel="Browse worlds" onAction={() => router.replace('/language')} /></Screen>;
  }

  function nextPrompt() {
    if (index >= missionVocabulary.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
    setAnswer('');
    setChecked(false);
    setRevealed(false);
  }

  if (finished) {
    return (
      <Screen testID="mission-retrieval-complete">
        <ScreenHeader eyebrow="RETRIEVAL PREVIEW COMPLETE" title="You revisited the mission words." description="You practised bringing the target vocabulary back without looking at the word first." />
        <GlassCard variant="raised" style={styles.completeCard}>
          <Ionicons name="layers-outline" size={28} color={colors.violet} />
          <View style={styles.completeCopy}>
            <AppText variant="h3">{mission.vocabulary.length} recall prompts explored</AppText>
            <AppText variant="bodySmall" muted>No retained-word status, review interval or mastery result was calculated.</AppText>
          </View>
        </GlassCard>
        <PrimaryButton label="Use these words in speaking" onPress={() => router.push('/language/mission/' + mission.id + '/speak')} />
        <PrimaryButton variant="secondary" label="Try retrieval again" onPress={() => { setIndex(0); setAnswer(''); setChecked(false); setRevealed(false); setFinished(false); }} />
        <PrimaryButton variant="ghost" label="Return to mission" onPress={() => router.replace('/language/mission/' + mission.id)} />
      </Screen>
    );
  }

  if (!word) {
    return <Screen><StatePanel state="empty" title="No recall prompts are available" description="This mission has no vocabulary entries to review." actionLabel="Return to mission" onAction={() => router.replace('/language/mission/' + mission.id)} /></Screen>;
  }

  return (
    <Screen testID="mission-retrieval">
      <PrimaryButton size="compact" label="Back to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      <ScreenHeader eyebrow="RETRIEVAL · PREVIEW" title="Bring the word back." description="Read the meaning and try to recall the word before revealing it." />
      <ProgressBar value={((index + 1) / mission.vocabulary.length) * 100} label={'Recall prompt ' + (index + 1) + ' of ' + mission.vocabulary.length} showValue={false} />
      <GlassCard variant="raised" style={styles.promptCard}>
        <AppText variant="caption" muted>{'PROMPT ' + (index + 1) + ' OF ' + mission.vocabulary.length}</AppText>
        <AppText variant="h2">{word.meaning}</AppText>
        <AppText variant="caption" muted>{word.partOfSpeech}</AppText>
      </GlassCard>
      <GlassCard style={styles.answerCard}>
        <AppText variant="caption" muted>YOUR RECALL</AppText>
        <TextInput
          value={answer}
          onChangeText={(value) => { setAnswer(value); setChecked(false); }}
          placeholder="Type the word you remember…"
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Type your recalled vocabulary word"
          autoCapitalize="none"
          returnKeyType="done"
          style={[styles.input, { color: colors.text, backgroundColor: colors.raised, borderColor: colors.border }]}
        />
        {checked && evaluation ? (
          <View accessible accessibilityLiveRegion="polite" style={[styles.feedback, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="bodyLarge" style={{ fontWeight: '700', color: evaluation.isMatch ? colors.success : colors.text }}>
              {evaluation.isMatch ? 'You recalled the target word.' : 'That is not an exact match yet.'}
            </AppText>
            <AppText variant="bodySmall" muted>{evaluation.isMatch ? 'Good retrieval for this sample prompt.' : 'Try again or reveal the answer, then continue to the next prompt.'}</AppText>
          </View>
        ) : null}
        {revealed ? (
          <View style={[styles.revealed, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" muted>THE WORD</AppText>
            <AppText variant="h2">{word.word}</AppText>
            <AppText variant="bodySmall" muted>{word.example}</AppText>
          </View>
        ) : null}
      </GlassCard>
      {!checked ? (
        <PrimaryButton label="Check recalled word" disabled={!answer.trim()} onPress={() => setChecked(true)} />
      ) : evaluation?.isMatch ? (
        <PrimaryButton label={index === mission.vocabulary.length - 1 ? 'Finish recall preview' : 'Next word'} onPress={nextPrompt} />
      ) : (
        <PrimaryButton label="Try again" onPress={() => { setAnswer(''); setChecked(false); }} />
      )}
      {!revealed ? <PrimaryButton variant="secondary" label="Reveal the word" onPress={() => setRevealed(true)} /> : null}
      {revealed && checked && !evaluation?.isMatch ? <PrimaryButton variant="secondary" label="Continue to next word" onPress={nextPrompt} /> : null}
      <AppText variant="caption" muted style={styles.disclaimer}>This is an in-session recall preview only. It does not persist review history, due dates, retained status or Core-3000 coverage.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  promptCard: { gap: spacing.sm },
  answerCard: { gap: spacing.md },
  input: { minHeight: 50, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 16 },
  feedback: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  revealed: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  completeCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  completeCopy: { flex: 1, gap: spacing.xs },
  disclaimer: { textAlign: 'center' },
});
