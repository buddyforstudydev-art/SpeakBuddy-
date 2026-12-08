import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getVocabularyWordPreview } from '@/application/vocabularyPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function WordDetailScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const [showAudioInfo, setShowAudioInfo] = useState(false);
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
    <Screen testID="vocabulary-word-detail">
      <PrimaryButton label="Back to Words" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to vocabulary" />

      <ScreenHeader
        eyebrow={'WORD DETAIL · SAMPLE · ' + entry.partOfSpeech.toUpperCase()}
        title={entry.word}
        description="Meaning, usage, example and a short learning hint."
      />

      <GlassCard variant="raised" style={styles.wordHero}>
        <View style={styles.wordHeroTop}>
          <View style={[styles.wordIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="book-outline" size={23} color={colors.violet} />
          </View>
          <View style={styles.sampleBadge}>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE WORD</AppText>
          </View>
        </View>
        <AppText variant="display" style={styles.wordTitle}>{entry.word}</AppText>
        <AppText variant="bodySmall" muted>{entry.partOfSpeech}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Why is pronunciation audio unavailable?"
          onPress={() => setShowAudioInfo(true)}
          style={[styles.audioButton, { borderColor: colors.border, backgroundColor: colors.glassStrong }]}
        >
          <Ionicons name="volume-mute-outline" size={19} color={colors.tertiary} />
          <AppText variant="bodySmall" muted>Pronunciation audio unavailable</AppText>
          <Ionicons name="information-circle-outline" size={17} color={colors.tertiary} />
        </Pressable>
      </GlassCard>

      <View style={styles.section}>
        <AppText variant="caption" muted>MEANING</AppText>
        <GlassCard style={styles.contentCard}>
          <AppText variant="bodyLarge">{entry.meaning}</AppText>
        </GlassCard>
      </View>

      <View style={styles.section}>
        <AppText variant="caption" muted>EXAMPLE IN CONTEXT</AppText>
        <GlassCard style={styles.exampleCard}>
          <View style={[styles.exampleAccent, { backgroundColor: colors.gold }]} />
          <AppText variant="h3">“{entry.example}”</AppText>
        </GlassCard>
      </View>

      <GlassCard variant="soft" style={styles.hintCard}>
        <View style={styles.hintHeading}>
          <Ionicons name="bulb-outline" size={20} color={colors.gold} />
          <AppText variant="h3">Learning hint</AppText>
        </View>
        <AppText variant="bodySmall" muted>{entry.learningHint}</AppText>
      </GlassCard>

      <GlassCard style={styles.relatedCard}>
        <AppText variant="h3">Keep practising this word</AppText>
        <AppText variant="bodySmall" muted>
          You can revisit it in the sample recall session. Its review choice is temporary and does not change a real learning schedule.
        </AppText>
        <PrimaryButton label="Review sample words" onPress={() => router.push('/words/review')} />
        <PrimaryButton label="Explore more words" variant="secondary" onPress={() => router.replace('/(tabs)/words')} />
      </GlassCard>

      <AppBottomSheet
        visible={showAudioInfo}
        title="Pronunciation audio is not available"
        description="This sample word has no verified voice asset in the current app build."
        onClose={() => setShowAudioInfo(false)}
      >
        <GlassCard variant="soft" style={styles.audioInfoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.info} />
            <View style={styles.infoCopy}>
              <AppText variant="bodyLarge">No fabricated playback</AppText>
              <AppText variant="bodySmall" muted>SpeakBuddy will show a working play button only when a reviewed voice asset or supported speech engine is connected.</AppText>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="language-outline" size={20} color={colors.info} />
            <View style={styles.infoCopy}>
              <AppText variant="bodyLarge">Pronunciation feedback needs evidence</AppText>
              <AppText variant="bodySmall" muted>Word timing, confidence and accepted language variants must be available before the app offers a pronunciation result.</AppText>
            </View>
          </View>
        </GlassCard>
        <PrimaryButton label="Understood" onPress={() => setShowAudioInfo(false)} />
      </AppBottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wordHero: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  wordHeroTop: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  sampleBadge: { backgroundColor: 'rgba(139,123,255,0.12)', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  wordTitle: { textAlign: 'center' },
  audioButton: { minHeight: 46, width: '100%', borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  contentCard: { gap: spacing.md },
  exampleCard: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.md },
  exampleAccent: { width: 3, borderRadius: radius.pill },
  hintCard: { gap: spacing.sm },
  hintHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  relatedCard: { gap: spacing.md },
  audioInfoCard: { gap: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  infoCopy: { flex: 1, gap: spacing.xs },
});