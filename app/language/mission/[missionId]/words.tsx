import { useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageMission, getLanguageMissionWords } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function MissionWordsScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const [query, setQuery] = useState('');
  const mission = getLanguageMission(missionId);
  const words = useMemo(() => getLanguageMissionWords(missionId, query), [missionId, query]);

  if (!mission) {
    return <Screen><StatePanel state="empty" title="Mission vocabulary is unavailable" description="No mission content is installed for this route." actionLabel="Browse worlds" onAction={() => router.replace('/language')} /></Screen>;
  }

  return (
    <Screen testID="mission-words">
      <PrimaryButton size="compact" label="Back to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      <ScreenHeader eyebrow="WORDS · LEARN IN CONTEXT" title="Words you can use here." description="Each word is linked to the same situation, sentence patterns and speaking goal." />
      <GlassCard variant="soft" style={styles.contextCard}>
        <AppText variant="caption" muted>MISSION CONTEXT</AppText>
        <AppText variant="bodyLarge">{mission.context}</AppText>
        <AppText variant="caption" muted>{mission.vocabulary.length} sample target words · not Core-3000 coverage</AppText>
      </GlassCard>
      <View style={[styles.searchWrap, { backgroundColor: colors.raised, borderColor: colors.border }]}>
        <Ionicons name="search-outline" size={19} color={colors.secondary} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search words or meanings" placeholderTextColor={colors.tertiary} accessibilityLabel="Search mission vocabulary" style={[styles.search, { color: colors.text }]} returnKeyType="search" />
        {query ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')}><Ionicons name="close-circle" size={18} color={colors.secondary} /></Pressable> : null}
      </View>
      {words.length === 0 ? (
        <StatePanel state="empty" title="No words match this search" description="Try a word such as name, from, study or enjoy." actionLabel="Clear search" onAction={() => setQuery('')} />
      ) : words.map((word) => (
        <Pressable
          key={word.id}
          accessibilityRole="button"
          accessibilityLabel={'Open the word ' + word.word}
          onPress={() => router.push({ pathname: '/word/[wordId]', params: { wordId: word.id, missionId: mission.id } })}
          style={({ pressed }) => [styles.wordCard, { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 }]}
        >
          <View style={styles.wordHeading}>
            <View style={styles.wordCopy}>
              <AppText variant="h3">{word.word}</AppText>
              <AppText variant="caption" muted>{word.partOfSpeech}</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.tertiary} />
          </View>
          <AppText variant="bodySmall">{word.meaning}</AppText>
          <View style={[styles.example, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="bodySmall">“{word.example}”</AppText>
          </View>
        </Pressable>
      ))}
      <PrimaryButton variant="secondary" label="Notice the grammar behind these words" onPress={() => router.push('/language/mission/' + mission.id + '/grammar')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  contextCard: { gap: spacing.sm },
  searchWrap: { minHeight: 48, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  search: { flex: 1, minHeight: 46, fontSize: 15 },
  wordCard: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  wordHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wordCopy: { flex: 1, gap: 2 },
  example: { borderRadius: radius.md, padding: spacing.sm },
});
