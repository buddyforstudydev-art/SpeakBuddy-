import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { getProgressOverviewPreview } from '@/application/progressPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function ProgressScreen() {
  const { colors } = useSpeakBuddyTheme();
  const overview = getProgressOverviewPreview();

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR LEARNING JOURNEY"
        title="Progress that means something."
        description="See what you have practised and what you are ready to work on next."
      />

      <GlassCard variant="soft" style={styles.evidenceNote}>
        <View style={styles.noteHeader}>
          <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
          <AppText variant="h3">Evidence before scores</AppText>
        </View>
        <AppText variant="bodySmall" muted>{overview.note}</AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Skill areas"
          description="These are the areas SpeakBuddy will track from completed learning evidence."
        />
        {overview.skills.map((skill) => (
          <Pressable
            key={skill.id}
            accessibilityRole="button"
            accessibilityLabel={`View ${skill.name} evidence status`}
            onPress={() => router.push(`/progress/skill/${skill.id}`)}
            style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
          >
            <GlassCard>
              <View style={styles.skillRow}>
                <View style={styles.skillCopy}>
                  <AppText variant="h3">{skill.name}</AppText>
                  <AppText variant="bodySmall" muted>{skill.description}</AppText>
                  <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>
                    NOT YET MEASURED
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      <AppText variant="caption" muted style={styles.footerNote}>
        App opens and streaks are not proof of English ability. Skill insights appear only after relevant learning evidence is available.
      </AppText>

      <PrimaryButton label="Explore a sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
      <PrimaryButton label="Open Practice" variant="secondary" onPress={() => router.navigate('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  skillCopy: { flex: 1, gap: spacing.xs },
  evidenceNote: { gap: spacing.sm },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  footerNote: { textAlign: 'center' },
});
