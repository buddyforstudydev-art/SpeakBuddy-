import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getLessonPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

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
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="checkmark" size={28} color={colors.gold} />
        </View>
        <AppText variant="caption" muted>PREVIEW FINISHED</AppText>
        <AppText variant="h1">You explored the sample lesson.</AppText>
        <AppText muted>{lesson.title}</AppText>
      </View>

      <StatePanel
        state="notice"
        title="No learner result was recorded"
        description="Your sample responses were held only while this screen was open. They were not saved, scored or used to estimate your English level."
      />

      <GlassCard>
        <AppText variant="h3">What you previewed</AppText>
        {lesson.activities.map((activity, index) => (
          <View key={activity.id} style={styles.activity}>
            <AppText variant="caption" muted>{index + 1}</AppText>
            <AppText>{activity.title}</AppText>
          </View>
        ))}
      </GlassCard>

      <PrimaryButton label="Explore learning path" onPress={() => router.replace('/path')} />
      <PrimaryButton label="Return to Learn" variant="secondary" onPress={() => router.replace('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, alignItems: 'flex-start' },
  icon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  activity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
