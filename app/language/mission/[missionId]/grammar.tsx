import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { OptionCard } from '@/components/OptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageMission, checkLanguageGrammarAnswer } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function MissionGrammarScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mission = getLanguageMission(missionId);
  const [patternIndex, setPatternIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [complete, setComplete] = useState(false);

  if (!mission) {
    return <Screen><StatePanel state="empty" title="Grammar content is unavailable" description="No contextual grammar patterns are installed for this mission." actionLabel="Browse worlds" onAction={() => router.replace('/language')} /></Screen>;
  }

  const grammarPatterns = mission.grammarPatterns;

  if (complete) {
    return (
      <Screen testID="mission-grammar-complete">
        <ScreenHeader eyebrow="GRAMMAR IN USE · PREVIEW COMPLETE" title="You used grammar for a purpose." description="You explored the patterns that help you introduce yourself and continue a friendly conversation." />
        <GlassCard variant="raised" style={styles.completeCard}>
          <Ionicons name="checkmark-circle-outline" size={31} color={colors.success} />
          <View style={styles.completeCopy}>
            <AppText variant="h3">Pattern practice explored</AppText>
            <AppText variant="bodySmall" muted>{grammarPatterns.length} contextual patterns reviewed.</AppText>
          </View>
        </GlassCard>
        <StatePanel state="notice" title="No learner result was saved" description="These are sample grammar interactions. They do not update grammar mastery, proficiency or your learning history." />
        <PrimaryButton label="Explore natural phrases" onPress={() => router.push('/language/mission/' + mission.id + '/phrases')} />
        <PrimaryButton label="Practise speaking with these patterns" variant="secondary" onPress={() => router.push('/language/mission/' + mission.id + '/speak')} />
        <PrimaryButton label="Return to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      </Screen>
    );
  }

  const pattern = grammarPatterns[patternIndex];
  const evaluation = checked && selected ? checkLanguageGrammarAnswer(pattern.id, selected) : null;
  const isCorrect = evaluation?.isCorrect ?? false;

  function nextPattern() {
    if (patternIndex === grammarPatterns.length - 1) {
      setComplete(true);
      return;
    }
    setPatternIndex((current) => current + 1);
    setSelected(null);
    setChecked(false);
  }

  return (
    <Screen testID="mission-grammar">
      <PrimaryButton size="compact" label="Back to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      <ScreenHeader eyebrow="GRAMMAR IN USE · IN THIS SITUATION" title={pattern.title} description={pattern.communicativePurpose} />
      <GlassCard variant="soft" style={styles.contextCard}>
        <AppText variant="caption" muted>WHY THIS PATTERN MATTERS</AppText>
        <AppText variant="bodyLarge">{mission.context}</AppText>
      </GlassCard>
      <ProgressBar value={((patternIndex + 1) / grammarPatterns.length) * 100} label={'Pattern ' + (patternIndex + 1) + ' of ' + grammarPatterns.length} showValue={false} />
      <GlassCard style={styles.patternCard}>
        <AppText variant="caption" muted>THE SENTENCE FRAME</AppText>
        <AppText variant="h2">{pattern.form}</AppText>
        <AppText muted>{pattern.explanation}</AppText>
        <View style={styles.examples}>
          {pattern.examples.map((example) => <View key={example} style={[styles.example, { backgroundColor: colors.glassStrong }]}><AppText variant="bodySmall">“{example}”</AppText></View>)}
        </View>
        <View style={[styles.errorNote, { backgroundColor: colors.glassStrong }]}>
          <AppText variant="caption" muted>COMMON EXAMPLE TO AVOID</AppText>
          <AppText variant="bodySmall">{pattern.commonError}</AppText>
        </View>
        <AppText variant="bodyLarge" style={styles.exercisePrompt}>{pattern.exercisePrompt}</AppText>
        <AppText variant="caption" muted>{pattern.exerciseInstruction}</AppText>
        <View accessibilityRole="radiogroup" accessibilityLabel="Grammar pattern answer choices" style={styles.options}>
          {pattern.options.map((option) => (
            <OptionCard key={option.id} label={option.label} selected={selected === option.id} disabled={checked} onPress={() => setSelected(option.id)} />
          ))}
        </View>
        {checked ? (
          <View accessible accessibilityLiveRegion="polite" style={[styles.feedback, { backgroundColor: colors.glassStrong, borderColor: isCorrect ? colors.success : colors.warning }]}>
            <AppText variant="bodyLarge" style={{ color: isCorrect ? colors.success : colors.text, fontWeight: '700' }}>
              {isCorrect ? 'That sentence works in this situation.' : 'Look at the subject and sentence frame, then try again.'}
            </AppText>
            <AppText variant="bodySmall" muted>{pattern.feedback}</AppText>
            {!isCorrect ? <AppText variant="caption" muted>The answer stays hidden until you work it out.</AppText> : null}
          </View>
        ) : null}
      </GlassCard>
      <View style={styles.footer}>
        {!checked ? (
          <PrimaryButton label="Check sentence" onPress={() => setChecked(true)} disabled={!selected} />
        ) : isCorrect ? (
          <PrimaryButton label={patternIndex === grammarPatterns.length - 1 ? 'Finish pattern practice' : 'Next pattern'} onPress={nextPattern} />
        ) : (
          <PrimaryButton label="Try this pattern again" onPress={() => { setSelected(null); setChecked(false); }} />
        )}
        <PrimaryButton variant="secondary" label="Use it with the mission words" onPress={() => router.push('/language/mission/' + mission.id + '/words')} />
        <AppText variant="caption" muted style={styles.disclaimer}>Temporary preview only. Nothing is recorded as grammar mastery or progress.</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  contextCard: { gap: spacing.sm },
  patternCard: { gap: spacing.md },
  examples: { gap: spacing.xs },
  example: { borderRadius: radius.md, padding: spacing.sm },
  errorNote: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  exercisePrompt: { fontWeight: '700', paddingTop: spacing.xs },
  options: { gap: spacing.sm },
  feedback: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
  completeCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  completeCopy: { flex: 1, gap: spacing.xs },
});
