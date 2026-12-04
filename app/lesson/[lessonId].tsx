import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getDemoLesson } from '@/data/demoLearningRepository';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function LessonDetailScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const lesson = getDemoLesson(lessonId);

  if (!lesson) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This lesson is not in the preview"
          description="The path shows planned topics, but only the first sample lesson currently contains activities."
          actionLabel="View learning path"
          onAction={() => router.replace('/path')}
          secondaryLabel="Back to Learn"
          onSecondaryAction={() => router.replace('/(tabs)/learn')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back to path" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to learning path" />
        <AppText variant="caption" muted>LESSON DETAILS · DEMO PREVIEW</AppText>
        <AppText variant="h1">{lesson.title}</AppText>
        <AppText muted>{lesson.objective}</AppText>
      </View>

      <GlassCard>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={17} color={colors.secondary} />
            <AppText variant="bodySmall" muted>{lesson.durationMinutes} min sample</AppText>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="chatbubble-ellipses-outline" size={17} color={colors.secondary} />
            <AppText variant="bodySmall" muted>{lesson.activities.length} activities</AppText>
          </View>
        </View>
        <AppText variant="h3">What you will practise</AppText>
        <AppText muted>{lesson.objective}</AppText>
        <AppText variant="bodySmall" muted>Skill focus: {lesson.skill}</AppText>
        <AppText variant="bodySmall" muted>Why this lesson: {lesson.recommendationReason}</AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader title="Activity sequence" description="Preview the six activity patterns included in this sample." />
        <GlassCard>
          {lesson.activities.map((activity, index) => (
            <View key={activity.id} style={styles.activityRow}>
              <View style={[styles.activityNumber, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="caption">{index + 1}</AppText>
              </View>
              <View style={styles.activityCopy}>
                <AppText>{activity.title}</AppText>
                <AppText variant="caption" muted>{activity.type.replaceAll('-', ' ')}</AppText>
              </View>
            </View>
          ))}
        </GlassCard>
      </View>

      <StatePanel
        state="notice"
        title="Speech and AI are not active here"
        description="Repeat and read-aloud steps are text previews. No microphone is opened, no speech is scored and no AI conversation is generated."
      />
      <PrimaryButton label="Start sample lesson" onPress={() => router.push(`/lesson/player/${lesson.id}`)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  section: { gap: spacing.md },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  activityNumber: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  activityCopy: { flex: 1, gap: 2 },
});
