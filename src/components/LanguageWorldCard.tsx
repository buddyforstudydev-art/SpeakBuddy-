import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SectionHeader } from '@/components/SectionHeader';
import type { DemoLanguageWorldPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type Props = {
  world: DemoLanguageWorldPreview;
  onStartMission: (missionId: string) => void;
  onBrowseWorld?: (worldId: string) => void;
};

const focusIcons = {
  vocabulary: 'book-outline',
  grammar: 'git-branch-outline',
  phrases: 'chatbubble-ellipses-outline',
  speaking: 'mic-outline',
} as const;

export function LanguageWorldCard({ world, onStartMission, onBrowseWorld }: Props) {
  const { colors } = useSpeakBuddyTheme();
  const firstAvailableMission = world.missions.find(
    (mission) => mission.availability === 'preview-available' && mission.lessonId,
  );

  return (
    <View testID="language-world-preview" style={styles.section}>
      <SectionHeader
        eyebrow="THE SPEAKBUDDY METHOD"
        title="Learn through real-life worlds"
        description="Every mission brings useful words, grammar, natural phrases and speaking together."
      />

      <GlassCard variant="raised" style={styles.card}>
        <View style={styles.worldHeader}>
          <View style={[styles.worldIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="compass-outline" size={23} color={colors.gold} />
          </View>
          <View style={styles.worldHeadingCopy}>
            <AppText variant="caption" muted>{'WORLD ' + String(world.number).padStart(2, '0')}</AppText>
            <AppText variant="h2">{world.title}</AppText>
          </View>
        </View>

        <View style={[styles.levelPill, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
            {world.levelLabel}
          </AppText>
        </View>

        <AppText muted>{world.subtitle}</AppText>

        <View style={[styles.outcome, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
          <AppText variant="caption" muted>WORLD GOAL</AppText>
          <AppText variant="bodyLarge">{world.outcome}</AppText>
        </View>

        <View style={styles.focusSection}>
          <AppText variant="caption" muted>FOUR PARTS OF EVERY MISSION</AppText>
          <View style={styles.focusGrid}>
            {world.focusAreas.map((area) => (
              <View
                key={area.id}
                style={[styles.focusTile, { backgroundColor: colors.glass, borderColor: colors.border }]}
              >
                <View style={styles.focusHeading}>
                  <Ionicons name={focusIcons[area.id]} size={17} color={colors.violet} />
                  <AppText variant="bodySmall" style={{ fontWeight: '700' }}>{area.label}</AppText>
                </View>
                <AppText variant="caption" muted>{area.summary}</AppText>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.missionSection}>
          <AppText variant="caption" muted>MISSION PATH</AppText>
          {world.missions.map((mission, index) => {
            const available = mission.availability === 'preview-available';
            return (
              <View
                key={mission.id}
                style={[styles.missionRow, { borderBottomColor: colors.border }]}
                accessible
                accessibilityLabel={`Mission ${index + 1}: ${mission.title}. ${available ? 'Sample preview available' : 'Content planned, not available'}.`}
              >
                <View style={[
                  styles.missionNumber,
                  { backgroundColor: colors.glassStrong, borderColor: available ? colors.gold : colors.border },
                ]}>
                  <AppText variant="caption" style={{ color: available ? colors.gold : colors.secondary }}>
                    {String(index + 1).padStart(2, '0')}
                  </AppText>
                </View>
                <View style={styles.missionCopy}>
                  <AppText variant="bodyLarge">{mission.title}</AppText>
                  <AppText variant="caption" muted>{mission.objective}</AppText>
                </View>
                <AppText
                  variant="caption"
                  style={{ color: available ? colors.gold : colors.tertiary, fontWeight: '700' }}
                >
                  {available ? 'PREVIEW' : 'PLANNED'}
                </AppText>
              </View>
            );
          })}
        </View>

        <PrimaryButton
          size="large"
          label={firstAvailableMission ? 'Explore first mission' : 'Mission unavailable'}
          disabled={!firstAvailableMission}
          onPress={() => {
            if (firstAvailableMission?.id) onStartMission(firstAvailableMission.id);
          }}
        />
        {onBrowseWorld ? (
          <PrimaryButton
            variant="secondary"
            label="Explore all missions in this world"
            onPress={() => onBrowseWorld(world.id)}
          />
        ) : null}

        <AppText variant="caption" muted>{world.note}</AppText>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  card: { gap: spacing.md, padding: spacing.xl },
  worldHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  worldIcon: { width: 50, height: 50, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  worldHeadingCopy: { flex: 1, gap: spacing.xs },
  levelPill: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  outcome: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  focusSection: { gap: spacing.sm },
  focusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  focusTile: { flexGrow: 1, flexBasis: '46%', minWidth: 130, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  focusHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  missionSection: { gap: spacing.sm },
  missionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.sm },
  missionNumber: { width: 34, height: 34, borderWidth: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  missionCopy: { flex: 1, gap: spacing.xs },
});
