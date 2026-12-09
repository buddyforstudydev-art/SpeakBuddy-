import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, Pressable } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageMission, getLanguageMissionJourney } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const stageRoutes = {
  vocabulary: 'words',
  grammar: 'grammar',
  phrases: 'phrases',
  'guided-practice': 'practice',
  speaking: 'speak',
  retrieval: 'retrieval',
} as const;

export default function LanguageMissionScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mission = getLanguageMission(missionId);
  const journey = getLanguageMissionJourney(missionId);

  if (!mission) {
    return (
      <Screen>
        <StatePanel state="empty" title="This mission is not available" description="The mission may be planned, or its approved content is not installed on this device." actionLabel="Browse worlds" onAction={() => router.replace('/language')} />
      </Screen>
    );
  }

  return (
    <Screen testID="language-mission">
      <PrimaryButton size="compact" label="Back to world" variant="ghost" onPress={() => router.replace('/language/' + mission.worldId)} />
      <ScreenHeader eyebrow="CONNECTED LANGUAGE MISSION · PREVIEW" title={mission.title} description={mission.objective} />

      <GlassCard variant="raised" style={styles.hero}>
        <View style={styles.heroMeta}>
          <View style={[styles.heroIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="compass-outline" size={23} color={colors.gold} />
          </View>
          <View style={styles.heroMetaCopy}>
            <AppText variant="caption" muted>{mission.worldTitle.toUpperCase()}</AppText>
            <AppText variant="bodySmall">{mission.levelLabel}</AppText>
          </View>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText>
        </View>
        <AppText variant="h3">Your goal</AppText>
        <AppText variant="bodyLarge">{mission.speakingPrompt}</AppText>
        <View style={styles.stats}>
          <AppText variant="caption" muted>{mission.estimatedMinutes} minute sample</AppText>
          <AppText variant="caption" muted>{mission.vocabulary.length} target words · {mission.grammarPatterns.length} patterns · {mission.phrases.length} phrases</AppText>
        </View>
      </GlassCard>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <AppText variant="h3">Your learning loop</AppText>
          <AppText variant="caption" muted>{journey.totalCount} stages</AppText>
        </View>
        {journey.stages.map((stage) => (
          <View key={stage.id} style={[styles.stageRow, { borderBottomColor: colors.border }]}>
            <View style={[
              styles.stageIcon,
              { backgroundColor: stage.status === 'current' ? colors.glassStrong : colors.glass },
            ]}>
              <Ionicons
                name={stage.status === 'completed' ? 'checkmark' : stage.status === 'current' ? 'play' : 'ellipse-outline'}
                size={17}
                color={stage.status === 'current' ? colors.violet : colors.secondary}
              />
            </View>
            <View style={styles.stageCopy}>
              <AppText variant="bodyLarge">{stage.title}</AppText>
              <AppText variant="caption" muted>{stage.purpose}</AppText>
            </View>
            {stage.status === 'current' ? <AppText variant="caption" style={{ color: colors.violet }}>START HERE</AppText> : null}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <AppText variant="h3">Open a learning area</AppText>
        <View style={styles.areaGrid}>
          {([
            { id: 'vocabulary', title: 'Words in context', description: mission.vocabulary.length + ' mission words', icon: 'book-outline' as const },
            { id: 'grammar', title: 'Grammar in Use', description: mission.grammarPatterns.length + ' sentence patterns', icon: 'git-branch-outline' as const },
            { id: 'phrases', title: 'Natural phrases', description: mission.phrases.length + ' conversation chunks', icon: 'chatbubble-ellipses-outline' as const },
            { id: 'guided-practice', title: 'Guided sentence practice', description: 'Build a sentence using target words', icon: 'create-outline' as const },
            { id: 'speaking', title: 'Speak the mission', description: 'Use the language in context', icon: 'mic-outline' as const },
            { id: 'retrieval', title: 'Recall the words', description: 'Remember without looking', icon: 'layers-outline' as const },
          ]).map((area) => (
            <Pressable
              key={area.id}
              accessibilityRole="button"
              accessibilityLabel={'Open ' + area.title}
              accessibilityHint={area.description}
              onPress={() => router.push('/language/mission/' + mission.id + '/' + stageRoutes[area.id as keyof typeof stageRoutes])}
              style={({ pressed }) => [
                styles.areaCard,
                { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
              ]}
            >
              <View style={[styles.areaIcon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name={area.icon} size={22} color={colors.violet} />
              </View>
              <AppText variant="bodyLarge" style={{ fontWeight: '700' }}>{area.title}</AppText>
              <AppText variant="caption" muted>{area.description}</AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <GlassCard variant="soft" style={styles.note}>
        <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
        <View style={styles.noteCopy}>
          <AppText variant="h3">Honest preview boundary</AppText>
          <AppText variant="bodySmall" muted>These sample interactions do not create a learner score, CEFR placement, mastery claim, saved mission completion or Core-3000 coverage.</AppText>
        </View>
      </GlassCard>
      <PrimaryButton size="large" label="Start with the words" onPress={() => router.push('/language/mission/' + mission.id + '/words')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.md },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heroIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  heroMetaCopy: { flex: 1, gap: 2 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  section: { gap: spacing.md },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stageRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.sm },
  stageIcon: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  stageCopy: { flex: 1, gap: spacing.xs },
  areaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  areaCard: { flexGrow: 1, flexBasis: '46%', minWidth: 145, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  areaIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  noteCopy: { flex: 1, gap: spacing.xs },
});
