import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageMission } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function MissionSpeakingScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mission = getLanguageMission(missionId);

  if (!mission) return <Screen><StatePanel state="empty" title="Speaking mission unavailable" description="No speaking task is installed for this mission." actionLabel="Browse worlds" onAction={() => router.replace('/language')} /></Screen>;

  return (
    <Screen testID="mission-speaking">
      <PrimaryButton size="compact" label="Back to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      <ScreenHeader eyebrow="SPEAKING · APPLY THE LANGUAGE" title="Make it your conversation." description="Use the words, grammar and phrases from this mission to communicate something real." />
      <GlassCard variant="raised" style={styles.goalCard}>
        <View style={styles.goalHeading}>
          <View style={[styles.icon, { backgroundColor: colors.glassStrong }]}><Ionicons name="mic-outline" size={22} color={colors.violet} /></View>
          <View style={styles.goalCopy}>
            <AppText variant="caption" muted>YOUR COMMUNICATIVE TASK</AppText>
            <AppText variant="h3">{mission.speakingPrompt}</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>Try to include at least two target words and one useful phrase. Focus on sharing meaning, not sounding like a particular accent.</AppText>
      </GlassCard>
      <View style={styles.section}>
        <AppText variant="h3">Sentence starters</AppText>
        <GlassCard style={styles.starters}>
          {mission.sentenceStarters.map((starter) => (
            <View key={starter} style={[styles.starter, { backgroundColor: colors.glassStrong }]}>
              <AppText variant="bodyLarge">{starter}</AppText>
            </View>
          ))}
        </GlassCard>
      </View>
      <View style={styles.section}>
        <AppText variant="h3">A simple speaking checklist</AppText>
        {[
          'Say your name clearly.',
          'Share where you are from.',
          'Add one thing you study or enjoy.',
          'Finish with a friendly phrase.',
        ].map((item, index) => (
          <View key={item} style={styles.checkRow}>
            <View style={[styles.checkNumber, { backgroundColor: colors.glassStrong }]}><AppText variant="caption">{index + 1}</AppText></View>
            <AppText style={styles.checkCopy}>{item}</AppText>
          </View>
        ))}
      </View>
      <GlassCard variant="soft" style={styles.privacy}>
        <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
        <View style={styles.privacyCopy}>
          <AppText variant="h3">Voice practice is not connected here</AppText>
          <AppText variant="bodySmall" muted>This route is a speaking brief only. It does not request microphone permission, record audio, transcribe speech or create an assessed speaking result.</AppText>
        </View>
      </GlassCard>
      <PrimaryButton size="large" label="Recall the mission words" onPress={() => router.push('/language/mission/' + mission.id + '/retrieval')} />
      <PrimaryButton variant="secondary" label="Open the text-based guided lesson preview" onPress={() => router.push('/lesson/player/' + mission.lessonId)} />
      <AppText variant="caption" muted style={styles.disclaimer}>This rehearsal does not write a completion, mastery or streak record.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  goalCard: { gap: spacing.md },
  goalHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  icon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  goalCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.sm },
  starters: { gap: spacing.sm },
  starter: { borderRadius: radius.md, padding: spacing.md },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkNumber: { width: 30, height: 30, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  checkCopy: { flex: 1 },
  privacy: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  privacyCopy: { flex: 1, gap: spacing.xs },
  disclaimer: { textAlign: 'center' },
});
