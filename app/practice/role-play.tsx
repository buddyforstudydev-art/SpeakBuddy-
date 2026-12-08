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

type ScenarioFilter = 'all' | 'everyday' | 'introductions';
type PracticeLevel = 'A1' | 'A2' | 'B1' | 'B2';

function matchesFilter(scenario: DemoPracticeScenario, filter: ScenarioFilter) {
  if (filter === 'all') return true;
  if (filter === 'introductions') return scenario.id === 'introduce-yourself';
  return scenario.id === 'order-a-drink' || scenario.id === 'ask-for-directions';
}

export default function RolePlayPreviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const scenarios = getPracticeScenarioPreviews('role-play');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ScenarioFilter>('all');
  const [practiceLevel, setPracticeLevel] = useState<PracticeLevel>('A1');
  const [selectedScenario, setSelectedScenario] = useState<DemoPracticeScenario | null>(null);

  const filteredScenarios = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return scenarios.filter((scenario) => (
      matchesFilter(scenario, filter) &&
      (!normalized || [scenario.title, scenario.setting, scenario.objective, scenario.openingLine, scenario.sampleLearnerReply].some((value) => value.toLocaleLowerCase().includes(normalized)))
    ));
  }, [filter, query, scenarios]);

  function openScenario(scenario: DemoPracticeScenario) {
    setSelectedScenario(scenario);
  }

  function startSelectedScenario() {
    if (!selectedScenario) return;
    const route = '/practice/session?mode=role-play&scenarioId=' + selectedScenario.id + '&level=' + practiceLevel;
    setSelectedScenario(null);
    router.push(route);
  }

  return (
    <Screen testID="role-play-scenarios">
      <PrimaryButton
        size="compact"
        label="Back to Practice"
        variant="ghost"
        onPress={() => router.back()}
      />

      <ScreenHeader
        eyebrow="ROLE-PLAY · SCENARIO LIBRARY"
        title="Practise a real-life moment."
        description="Choose a situation, understand your goal and explore a fixed example exchange."
      />

      <View style={[styles.notice, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
        <Ionicons name="book-outline" size={18} color={colors.violet} />
        <AppText variant="bodySmall" muted>
          These are scripted scenarios. Buddy does not listen or generate a live response in this prototype.
        </AppText>
      </View>

      <View style={[styles.searchBox, { borderColor: colors.border, backgroundColor: colors.raised }]}>
        <Ionicons name="search-outline" size={19} color={colors.tertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search situations or goals"
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Search role-play scenarios"
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear scenario search" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={19} color={colors.tertiary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterSection}>
        <AppText variant="caption" muted>FILTER SCENARIOS</AppText>
        <View style={styles.filters} accessibilityRole="radiogroup" accessibilityLabel="Scenario category">
          {([
            { value: 'all', label: 'All' },
            { value: 'everyday', label: 'Everyday' },
            { value: 'introductions', label: 'Introductions' },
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

      <View style={styles.scenarioList}>
        {filteredScenarios.map((scenario, index) => (
          <Pressable
            key={scenario.id}
            accessibilityRole="button"
            accessibilityLabel={'Preview scenario: ' + scenario.title}
            accessibilityHint="Opens the scenario overview and preview controls."
            onPress={() => openScenario(scenario)}
            style={({ pressed }) => [styles.scenarioPressable, { opacity: pressed ? 0.84 : 1 }]}
          >
            <GlassCard variant={index === 0 ? 'raised' : 'default'} style={styles.scenarioCard}>
              <View style={styles.scenarioTop}>
                <View style={[styles.scenarioIcon, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name="people-outline" size={21} color={colors.gold} />
                </View>
                <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SCRIPTED PREVIEW</AppText>
                </View>
              </View>
              <AppText variant="caption" muted>SCENARIO {String(index + 1).padStart(2, '0')}</AppText>
              <AppText variant="h3">{scenario.title}</AppText>
              <View style={styles.settingRow}>
                <Ionicons name="location-outline" size={15} color={colors.secondary} />
                <AppText variant="bodySmall" muted>{scenario.setting}</AppText>
              </View>
              <AppText>{scenario.objective}</AppText>
              <View style={[styles.openRow, { borderTopColor: colors.border }]}>
                <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>View scenario details</AppText>
                <Ionicons name="arrow-forward" size={17} color={colors.gold} />
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      {filteredScenarios.length === 0 ? (
        <StatePanel
          state="empty"
          title="No matching scenarios"
          description="Try another search phrase or switch to All scenarios."
          actionLabel="Show all scenarios"
          onAction={() => { setQuery(''); setFilter('all'); }}
        />
      ) : null}

      <AppBottomSheet
        visible={selectedScenario !== null}
        title={selectedScenario?.title ?? 'Scenario details'}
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
              <AppText variant="caption" muted>OPENING LINE</AppText>
              <AppText variant="h3">{selectedScenario.openingLine}</AppText>
            </GlassCard>
            <GlassCard style={styles.detailCard}>
              <AppText variant="caption" muted>EXAMPLE LEARNER RESPONSE</AppText>
              <AppText>{selectedScenario.sampleLearnerReply}</AppText>
              <AppText variant="caption" muted>EXAMPLE BUDDY LINE</AppText>
              <AppText>{selectedScenario.sampleBuddyReply}</AppText>
            </GlassCard>
            <AppText variant="caption" muted>
              Example dialogue is authored in advance. It is not generated from your response.
            </AppText>
            <PrimaryButton size="large" label="Start this scenario" onPress={startSelectedScenario} />
          </>
        ) : null}
      </AppBottomSheet>

      <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  searchBox: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  searchInput: { flex: 1, minHeight: 48, fontSize: 16 },
  filterSection: { gap: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: { minHeight: 40, borderWidth: 1, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: spacing.md },
  scenarioList: { gap: spacing.md },
  scenarioPressable: { borderRadius: radius.xl },
  scenarioCard: { gap: spacing.md, padding: spacing.xl },
  scenarioTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scenarioIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  openRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTag: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  detailCard: { gap: spacing.md },
  levelOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  levelChip: { minWidth: 50, minHeight: 40, borderWidth: 1, borderRadius: radius.pill, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.md },
});