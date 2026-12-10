import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { checkGuidedPracticeDraft, getLanguageMission } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function MissionGuidedPracticeScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mission = getLanguageMission(missionId);
  const [draft, setDraft] = useState('');
  const [checked, setChecked] = useState(false);
  const result = checked ? checkGuidedPracticeDraft(missionId, draft) : null;

  if (!mission) {
    return <Screen><StatePanel state="empty" title="Guided practice is unavailable" description="No guided practice content is installed for this mission." actionLabel="Browse worlds" onAction={() => router.replace('/language')} /></Screen>;
  }

  return (
    <Screen testID="mission-guided-practice">
      <PrimaryButton size="compact" label="Back to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      <ScreenHeader eyebrow="GUIDED PRACTICE · PREVIEW" title="Build a sentence of your own." description="Use a mission word in a sentence that communicates something meaningful to you." />
      <GlassCard variant="soft" style={styles.contextCard}>
        <AppText variant="caption" muted>THE SITUATION</AppText>
        <AppText variant="bodyLarge">{mission.context}</AppText>
        <AppText variant="caption" muted>Try to use at least one target word: {mission.vocabulary.map((word) => word.word).join(' · ')}.</AppText>
      </GlassCard>
      <View style={styles.section}>
        <AppText variant="h3">Start with a sentence frame</AppText>
        <View style={styles.starters}>
          {mission.sentenceStarters.map((starter) => (
            <Pressable
              key={starter}
              accessibilityRole="button"
              accessibilityLabel={'Use sentence starter ' + starter}
              onPress={() => { setDraft(starter); setChecked(false); }}
              style={({ pressed }) => [
                styles.starterChip,
                { backgroundColor: colors.glassStrong, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <AppText variant="bodySmall">{starter}</AppText>
            </Pressable>
          ))}
        </View>
      </View>
      <GlassCard style={styles.editorCard}>
        <AppText variant="caption" muted>YOUR SENTENCE</AppText>
        <TextInput
          value={draft}
          onChangeText={(value) => { setDraft(value); setChecked(false); }}
          placeholder="Write a sentence using one of the mission words…"
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Write your guided practice sentence"
          multiline
          maxLength={240}
          textAlignVertical="top"
          style={[styles.editor, { color: colors.text, borderColor: colors.border, backgroundColor: colors.raised }]}
        />
        <AppText variant="caption" muted>{draft.length}/240 characters · This draft stays in this screen only.</AppText>
      </GlassCard>
      {checked && result ? (
        <GlassCard variant="soft" style={styles.feedbackCard}>
          <View style={styles.feedbackHeading}>
            <Ionicons name={result.containsTargetLanguage ? 'checkmark-circle-outline' : 'bulb-outline'} size={21} color={result.containsTargetLanguage ? colors.success : colors.warning} />
            <AppText variant="bodyLarge" style={{ fontWeight: '700' }}>
              {result.containsTargetLanguage ? 'You used mission vocabulary.' : 'Add one of the mission words.'}
            </AppText>
          </View>
          {result.containsTargetLanguage ? (
            <AppText variant="bodySmall" muted>Target words found: {result.matchedTargetWords.join(', ')}. Now compare your sentence with the grammar patterns and check whether it expresses what you intended.</AppText>
          ) : (
            <AppText variant="bodySmall" muted>Try including one of these words: {mission.vocabulary.map((word) => word.word).join(', ')}. You can use a sentence starter above.</AppText>
          )}
          <AppText variant="caption" muted>This check only looks for target vocabulary. It does not judge grammar quality, speaking ability or mastery.</AppText>
        </GlassCard>
      ) : null}
      <PrimaryButton label="Check for mission words" disabled={!draft.trim()} onPress={() => setChecked(true)} />
      <PrimaryButton label="Use this in speaking" onPress={() => router.push('/language/mission/' + mission.id + '/speak')} />
      <PrimaryButton variant="secondary" label="Review the grammar patterns" onPress={() => router.push('/language/mission/' + mission.id + '/grammar')} />
      <AppText variant="caption" muted style={styles.disclaimer}>Preview only. Your draft is not saved to learner history or sent to a server.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  contextCard: { gap: spacing.sm },
  section: { gap: spacing.sm },
  starters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  starterChip: { minHeight: 42, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, justifyContent: 'center' },
  editorCard: { gap: spacing.sm },
  editor: { minHeight: 150, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, fontSize: 16 },
  feedbackCard: { gap: spacing.sm },
  feedbackHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  disclaimer: { textAlign: 'center' },
});
