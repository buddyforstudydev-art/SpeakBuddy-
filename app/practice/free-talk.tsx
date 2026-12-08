import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreviews, type DemoPracticeScenario } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type TopicFilter = 'all' | 'daily-life' | 'personal';
type PracticeLevel = 'A1' | 'A2' | 'B1' | 'B2';

function matchesFilter(scenario: DemoPracticeScenario, filter: TopicFilter) {
  if (filter === 'all') return true;
  if (filter === 'daily-life') return scenario.id === 'daily-reflection' || scenario.id === 'describe-a-place';
  return scenario.id === 'talk-about-a-hobby' || scenario.id === 'make-a-small-plan';
}

export default function FreeTalkPreviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const scenarios = getPracticeScenarioPreviews('free-talk');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<TopicFilter>('all');
  const [practiceLevel, setPracticeLevel] = useState<PracticeLevel>('A1');
  const [selectedScenario, setSelectedScenario] = useState<DemoPracticeScenario | null>(null);

  const visibleScenarios = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return scenarios.filter((scenario) => (
      matchesFilter(scenario, filter) &&
      (!normalized || [scenario.title, scenario.setting, scenario.objective, scenario.openingLine, scenario.sampleLearnerReply].some((value) => value.toLocaleLowerCase().includes(normalized)))
    ));
  }, [filter, query, scenarios]);

  function startSelectedTopic() {
    if (!selectedScenario) return;
    const target = '/practice/session?mode=free-talk&scenarioId=' + selectedScenario.id + '&level=' + practiceLevel;
    setSelectedScenario(null);
    router.push(target);
  }

  return (
    <Screen testID="free-talk-topics">
      <PrimaryButton size="compact" label="Back to Practice" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Practice" />
      <ScreenHeader
        eyebrow="FREE TALK · TOPIC LIBRARY"
        title="Start with something familiar."
        description="Choose one idea, think of a sentence and explore a fixed example exchange."
      />

      <GlassCard variant="soft" style={styles.notice}>
        <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
        <AppText variant="bodySmall" muted>These topics use authored prompts and examples. There is no live microphone or AI tutor in this prototype.</AppText>
      </GlassCard>

      <View style={[styles.searchBox, { borderColor: colors.border, backgroundColor: colors.raised }]}>
        <Ionicons name="search-outline" size={19} color={colors.tertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search a topic or practice goal"
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Search Free Talk topics"
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear Free Talk search" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={19} color={colors.tertiary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterSection}>
        <AppText variant="caption" muted>TOPIC GROUP</AppText>
        <View style={styles.filters} accessibilityRole="radiogroup" accessibilityLabel="Free Talk topic group">
          {([
            { value: 'all', label: 'All topics' },
            { value: 'daily-life', label: 'Daily life' },
            { value: 'personal', label: 'Personal interests' },
          ] as const).map((item) => {
            const selected = filter === item.value;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                aria-checked={selected}
                accessibilityLabel={item.label}
                onPress={() => setFilter(item.value)}
                style={[styles.filterChip, { backgroundColor: selected ? colors.glassStrong : colors.glass, borderColor: selected ? colors.violet : colors.border }]}
              >
                <AppText variant="bodySmall" style={{ color: selected ? colors.violet : colors.text, fontWeight: selected ? '700' : '500' }}>{item.label}</AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.topicList}>
        {visibleScenarios.map((scenario, index) => (
          <Pressable
            key={scenario.id}
            accessibilityRole="button"
            accessibilityLabel={'Preview topic: ' + scenario.title}
            accessibilityHint="Opens the topic goal and sample conversation."
            onPress={() => setSelectedScenario(scenario)}
            style={({ pressed }) => ({ opacity: pressed ? 0.84 : 1 })}
          >
            <GlassCard variant={index === 0 ? 'raised' : 'default'} style={styles.topicCard}>
              <View style={styles.topicTop}>
                <View style={[styles.topicIcon, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name="chatbubble-ellipses-outline" size={21} color={colors.gold} />
                </View>
                <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SCRIPTED PREVIEW</AppText>
                </View>
              </View>
              <AppText variant="h3">{scenario.title}</AppText>
              <View style={styles.settingRow}>
                <Ionicons name="chatbubble-outline" size={15} color={colors.secondary} />
                <AppText variant="bodySmall" muted>{scenario.setting}</AppText>
              </View>
              <AppText variant="bodySmall">{scenario.objective}</AppText>
              <View style={[styles.openRow, { borderTopColor: colors.border }]}>
                <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>View topic details</AppText>
                <Ionicons name="arrow-forward" size={17} color={colors.gold} />
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      {visibleScenarios.length === 0 ? (
        <StatePanel
          state="empty"
          title="No matching topics"
          description="Try another phrase or switch to All topics."
          actionLabel="Show all topics"
          onAction={() => { setQuery(''); setFilter('all'); }}
        />
      ) : null}

      <AppBottomSheet
        visible={selectedScenario !== null}
        title={selectedScenario?.title ?? 'Topic details'}
        description={selectedScenario?.setting}
        onClose={() => setSelectedScenario(null)}
      >
        {selectedScenario ? (
          <>
            <View style={[styles.sheetTag, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="eye-outline" size={15} color={colors.violet} />
              <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>FIXED TEXT PREVIEW</AppText>
            </View>
            <GlassCard variant="soft" style={styles.detailCard}>
              <AppText variant="caption" muted>YOUR PRACTICE GOAL</AppText>
              <AppText variant="bodyLarge">{selectedScenario.objective}</AppText>
              <AppText variant="caption" muted>PRACTICE LEVEL</AppText>
              <View style={styles.levelOptions} accessibilityRole="radiogroup" accessibilityLabel="Choose a preview practice level">
                {(['A1', 'A2', 'B1', 'B2'] as const).map((level) => {
                  const selected = practiceLevel === level;
                  return <Pressable key={level} accessibilityRole="radio" accessibilityState={{ checked: selected }} aria-checked={selected} accessibilityLabel={level} onPress={() => setPracticeLevel(level)} style={[styles.levelChip, { backgroundColor: selected ? colors.glassStrong : colors.glass, borderColor: selected ? colors.violet : colors.border }]}><AppText variant="bodySmall" style={{ color: selected ? colors.violet : colors.text, fontWeight: selected ? '700' : '500' }}>{level}</AppText></Pressable>;
                })}
              </View>
              <AppText variant="caption" muted>This is a session preview setting. It does not change your assessed level or learning plan.</AppText>
              <AppText variant="caption" muted>OPENING QUESTION</AppText>
              <AppText variant="h3">{selectedScenario.openingLine}</AppText>
            </GlassCard>
            <GlassCard style={styles.detailCard}>
              <AppText variant="caption" muted>EXAMPLE RESPONSE</AppText>
              <AppText>{selectedScenario.sampleLearnerReply}</AppText>
              <AppText variant="caption" muted>BUDDY · FIXED SAMPLE LINE</AppText>
              <AppText>{selectedScenario.sampleBuddyReply}</AppText>
            </GlassCard>
            <AppText variant="caption" muted>This example is written in advance and will not respond to your own words.</AppText>
            <PrimaryButton size="large" label="Start this topic" onPress={startSelectedTopic} />
          </>
        ) : null}
      </AppBottomSheet>

      <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  searchBox: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  searchInput: { flex: 1, minHeight: 48, fontSize: 16 },
  filterSection: { gap: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: { minHeight: 40, borderWidth: 1, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: spacing.md },
  topicList: { gap: spacing.md },
  topicCard: { gap: spacing.md, padding: spacing.xl },
  topicTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topicIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  openRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTag: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  detailCard: { gap: spacing.md },
  levelOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  levelChip: { minWidth: 50, minHeight: 40, borderWidth: 1, borderRadius: radius.pill, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.md },
});