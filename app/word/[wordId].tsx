import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getVocabularyWordPreview } from '@/application/vocabularyPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function WordDetailScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const entry = getVocabularyWordPreview(wordId);

  if (!entry) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This word is not in the sample bank"
          description="The word may not be part of the current demonstration catalogue."
          actionLabel="Back to Words"
          onAction={() => router.replace('/(tabs)/words')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back to Words" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to vocabulary" />
        <AppText variant="caption" muted>WORD DETAIL · SAMPLE</AppText>
        <AppText variant="display">{entry.word}</AppText>
        <AppText variant="bodySmall" muted>{entry.partOfSpeech}</AppText>
      </View>

      <GlassCard>
        <AppText variant="caption" muted>MEANING</AppText>
        <AppText variant="bodyLarge">{entry.meaning}</AppText>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <AppText variant="caption" muted>EXAMPLE</AppText>
        <AppText variant="h3">“{entry.example}”</AppText>
        <View style={[styles.hint, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="bulb-outline" size={19} color={colors.gold} />
          <View style={styles.hintCopy}>
            <AppText variant="bodySmall" muted>{entry.learningHint}</AppText>
          </View>
        </View>
      </GlassCard>

      <StatePanel
        state="notice"
        title="Audio and review are unavailable"
        description="This sample word has no installed pronunciation audio or spaced-review schedule. No completion state is saved."
      />
      <PrimaryButton label="Explore more words" onPress={() => router.replace('/(tabs)/words')} />
      <PrimaryButton label="View review availability" variant="secondary" onPress={() => router.push('/words/review')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  divider: { height: StyleSheet.hairlineWidth, width: '100%' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: 12 },
  hintCopy: { flex: 1 },
});
