import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getDemoLearningPath } from '@/data/demoLearningRepository';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LearningPathScreen() {
  const { colors } = useSpeakBuddyTheme();
  const weeks = getDemoLearningPath();

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back to Learn" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back" />
        <AppText variant="caption" muted>YOUR PATH</AppText>
        <AppText variant="h1">Build confidence step by step.</AppText>
        <AppText muted>
          Explore the sample sequence. Lesson availability reflects the content included in this preview, not your proficiency.
        </AppText>
      </View>

      <StatePanel
        state="notice"
        title="Sample path preview"
        description="The four-week outline is fixed demonstration content. It has not been generated from a speaking assessment or adaptive learning engine."
      />

      {weeks.map((week) => (
        <View key={week.number} style={styles.weekSection}>
          <SectionHeader
            eyebrow={`WEEK ${week.number}`}
            title={week.title}
            description={week.focus}
          />
          <GlassCard>
            <AppText variant="bodySmall" muted>{week.rationale}</AppText>
            {week.lessons.map((lesson, index) => {
              const available = lesson.availability === 'preview-available';
              return (
                <View key={lesson.id} style={styles.lessonRow}>
                  <View style={[
                    styles.lessonNumber,
                    { backgroundColor: colors.glassStrong, borderColor: colors.border },
                  ]}>
                    <AppText variant="caption">{index + 1}</AppText>
                  </View>
                  <View style={styles.lessonCopy}>
                    <AppText>{lesson.title}</AppText>
                    <AppText variant="bodySmall" muted>{lesson.skill} · {lesson.durationMinutes} min</AppText>
                    <AppText variant="caption" muted>{lesson.recommendationReason}</AppText>
                    {!available ? (
                      <AppText variant="caption" style={{ color: colors.tertiary }}>
                        Content is not included in this preview
                      </AppText>
                    ) : null}
                  </View>
                  {available ? (
                    <PrimaryButton
                      label="Open"
                      variant="secondary"
                      onPress={() => router.push(`/lesson/${lesson.id}`)}
                    />
                  ) : (
                    <Ionicons name="lock-closed-outline" size={18} color={colors.tertiary} />
                  )}
                </View>
              );
            })}
          </GlassCard>
        </View>
      ))}
      <PrimaryButton label="View plan overview" onPress={() => router.push('/plan')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  weekSection: { gap: spacing.md },
  lessonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  lessonNumber: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonCopy: { flex: 1, gap: 3 },
});
