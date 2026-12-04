import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getProgressOverviewPreview } from '@/application/progressPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function ProgressScreen() {
  const { colors } = useSpeakBuddyTheme();
  const overview = getProgressOverviewPreview();

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>YOUR LEARNING JOURNEY</AppText>
        <AppText variant="h1">Progress that means something.</AppText>
        <AppText muted>See what you have practised and what you are ready to work on next.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Your progress is not measured yet"
        description={overview.note}
      />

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

      <GlassCard style={styles.noteCard}>
        <View style={styles.noteHeader}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.gold} />
          <AppText variant="h3">Evidence before scores</AppText>
        </View>
        <AppText muted>
          App opens and streaks are not proof of English ability. SpeakBuddy will show skill insights only after the relevant learning evidence is available.
        </AppText>
      </GlassCard>

      <PrimaryButton label="Explore a sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
      <PrimaryButton label="Open Practice" variant="secondary" onPress={() => router.navigate('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  section: { gap: spacing.md },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  skillCopy: { flex: 1, gap: spacing.xs },
  noteCard: { gap: spacing.sm },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
