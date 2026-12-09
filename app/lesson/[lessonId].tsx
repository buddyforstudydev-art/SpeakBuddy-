import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLessonPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LessonDetailScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const lesson = getLessonPreview(lessonId);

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
      <PrimaryButton label="Back" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back" />
      <ScreenHeader
        eyebrow="LESSON DETAILS · DEMO PREVIEW"
        title={lesson.title}
        description={lesson.objective}
      />

      <GlassCard variant="raised" style={styles.overviewCard}>
        <View style={styles.metadata}>
          <View style={styles.metaPill}>
            <Ionicons name="time-outline" size={16} color={colors.gold} />
            <AppText variant="bodySmall">{lesson.durationMinutes} min sample</AppText>
          </View>
          <View style={styles.metaPill}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.violet} />
            <AppText variant="bodySmall">{lesson.activities.length} activities</AppText>
          </View>
        </View>

        <View style={styles.objectiveBlock}>
          <AppText variant="caption" muted>LESSON OBJECTIVE</AppText>
          <AppText variant="h3">{lesson.objective}</AppText>
        </View>

        <View style={styles.skillBlock}>
          <Ionicons name="bulb-outline" size={18} color={colors.gold} />
          <View style={styles.skillCopy}>
            <AppText variant="caption" muted>SKILL FOCUS</AppText>
            <AppText>{lesson.skill}</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>{lesson.recommendationReason}</AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Language inside this mission"
          description="Learn the words and pattern, notice useful phrases, then use them in your speaking task."
        />
        <GlassCard variant="soft" style={styles.languageFocusCard}>
          <View style={styles.focusBlock}>
            <AppText variant="caption" muted>VOCABULARY IN CONTEXT</AppText>
            {lesson.languageFocus.vocabulary.map((item) => (
              <View key={item.term} style={styles.vocabularyRow}>
                <View style={styles.vocabularyCopy}>
                  <AppText variant="bodyLarge" style={{ fontWeight: '700' }}>{item.term}</AppText>
                  <AppText variant="caption" muted>{item.meaning}</AppText>
                </View>
                <View style={styles.exampleCopy}>
                  <AppText variant="bodySmall">{item.example}</AppText>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.focusBlock}>
            <AppText variant="caption" muted>GRAMMAR IN USE</AppText>
            <AppText variant="h3">{lesson.languageFocus.grammar.pattern}</AppText>
            <AppText variant="bodySmall" muted>{lesson.languageFocus.grammar.explanation}</AppText>
            {lesson.languageFocus.grammar.examples.map((example) => (
              <View key={example} style={[styles.examplePhrase, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="bodySmall">{example}</AppText>
              </View>
            ))}
          </View>

          <View style={styles.focusBlock}>
            <AppText variant="caption" muted>USEFUL PHRASES</AppText>
            {lesson.languageFocus.usefulPhrases.map((item) => (
              <View key={item.phrase} style={styles.phraseRow}>
                <AppText variant="bodyLarge" style={{ fontWeight: '700' }}>{item.phrase}</AppText>
                <AppText variant="caption" muted>{item.purpose}</AppText>
              </View>
            ))}
          </View>

          <View style={styles.speakingMission}>
            <Ionicons name="mic-outline" size={19} color={colors.violet} />
            <View style={styles.speakingMissionCopy}>
              <AppText variant="caption" muted>SPEAKING MISSION</AppText>
              <AppText variant="bodyLarge">{lesson.languageFocus.speakingChallenge.prompt}</AppText>
              <AppText variant="caption" muted>
                Sentence starters: {lesson.languageFocus.speakingChallenge.sentenceStarters.join('  ·  ')}
              </AppText>
            </View>
          </View>
        </GlassCard>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Your sample lesson"
          description="Six activity patterns, presented as a text-only preview."
        />
        <GlassCard>
          {lesson.activities.map((activity, index) => (
            <View key={activity.id} style={styles.activityRow}>
              <View style={[styles.activityNumber, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
                <AppText variant="caption">{String(index + 1).padStart(2, '0')}</AppText>
              </View>
              <View style={styles.activityCopy}>
                <AppText variant="h3">{activity.title}</AppText>
                <AppText variant="caption" muted>{activity.type.replaceAll('-', ' ')}</AppText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.tertiary} />
            </View>
          ))}
        </GlassCard>
      </View>

      <GlassCard variant="soft" style={styles.previewNote}>
        <Ionicons name="information-circle-outline" size={20} color={colors.info} />
        <View style={styles.noteCopy}>
          <AppText variant="h3">Preview boundaries</AppText>
          <AppText variant="bodySmall" muted>No microphone, audio playback, speech scoring or AI responses are connected. Your sample answers stay temporary.</AppText>
        </View>
      </GlassCard>

      <PrimaryButton size="large" label="Open connected Language World mission" onPress={() => router.push('/language/mission/meet-someone-new')} />
      <PrimaryButton variant="secondary" size="large" label="Start sample lesson" onPress={() => router.push(`/lesson/player/${lesson.id}`)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  overviewCard: { gap: spacing.section, padding: spacing.xl },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metaPill: { minHeight: 36, borderRadius: radius.pill, backgroundColor: 'rgba(230,199,122,0.10)', paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  objectiveBlock: { gap: spacing.xs },
  skillBlock: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  skillCopy: { flex: 1, gap: 2 },
  section: { gap: spacing.md },
  languageFocusCard: { gap: spacing.section },
  focusBlock: { gap: spacing.sm },
  vocabularyRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(127,127,127,0.24)', paddingVertical: spacing.xs },
  vocabularyCopy: { flex: 1, minWidth: 112, gap: 2 },
  exampleCopy: { flex: 1, minWidth: 132, borderRadius: radius.sm, padding: spacing.sm, backgroundColor: 'rgba(127,127,127,0.08)' },
  examplePhrase: { borderRadius: radius.sm, padding: spacing.sm },
  phraseRow: { gap: 2, paddingVertical: spacing.xs },
  speakingMission: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, borderRadius: radius.md, padding: spacing.md, backgroundColor: 'rgba(127,127,127,0.08)' },
  speakingMissionCopy: { flex: 1, gap: spacing.xs },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  activityNumber: { width: 34, height: 34, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  activityCopy: { flex: 1, gap: 2 },
  previewNote: { flexDirection: 'row', alignItems: 'flex-start' },
  noteCopy: { flex: 1, gap: spacing.xs },
});
