import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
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
      <PrimaryButton label="Back to Words" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to vocabulary" />
      <ScreenHeader
        eyebrow={`WORD DETAIL · SAMPLE · ${entry.partOfSpeech.toUpperCase()}`}
        title={entry.word}
        description="Meaning, example and a short learning hint."
      />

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

      <GlassCard variant="soft" style={styles.availabilityNote}>
        <AppText variant="caption" muted>NOT CONNECTED</AppText>
        <AppText variant="bodySmall" muted>
          Pronunciation audio and spaced-review scheduling are not available for this sample word. No completion state is saved.
        </AppText>
      </GlassCard>
      <PrimaryButton label="Explore more words" onPress={() => router.replace('/(tabs)/words')} />
      <PrimaryButton label="View review availability" variant="secondary" onPress={() => router.push('/words/review')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  availabilityNote: { gap: spacing.xs },
  divider: { height: StyleSheet.hairlineWidth, width: '100%' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: 12 },
  hintCopy: { flex: 1 },
});
