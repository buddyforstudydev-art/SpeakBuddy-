import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageWorld, getLanguageMission } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LanguageWorldDetailScreen() {
  const { worldId } = useLocalSearchParams<{ worldId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const world = getLanguageWorld(worldId);

  if (!world) {
    return (
      <Screen>
        <StatePanel state="empty" title="This world is unavailable" description="The requested world is not included in the current content preview." actionLabel="Browse learning worlds" onAction={() => router.replace('/language')} />
      </Screen>
    );
  }

  return (
    <Screen testID="language-world-detail">
      <PrimaryButton size="compact" label="All worlds" variant="ghost" onPress={() => router.replace('/language')} />
      <ScreenHeader eyebrow={'WORLD ' + String(world.number).padStart(2, '0') + ' · PREVIEW'} title={world.title} description={world.subtitle} />
      <GlassCard variant="raised" style={styles.goalCard}>
        <AppText variant="caption" muted>THE REAL-LIFE OUTCOME</AppText>
        <AppText variant="h2">{world.outcome}</AppText>
        <AppText variant="bodySmall" muted>{world.levelLabel}</AppText>
      </GlassCard>

      <View style={styles.section}>
        <AppText variant="h3">Your mission path</AppText>
        {world.missions.map((mission, index) => {
          const available = mission.availability === 'preview-available' && Boolean(mission.lessonId);
          const missionContent = available ? getLanguageMission(mission.id) : null;
          return (
            <GlassCard key={mission.id} style={styles.missionCard}>
              <View style={styles.missionTop}>
                <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption">{String(index + 1).padStart(2, '0')}</AppText>
                </View>
                <View style={styles.missionCopy}>
                  <AppText variant="h3">{mission.title}</AppText>
                  <AppText variant="bodySmall" muted>{mission.objective}</AppText>
                </View>
                <AppText variant="caption" style={{ color: available ? colors.violet : colors.tertiary, fontWeight: '700' }}>
                  {available ? 'PREVIEW' : 'PLANNED'}
                </AppText>
              </View>
              {available && missionContent ? (
                <PrimaryButton label="Open mission" onPress={() => router.push('/language/mission/' + mission.id)} />
              ) : (
                <AppText variant="caption" muted>Mission content has not been authored or approved yet.</AppText>
              )}
            </GlassCard>
          );
        })}
      </View>

      <GlassCard variant="soft" style={styles.methodCard}>
        <Ionicons name="git-merge-outline" size={19} color={colors.info} />
        <View style={styles.methodCopy}>
          <AppText variant="h3">One connected learning loop</AppText>
          <AppText variant="bodySmall" muted>Understand the situation → learn useful words → notice grammar → practise phrases → speak → retrieve later.</AppText>
        </View>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  goalCard: { gap: spacing.sm },
  section: { gap: spacing.md },
  missionCard: { gap: spacing.md },
  missionTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  number: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  missionCopy: { flex: 1, gap: spacing.xs },
  methodCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  methodCopy: { flex: 1, gap: spacing.xs },
});
