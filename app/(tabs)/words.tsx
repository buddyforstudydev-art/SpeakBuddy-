import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { searchVocabularyPreview } from '@/application/vocabularyPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function WordsScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [query, setQuery] = useState('');
  const words = useMemo(() => searchVocabularyPreview(query), [query]);

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR WORD SPACE"
        title="Words for everyday conversations."
        description="Explore a small set of useful English words and examples."
      />

      <GlassCard variant="soft" style={styles.noticeCard}>
        <View style={styles.noticeHeading}>
          <Ionicons name="book-outline" size={17} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE WORD BANK</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          A small demonstration set, not the Core-3000 catalogue. Coverage and spaced-review scheduling are not connected.
        </AppText>
      </GlassCard>

      <View style={[styles.searchWrap, { backgroundColor: colors.raised, borderColor: colors.border }]}>
        <Ionicons name="search-outline" size={20} color={colors.secondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search sample words or meanings"
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Search sample vocabulary"
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear vocabulary search"
            hitSlop={8}
            style={styles.clearSearchButton}
            onPress={() => setQuery('')}
          >
            <Ionicons name="close-circle" size={19} color={colors.secondary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.listHeader}>
        <SectionHeader
          title="Explore words"
          description={`${words.length} sample ${words.length === 1 ? 'word' : 'words'}`}
        />
      </View>

      {words.length ? words.map((entry) => (
        <Pressable
          key={entry.id}
          accessibilityRole="button"
          accessibilityLabel={`Open word ${entry.word}`}
          onPress={() => router.push(`/word/${entry.id}`)}
          style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
        >
          <GlassCard>
            <View style={styles.wordTop}>
              <View style={styles.wordCopy}>
                <AppText variant="h3">{entry.word}</AppText>
                <AppText variant="caption" muted>{entry.partOfSpeech}</AppText>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
            </View>
            <AppText muted>{entry.meaning}</AppText>
            <AppText variant="bodySmall">“{entry.example}”</AppText>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE WORD</AppText>
          </GlassCard>
        </Pressable>
      )) : (
        <StatePanel
          state="empty"
          title="No sample words found"
          description="Try another word or search for a different meaning."
          actionLabel="Clear search"
          onAction={() => setQuery('')}
        />
      )}

      <GlassCard style={styles.reviewCard}>
        <View style={styles.reviewIcon}>
          <Ionicons name="time-outline" size={22} color={colors.gold} />
        </View>
        <AppText variant="h3">Sample word review</AppText>
        <AppText muted>Explore five sample words. The Core-3000 catalogue and spaced-review schedule are not connected, so no due dates or mastery are calculated.</AppText>
        <PrimaryButton label="Try sample word review" variant="secondary" onPress={() => router.push('/words/review')} />
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, minHeight: 48, fontSize: 16 },
  clearSearchButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  noticeCard: { gap: spacing.sm },
  noticeHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  listHeader: { gap: spacing.xs },
  wordTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wordCopy: { flex: 1, gap: 2 },
  reviewCard: { gap: spacing.sm },
  reviewIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
