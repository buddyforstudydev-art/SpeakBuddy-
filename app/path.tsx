import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearningPathPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LearningPathScreen() {
  const { colors } = useSpeakBuddyTheme();
  const weeks = getLearningPathPreview();

  return (
    <Screen>
      <PrimaryButton label="Back" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back" />
      <ScreenHeader
        eyebrow="YOUR LEARNING PATH · PREVIEW"
        title="Build confidence step by step."
        description="Explore a sample sequence of everyday English topics."
      />

      <StatePanel
        state="notice"
        title="A fixed sample outline"
        description="This four-week journey is demonstration content, not a plan generated from your speaking assessment. Lesson availability reflects the included preview content."
      />

      {weeks.map((week) => (
        <View key={week.number} style={styles.weekSection}>
          <View style={styles.weekHeading}>
            <View style={[styles.weekNumber, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
              <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                {String(week.number).padStart(2, '0')}
              </AppText>
            </View>
            <View style={styles.weekCopy}>
              <AppText variant="caption" muted>WEEK {week.number} · {week.lessons.length} SAMPLE TOPICS</AppText>
              <AppText variant="h2">{week.title}</AppText>
              <AppText muted>{week.focus}</AppText>
            </View>
          </View>

          <GlassCard variant={week.number === 1 ? 'raised' : 'default'} style={styles.weekCard}>
            <AppText variant="bodySmall" muted>{week.rationale}</AppText>
            <View style={styles.lessonList}>
              {week.lessons.map((lesson, index) => {
                const available = lesson.availability === 'preview-available';
                const last = index === week.lessons.length - 1;
                return (
                  <View key={lesson.id} style={styles.lessonRow}>
                    <View style={styles.timelineRail}>
                      {!last ? <View style={[styles.connector, { backgroundColor: colors.border }]} /> : null}
                      <View style={[
                        styles.lessonNode,
                        {
                          backgroundColor: colors.glassStrong,
                          borderColor: available ? colors.gold : colors.border,
                        },
                      ]}>
                        {available ? (
                          <Ionicons name="play" size={12} color={colors.gold} />
                        ) : (
                          <AppText variant="caption" muted>{index + 1}</AppText>
                        )}
                      </View>
                    </View>

                    <View style={[styles.lessonCopy, { borderBottomColor: colors.border }]}>
                      <AppText variant="h3">{lesson.title}</AppText>
                      <View style={styles.metaRow}>
                        <AppText variant="bodySmall" muted>{lesson.skill}</AppText>
                        <View style={[styles.metaDot, { backgroundColor: colors.tertiary }]} />
                        <AppText variant="bodySmall" muted>{lesson.durationMinutes} min</AppText>
                      </View>
                      <AppText variant="bodySmall" muted>{lesson.recommendationReason}</AppText>

                      {available ? (
                        <View style={styles.availability}>
                          <View style={[styles.availabilityDot, { backgroundColor: colors.success }]} />
                          <AppText variant="caption" style={{ color: colors.success, fontWeight: '600' }}>PREVIEW AVAILABLE</AppText>
                        </View>
                      ) : (
                        <View style={styles.availability}>
                          <Ionicons name="lock-closed-outline" size={13} color={colors.tertiary} />
                          <AppText variant="caption" muted>CONTENT NOT INCLUDED IN PREVIEW</AppText>
                        </View>
                      )}

                      {available ? (
                        <PrimaryButton
                          size="compact"
                          variant="secondary"
                          label="Open sample lesson"
                          onPress={() => router.push(`/lesson/${lesson.id}`)}
                        />
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
          </GlassCard>
        </View>
      ))}

      <PrimaryButton label="View plan overview" onPress={() => router.push('/plan')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  weekSection: { gap: spacing.md },
  weekHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  weekNumber: { width: 44, height: 44, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  weekCopy: { flex: 1, gap: spacing.xs },
  weekCard: { gap: spacing.section },
  lessonList: { gap: spacing.md },
  lessonRow: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.md },
  timelineRail: { width: 30, alignItems: 'center', position: 'relative' },
  connector: { position: 'absolute', top: 29, bottom: -spacing.md, width: 2, borderRadius: radius.pill },
  lessonNode: { width: 28, height: 28, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  lessonCopy: { flex: 1, gap: spacing.xs, paddingBottom: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaDot: { width: 3, height: 3, borderRadius: radius.pill },
  availabilityDot: { width: 6, height: 6, borderRadius: radius.pill },
  availability: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
