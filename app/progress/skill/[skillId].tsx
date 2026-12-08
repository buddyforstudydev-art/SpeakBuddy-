import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getSkillEvidenceStatusPreview } from '@/application/progressPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const skillEvidence: Record<string, string[]> = {
  speaking: ['Completed speaking activities with an approved speech-evidence contract.', 'Reliable speech recognition and transcript confidence.', 'Validated practice attempts across separate sessions.'],
  listening: ['Reviewed audio content with a verified transcript.', 'Completed listening activities using approved audio assets.', 'Evidence that distinguishes listening from reading a transcript.'],
  vocabulary: ['Reviewed vocabulary content from an approved word catalogue.', 'Repeated independent retrieval in more than one learning context.', 'A reviewed retention policy before a word is marked mastered.'],
  pronunciation: ['Approved speech recognition and word-level timing.', 'Accepted pronunciation variants and confidence checks.', 'Calibrated feedback focused on intelligibility, not accent imitation.'],
  grammar: ['Completed grammar activities from reviewed content.', 'Validated responses across more than one sentence pattern.', 'Feedback tied to the specific grammar concept practised.'],
  fluency: ['Multiple spoken attempts across separate sessions.', 'Evidence about pacing, pauses and connected speech.', 'Enough context to avoid estimating fluency from one short answer.'],
  interaction: ['Relevant responses across multi-turn conversations.', 'Evidence of turn-taking, asking questions and maintaining an exchange.', 'Role-play or dialogue attempts with reviewed interaction criteria.'],
  discourse: ['Extended explanations, opinions or storytelling tasks.', 'Evidence that ideas are organised and information is connected.', 'Reviewed descriptors for coherence and discourse structure.'],
};

const practiceRoute: Record<string, string> = {
  speaking: '/practice/free-talk',
  listening: '/practice/listening',
  vocabulary: '/words/review',
  pronunciation: '/practice/pronunciation',
  grammar: '/practice/grammar',
  fluency: '/practice/free-talk',
  interaction: '/practice/role-play',
  discourse: '/practice/group-discussion',
};

export default function SkillDetailScreen() {
  const { skillId } = useLocalSearchParams<{ skillId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const [showGuide, setShowGuide] = useState(false);
  const skill = getSkillEvidenceStatusPreview(skillId);

  if (!skill) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This skill is unavailable"
          description="The selected skill does not exist in the current skill registry."
          actionLabel="Back to Progress"
          onAction={() => router.replace('/(tabs)/progress')}
        />
      </Screen>
    );
  }

  const evidence = skillEvidence[skill.id] ?? skillEvidence.speaking;
  const route = practiceRoute[skill.id] ?? '/(tabs)/practice';

  return (
    <Screen testID="progress-skill-detail">
      <PrimaryButton label="Back to Progress" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Progress" />
      <ScreenHeader eyebrow="SKILL DETAIL · EVIDENCE STATUS" title={skill.name} description={skill.description} />

      <GlassCard variant="raised" style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={[styles.statusIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="analytics-outline" size={24} color={colors.gold} />
          </View>
          <View style={styles.heroCopy}>
            <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>NOT YET MEASURED</AppText>
            <AppText variant="h3">{'Your ' + skill.name.toLocaleLowerCase()} insight is not ready yet.</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>No skill percentage, level or mastery estimate has been calculated in this build.</AppText>
        <View style={[styles.metricRow, { borderTopColor: colors.border }]}>
          <View style={styles.metric}>
            <AppText variant="h2">—</AppText>
            <AppText variant="caption" muted>SKILL SCORE</AppText>
          </View>
          <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
          <View style={styles.metric}>
            <AppText variant="h2">—</AppText>
            <AppText variant="caption" muted>WEEKLY CHANGE</AppText>
          </View>
          <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
          <View style={styles.metric}>
            <AppText variant="h2">—</AppText>
            <AppText variant="caption" muted>MASTERY</AppText>
          </View>
        </View>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader title="What this skill covers" description="The learning areas behind this skill." />
        <GlassCard style={styles.contentCard}>
          <AppText variant="bodyLarge">{skill.description}</AppText>
          <AppText variant="caption" muted>Skill information is explanatory, not a learner assessment.</AppText>
        </GlassCard>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Evidence needed for an insight" description="A progress view will appear only when the relevant evidence is available." />
        <GlassCard style={styles.contentCard}>
          {evidence.map((item, index) => (
            <View key={item} style={styles.evidenceRow}>
              <View style={[styles.evidenceNumber, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>{'0' + (index + 1)}</AppText>
              </View>
              <AppText variant="bodySmall" style={styles.evidenceCopy}>{item}</AppText>
            </View>
          ))}
        </GlassCard>
      </View>

      <GlassCard variant="soft" style={styles.nextCard}>
        <View style={styles.nextHeading}>
          <Ionicons name="compass-outline" size={20} color={colors.violet} />
          <AppText variant="h3">Your next step</AppText>
        </View>
        <AppText variant="bodySmall" muted>Explore the relevant sample activity. It demonstrates the interface but will not create verified skill evidence.</AppText>
        <PrimaryButton label="Explore this practice area" onPress={() => router.push(route as never)} />
        <PrimaryButton variant="secondary" label="How skill insights work" onPress={() => setShowGuide(true)} />
      </GlassCard>

      <AppBottomSheet visible={showGuide} title="How skill insights work" description="SpeakBuddy should report only what it can support with relevant evidence." onClose={() => setShowGuide(false)}>
        <GlassCard variant="soft" style={styles.contentCard}>
          <AppText variant="h3">Evidence before estimates</AppText>
          <AppText variant="bodySmall" muted>A skill insight needs relevant completed activities and validated learning evidence. Starting an app, opening a screen or exploring a scripted sample does not prove English proficiency.</AppText>
          <AppText variant="bodySmall" muted>Scores, trends and mastery stay unavailable until their measurement rules and evidence sources are connected and reviewed.</AppText>
        </GlassCard>
        <PrimaryButton label="Got it" onPress={() => setShowGuide(false)} />
      </AppBottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { gap: spacing.md, padding: spacing.xl },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  statusIcon: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1, gap: spacing.xs },
  metricRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md, flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  metric: { flex: 1, alignItems: 'center', gap: spacing.xs },
  metricDivider: { width: StyleSheet.hairlineWidth },
  section: { gap: spacing.md },
  contentCard: { gap: spacing.md },
  evidenceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  evidenceNumber: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  evidenceCopy: { flex: 1, paddingTop: spacing.xs },
  nextCard: { gap: spacing.md },
  nextHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});