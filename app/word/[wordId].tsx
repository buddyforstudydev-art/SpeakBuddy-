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
import { getLanguageWord } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function WordDetailScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const [showAudioInfo, setShowAudioInfo] = useState(false);
  const entry = getLanguageWord(wordId) ?? getVocabularyWordPreview(wordId);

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
        eyebrow={(('missionId' in entry && entry.missionId) ? 'MISSION WORD · WORLD 01 · SAMPLE · ' : 'WORD DETAIL · SAMPLE · ') + entry.partOfSpeech.toUpperCase()}
        title={entry.word}
        description="Explore the meaning, use it in context, then try recalling it without looking."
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

      <View style={styles.section}>
        <AppText variant="caption" muted>RELATED WORD FORMS</AppText>
        <GlassCard style={styles.contentCard}>
          {entry.relatedForms.map((form) => (
            <View key={form} style={styles.detailListRow}>
              <View style={[styles.listDot, { backgroundColor: colors.violet }]} />
              <AppText variant="bodySmall">{form}</AppText>
            </View>
          ))}
        </GlassCard>
      </View>

      <View style={styles.section}>
        <AppText variant="caption" muted>USEFUL PHRASES</AppText>
        <GlassCard style={styles.contentCard}>
          {entry.usefulPhrases.map((phrase) => (
            <View key={phrase} style={styles.detailListRow}>
              <View style={[styles.listDot, { backgroundColor: colors.gold }]} />
              <AppText variant="bodySmall">{phrase}</AppText>
            </View>
          ))}
        </GlassCard>
      </View>

      <GlassCard variant="soft" style={styles.languageCard}>
        <View style={styles.hintHeading}>
          <Ionicons name="language-outline" size={20} color={colors.info} />
          <AppText variant="h3">Hindi learning help</AppText>
        </View>
        {entry.hindiExplanation === null ? (
          <AppText variant="bodySmall" muted>
            A reviewed Hindi explanation is not available for this sample word. The English meaning above is available; no unreviewed translation is shown.
          </AppText>
        ) : null}
      </GlassCard>

      <GlassCard variant="soft" style={styles.hintCard}>
        <View style={styles.hintHeading}>
          <Ionicons name="bulb-outline" size={20} color={colors.gold} />
          <AppText variant="h3">Learning hint</AppText>
        </View>
        <AppText variant="bodySmall" muted>{entry.learningHint}</AppText>
      </GlassCard>

      <GlassCard style={styles.practiceCard}>
        <View style={styles.practiceHeading}>
          <Ionicons name="repeat-outline" size={20} color={colors.violet} />
          <AppText variant="h3">Practise recalling this word</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          Try a one-word recall preview. You will reveal the meaning and choose how familiar the word feels. Your choice stays in the temporary preview only.
        </AppText>
        <PrimaryButton
          label="Review this word"
          onPress={() => router.push({ pathname: '/words/review', params: { wordId: entry.id } })}
        />
        {'missionId' in entry && entry.missionId ? (
          <PrimaryButton
            variant="secondary"
            label="See the grammar pattern using this word"
            onPress={() => router.push('/language/mission/' + entry.missionId + '/grammar')}
          />
        ) : null}
        <PrimaryButton
          label="Review the five-word sample queue"
          variant="secondary"
          onPress={() => router.push('/words/review')}
        />
        <AppText variant="caption" muted>
          No word is added to a persistent learner queue. The Core-3000 catalogue and approved review policy are not connected.
        </AppText>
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
  detailListRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  listDot: { width: 6, height: 6, borderRadius: radius.pill },
  languageCard: { gap: spacing.sm },
  hintCard: { gap: spacing.sm },
  hintHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  practiceCard: { gap: spacing.md },
  practiceHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  audioInfoCard: { gap: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  infoCopy: { flex: 1, gap: spacing.xs },
});
