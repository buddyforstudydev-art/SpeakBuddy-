import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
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
import { getLanguageMissionWords } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { shouldUseWordsMasterDetail } from '@/design-system/responsiveLayout';
import { radius, spacing } from '@/design-system/tokens';

const wordFilters = [
  { id: 'all', label: 'All words' },
  { id: 'noun', label: 'Nouns' },
  { id: 'verb', label: 'Verbs' },
  { id: 'adjective', label: 'Adjectives' },
] as const;

type WordFilter = (typeof wordFilters)[number]['id'];

const topicFilters = [
  { id: 'all', label: 'All topics' },
  { id: 'Everyday communication', label: 'Everyday communication' },
  { id: 'Learning and growth', label: 'Learning and growth' },
  { id: 'Confidence and comfort', label: 'Confidence and comfort' },
] as const;

type TopicFilter = (typeof topicFilters)[number]['id'];

function matchesPartOfSpeech(partOfSpeech: string, filter: WordFilter): boolean {
  if (filter === 'all') return true;
  return partOfSpeech
    .toLocaleLowerCase('en-US')
    .split('/')
    .map((part) => part.trim())
    .includes(filter);
}

export default function WordsScreen() {
  const { colors, mode } = useSpeakBuddyTheme();
  const heroTextColor = mode === 'light' ? '#FFFFFF' : '#0A0C12';
  const heroMutedColor = mode === 'light' ? '#F3F0FF' : '#19142F';
  const { width } = useWindowDimensions();
  const masterDetail = shouldUseWordsMasterDetail(width);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<WordFilter>('all');
  const [activeTopic, setActiveTopic] = useState<TopicFilter>('all');
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const missionWords = useMemo(() => getLanguageMissionWords('meet-someone-new'), []);
  const words = useMemo(
    () => searchVocabularyPreview(query)
      .filter((entry) => matchesPartOfSpeech(entry.partOfSpeech, activeFilter))
      .filter((entry) => activeTopic === 'all' || entry.topic === activeTopic),
    [activeFilter, activeTopic, query],
  );
  const selectedWord = useMemo(
    () => words.find((entry) => entry.id === selectedWordId) ?? words[0] ?? null,
    [selectedWordId, words],
  );

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR LANGUAGE SPACE"
        title="Words that power real conversations."
        description="Build vocabulary through situations, then use the same words with grammar patterns and speaking tasks."
      />

      <GlassCard
        variant="raised"
        style={{ ...styles.noticeCard, backgroundColor: colors.violet, borderColor: colors.violet }}
      >
        <View style={styles.noticeHeading}>
          <Ionicons name="git-merge-outline" size={18} color={heroTextColor} />
          <AppText variant="caption" style={{ color: heroTextColor, fontWeight: '700' }}>ONE CONNECTED LEARNING LOOP</AppText>
        </View>
        <AppText variant="h3" style={{ color: heroTextColor }}>
          Learn words. Notice patterns. Speak with purpose.
        </AppText>
        <AppText variant="bodySmall" style={{ color: heroMutedColor }}>
          Learn words in a mission, notice the grammar that connects them, collect natural phrases and use everything in a speaking task.
        </AppText>
        <PrimaryButton label="Explore Language Worlds" onPress={() => router.push('/language')} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Grammar in Use in context"
          accessibilityHint="Opens the grammar pattern connected to the current mission words."
          onPress={() => router.push('/language/mission/meet-someone-new/grammar')}
          style={({ pressed }) => [
            styles.loopSecondaryAction,
            { backgroundColor: colors.glassStrong, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
          ]}
        >
          <AppText variant="bodySmall" style={{ color: heroTextColor, fontWeight: '700' }}>
            Open Grammar in Use in context
          </AppText>
          <Ionicons name="arrow-forward" size={18} color={heroTextColor} />
        </Pressable>
      </GlassCard>

      <GlassCard variant="raised" style={styles.missionWordsCard}>
        <View style={styles.noticeHeading}>
          <Ionicons name="compass-outline" size={17} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>WORDS FROM THE CURRENT MISSION · PREVIEW</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          These four words support the Meet someone new mission. Open one to see its meaning and example, then connect it to the mission’s Grammar in Use patterns.
        </AppText>
        {missionWords.map((word) => (
          <Pressable
            key={word.id}
            accessibilityRole="button"
            accessibilityLabel={'Open mission word ' + word.word}
            accessibilityHint="Opens this word with its mission context and related grammar."
            onPress={() => router.push({ pathname: '/word/[wordId]', params: { wordId: word.id } })}
            style={({ pressed }) => [
              styles.missionWordRow,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <View style={styles.missionWordCopy}>
              <AppText variant="bodyLarge" style={{ fontWeight: '700' }}>{word.word}</AppText>
              <AppText variant="caption" muted>{word.meaning}</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.tertiary} />
          </Pressable>
        ))}
        <PrimaryButton label="Open all mission words" onPress={() => router.push('/language/mission/meet-someone-new/words')} />
      </GlassCard>

      <GlassCard variant="soft" style={styles.noticeCard}>
        <View style={styles.noticeHeading}>
          <Ionicons name="book-outline" size={17} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE WORD BANK</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          This is a small demonstration catalogue, not the Core-3000. Production coverage, proficiency tags and spaced-review dates are not available yet.
        </AppText>
      </GlassCard>

      <GlassCard style={styles.coverageCard}>
        <View style={styles.coverageTop}>
          <View style={styles.coverageCopy}>
            <AppText variant="caption" muted>CORE-3000 COVERAGE</AppText>
            <AppText variant="h2">Not measured yet</AppText>
          </View>
          <Ionicons name="analytics-outline" size={22} color={colors.violet} />
        </View>
        <AppText variant="bodySmall" muted>
          The approved 3,000-word catalogue and retained-word evidence are not connected. These sample words do not count towards your coverage.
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

      <View style={styles.filterSection}>
        <AppText variant="caption" muted>FILTER BY PART OF SPEECH</AppText>
        <View style={styles.filterRow} accessibilityRole="radiogroup" accessibilityLabel="Filter vocabulary by part of speech">
          {wordFilters.map((filter) => {
            const selected = activeFilter === filter.id;
            return (
              <Pressable
                key={filter.id}
                accessibilityRole="radio"
                accessibilityLabel={filter.label}
                accessibilityState={{ checked: selected }}
                aria-checked={selected}
                onPress={() => setActiveFilter(filter.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: selected ? colors.glassStrong : colors.glass,
                    borderColor: selected ? colors.violet : colors.border,
                  },
                ]}
              >
                <AppText variant="caption" style={{ color: colors.text, fontWeight: selected ? '700' : '500' }}>
                  {filter.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.filterSection}>
        <AppText variant="caption" muted>EXPLORE BY TOPIC</AppText>
        <View style={styles.filterRow} accessibilityRole="radiogroup" accessibilityLabel="Filter vocabulary by topic">
          {topicFilters.map((filter) => {
            const selected = activeTopic === filter.id;
            return (
              <Pressable
                key={filter.id}
                accessibilityRole="radio"
                accessibilityLabel={filter.label}
                accessibilityState={{ checked: selected }}
                aria-checked={selected}
                onPress={() => setActiveTopic(filter.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: selected ? colors.glassStrong : colors.glass,
                    borderColor: selected ? colors.violet : colors.border,
                  },
                ]}
              >
                <AppText variant="caption" style={{ color: colors.text, fontWeight: selected ? '700' : '500' }}>
                  {filter.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="caption" muted>CEFR level groupings will appear when the reviewed vocabulary curriculum is approved; no level is inferred for sample words.</AppText>
      </View>

      <View style={styles.listHeader}>
        <SectionHeader
          title="Explore words"
          description={`${words.length} sample ${words.length === 1 ? 'word' : 'words'}`}
        />
      </View>

      {words.length ? (
        masterDetail ? (
          <View style={styles.masterDetail} accessibilityLabel="Vocabulary list and selected word">
            <View style={styles.masterColumn}>
              {words.map((entry) => {
                const selected = selectedWord?.id === entry.id;
                return (
                  <Pressable
                    key={entry.id}
                    accessibilityRole="button"
                    accessibilityLabel={selected ? 'Selected word ' + entry.word : 'Select word ' + entry.word}
                    accessibilityState={{ selected }}
                    accessibilityHint="Shows this word in the detail panel."
                    onPress={() => setSelectedWordId(entry.id)}
                    style={({ pressed }) => ({ opacity: pressed ? 0.84 : 1 })}
                  >
                    <GlassCard
                      style={{
                        ...styles.masterWordCard,
                        borderColor: selected ? colors.gold : colors.border,
                        backgroundColor: selected ? colors.glassStrong : colors.glass,
                      }}
                    >
                      <View style={styles.wordTop}>
                        <View style={styles.wordCopy}>
                          <AppText variant="h3">{entry.word}</AppText>
                          <AppText variant="caption" muted>{entry.partOfSpeech}</AppText>
                        </View>
                        <Ionicons
                          name={selected ? 'checkmark-circle' : 'chevron-forward'}
                          size={20}
                          color={selected ? colors.gold : colors.tertiary}
                        />
                      </View>
                      <AppText variant="bodySmall" muted numberOfLines={2}>{entry.meaning}</AppText>
                    </GlassCard>
                  </Pressable>
                );
              })}
            </View>
            {selectedWord ? (
              <GlassCard style={styles.detailColumn}>
                <View style={styles.detailEyebrow}>
                  <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE WORD DETAIL</AppText>
                  <AppText variant="caption" muted>{selectedWord.partOfSpeech}</AppText>
                </View>
                <AppText variant="h1">{selectedWord.word}</AppText>
                <View style={[styles.detailDivider, { backgroundColor: colors.border }]} />
                <View style={styles.detailSection}>
                  <AppText variant="caption" muted>MEANING</AppText>
                  <AppText variant="bodyLarge">{selectedWord.meaning}</AppText>
                </View>
                <View style={styles.detailSection}>
                  <AppText variant="caption" muted>EXAMPLE</AppText>
                  <AppText variant="h3">“{selectedWord.example}”</AppText>
                </View>
                <View style={[styles.detailHint, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name="bulb-outline" size={19} color={colors.gold} />
                  <AppText variant="bodySmall" muted>{selectedWord.learningHint}</AppText>
                </View>
                <AppText variant="caption" muted>
                  {selectedWord.topic} · sample topic only. Audio, Core-3000 coverage and production review scheduling are not connected.
                </AppText>
                <PrimaryButton
                  label="Open full word detail"
                  variant="secondary"
                  onPress={() => router.push(`/word/${selectedWord.id}`)}
                />
              </GlassCard>
            ) : null}
          </View>
        ) : (
          words.map((entry) => (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              accessibilityLabel={'Open word ' + entry.word}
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
          ))
        )
      ) : (
        <StatePanel
          state="empty"
          title="No matching sample words"
          description="Try another search or choose a different part of speech."
          actionLabel="Clear search and filters"
          onAction={() => {
            setQuery('');
            setActiveFilter('all');
            setActiveTopic('all');
          }}
        />
      )}

      <GlassCard style={styles.reviewCard}>
        <View style={styles.reviewIcon}>
          <Ionicons name="layers-outline" size={22} color={colors.gold} />
        </View>
        <AppText variant="h3">Sample review queue</AppText>
        <AppText muted>
          Preview a short, ordered set of demonstration words. This is not a due queue: no review interval, mastery or future reminder is calculated.
        </AppText>
        <PrimaryButton label="Start sample review" variant="secondary" onPress={() => router.push('/words/review')} />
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
  loopSecondaryAction: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  missionWordsCard: { gap: spacing.sm },
  missionWordRow: { minHeight: 56, borderWidth: 1, borderRadius: radius.md, padding: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  missionWordCopy: { flex: 1, gap: 2 },
  noticeHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  coverageCard: { gap: spacing.sm },
  coverageTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  coverageCopy: { flex: 1, gap: spacing.xs },
  filterSection: { gap: spacing.sm },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: { minHeight: 40, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center' },
  listHeader: { gap: spacing.xs },
  masterDetail: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  masterColumn: { flex: 0.9, minWidth: 230, gap: spacing.sm },
  masterWordCard: { gap: spacing.xs },
  detailColumn: { flex: 1.35, minWidth: 300, gap: spacing.md },
  detailEyebrow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  detailDivider: { width: '100%', height: StyleSheet.hairlineWidth },
  detailSection: { gap: spacing.xs },
  detailHint: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  wordTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wordCopy: { flex: 1, gap: 2 },
  reviewCard: { gap: spacing.sm },
  reviewIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
