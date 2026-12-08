import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLessonPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LessonSummaryScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const lesson = getLessonPreview(lessonId);

  if (!lesson) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="Sample summary unavailable"
          description="This lesson does not have a preview summary."
          actionLabel="Return to learning path"
          onAction={() => router.replace('/path')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        eyebrow="PREVIEW FINISHED"
        title="You explored the sample lesson."
        description={lesson.title}
      />

      <GlassCard variant="raised" style={styles.completionCard}>
        <View style={[styles.completionIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="checkmark" size={26} color={colors.gold} />
        </View>
        <View style={styles.completionCopy}>
          <AppText variant="h2">Sample activities explored</AppText>
          <AppText muted>{lesson.activities.length} activity patterns were included in this walkthrough.</AppText>
        </View>
        <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>DEMO ONLY</AppText>
        </View>
      </GlassCard>

      <StatePanel
        state="notice"
        title="No learner result was recorded"
        description="The six sample activities were explored in this walkthrough. Your responses were held only while the preview was open; they were not saved, scored or used to estimate your English level."
      />

      <View style={styles.section}>
        <AppText variant="h3">Activity patterns you explored</AppText>
        <GlassCard>
          {lesson.activities.map((activity, index) => (
            <View key={activity.id} style={styles.activityRow}>
              <View style={[styles.activityNumber, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="caption">{String(index + 1).padStart(2, '0')}</AppText>
              </View>
              <View style={styles.activityCopy}>
                <AppText>{activity.title}</AppText>
                <AppText variant="caption" muted>{activity.type === 'repeat' || activity.type === 'read-aloud' ? 'Not assessed · Text-only preview' : 'Explored in this preview · ' + activity.type.replaceAll('-', ' ')}</AppText>
              </View>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.tertiary} />
            </View>
          ))}
        </GlassCard>
      </View>

      <PrimaryButton size="large" label="Explore learning path" onPress={() => router.replace('/path')} />
      <PrimaryButton variant="secondary" label="Return to Learn" onPress={() => router.replace('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  completionCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  completionIcon: { width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  completionCopy: { flex: 1, gap: spacing.xs },
  previewTag: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  section: { gap: spacing.md },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  activityNumber: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  activityCopy: { flex: 1, gap: 2 },
});
