import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreview } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const evidenceNeeds = [
  { id: 'recognition', title: 'Approved word recognition', description: 'A speech model reviewed for supported device tiers and English varieties.' },
  { id: 'timestamps', title: 'Reliable word timing', description: 'Word-level timestamps and confidence checks before feedback is shown.' },
  { id: 'calibration', title: 'Careful feedback rules', description: 'Accepted Indian English variants and conservative handling of uncertain results.' },
];

export default function PronunciationPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [showGuide, setShowGuide] = useState(false);
  const [showCaptureWalkthrough, setShowCaptureWalkthrough] = useState(false);
  const [captureStage, setCaptureStage] = useState(0);
  const phraseScenario = getPracticeScenarioPreview('role-play', 'ask-for-directions');
  const phrase = phraseScenario?.sampleLearnerReply ?? 'Could you help me, please?';
  const words = phrase.replace(/[?.!,]/g, '').split(/\s+/).filter(Boolean);

  return (
    <Screen testID="pronunciation-practice">
      <PrimaryButton size="compact" label="Back to Practice" variant="ghost" onPress={() => router.replace('/(tabs)/practice')} accessibilityLabel="Return to Practice" />
      <ScreenHeader
        eyebrow="LANGUAGE SKILLS"
        title="Pronunciation"
        description="Focus on being understood. SpeakBuddy is not here to remove your natural accent."
        trailing={<View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}><Ionicons name="mic-outline" size={14} color={colors.violet} /><AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText></View>}
      />

      <GlassCard variant="raised" style={styles.phraseCard}>
        <View style={styles.phraseHeader}>
          <View style={styles.phraseCopy}>
            <AppText variant="caption" muted>PHRASE TO PRACTISE</AppText>
            <AppText variant="h2">{phrase}</AppText>
            <AppText variant="bodySmall" muted>Authored sample phrase · Everyday conversation</AppText>
          </View>
          <View style={[styles.phraseIcon, { backgroundColor: colors.glassStrong }]}><Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.violet} /></View>
        </View>
        <View style={styles.wordChips}>
          {words.map((word, index) => <View key={word + index} style={[styles.wordChip, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}><AppText variant="bodySmall">{word}</AppText></View>)}
        </View>
        <AppText variant="caption" muted>Word highlighting will use validated timestamps when speech recognition is available.</AppText>
      </GlassCard>

      <GlassCard variant="soft" style={styles.recorderCard}>
        <View style={styles.recorderTop}>
          <View style={styles.recorderCopy}>
            <AppText variant="h3">Your speaking attempt</AppText>
            <AppText variant="bodySmall" muted>Microphone capture is not connected in this build.</AppText>
          </View>
          <View style={[styles.notReadyTag, { backgroundColor: colors.glassStrong }]}><Ionicons name="lock-closed-outline" size={13} color={colors.tertiary} /><AppText variant="caption" muted>UNAVAILABLE</AppText></View>
        </View>
        <View accessible accessibilityRole="image" style={styles.waveform} accessibilityLabel="Microphone waveform inactive">
          {Array.from({ length: 25 }, (_, index) => <View key={index} style={[styles.waveBar, { height: [10, 18, 27, 14, 33, 19, 12][index % 7], backgroundColor: colors.border }]} />)}
        </View>
        <PrimaryButton label="Start speaking" disabled onPress={() => undefined} />
        <PrimaryButton variant="secondary" label="Preview speaking states" onPress={() => { setCaptureStage(0); setShowCaptureWalkthrough(true); }} />
        <AppText variant="caption" muted style={styles.centerText}>The record control is shown for layout only. This preview does not request microphone permission or capture audio.</AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader title="Feedback preview" description="This is the result layout, not a real speaking evaluation." />
        <GlassCard style={styles.feedbackCard}>
          <View style={styles.feedbackHeader}>
            <AppText variant="bodyLarge">Word-level clarity</AppText>
            <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>NOT MEASURED</AppText>
          </View>
          {words.map((word, index) => <View key={word + index} style={[styles.wordResult, { borderTopColor: colors.border }]}><AppText variant="bodySmall">{word}</AppText><View style={[styles.uncertainPill, { backgroundColor: colors.glassStrong }]}><Ionicons name="remove-circle-outline" size={14} color={colors.tertiary} /><AppText variant="caption" muted>Awaiting speech evidence</AppText></View></View>)}
          <StatePanel state="notice" title="No pronunciation score is available" description="A result will appear only after the app can recognize words reliably and apply reviewed feedback rules. No accent score is estimated." />
        </GlassCard>
      </View>

      <GlassCard style={styles.principleCard}>
        <View style={styles.noteHeading}><Ionicons name="heart-outline" size={20} color={colors.info} /><AppText variant="h3">Clarity, not accent removal</AppText></View>
        <AppText variant="bodySmall" muted>English has many valid accents. Future feedback will focus on intelligibility and reliable evidence, not copying one accent.</AppText>
        <PrimaryButton variant="secondary" label="How feedback works" onPress={() => setShowGuide(true)} />
      </GlassCard>

      <AppBottomSheet visible={showGuide} title="How pronunciation feedback works" description="Results must be supported by reliable speech evidence." onClose={() => setShowGuide(false)}>
        <GlassCard variant="soft" style={styles.guideCard}>
          {evidenceNeeds.map((item) => <View key={item.id} style={styles.evidenceRow}><Ionicons name="shield-checkmark-outline" size={19} color={colors.info} /><View style={styles.evidenceCopy}><AppText variant="bodyLarge">{item.title}</AppText><AppText variant="bodySmall" muted>{item.description}</AppText></View></View>)}
        </GlassCard>
        <AppText variant="caption" muted>Pronunciation feedback is not a test of whether you sound like one preferred accent. Accepted language varieties must be respected.</AppText>
        <PrimaryButton label="Understood" onPress={() => setShowGuide(false)} />
      </AppBottomSheet>

      <AppBottomSheet
        visible={showCaptureWalkthrough}
        title="Speaking attempt states"
        description="Visual walkthrough · microphone is not requested"
        onClose={() => setShowCaptureWalkthrough(false)}
      >
        <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="eye-outline" size={14} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>NO AUDIO CAPTURE</AppText>
        </View>
        <GlassCard variant="raised" style={styles.guideCard}>
          <Ionicons name={['shield-checkmark-outline', 'mic-outline', 'radio-outline', 'text-outline', 'alert-circle-outline'][captureStage] as keyof typeof Ionicons.glyphMap} size={28} color={colors.violet} />
          <AppText variant="h3">{['Permission explanation', 'Ready to begin', 'Listening state', 'Transcription state', 'Result unavailable'][captureStage]}</AppText>
          <AppText variant="bodySmall" muted>{[
            'A real speaking flow explains microphone use before requesting Android permission.',
            'The learner explicitly starts only after permission is granted. No system permission prompt appears in this visual demo.',
            'This is a simulated listening-state layout. The microphone remains off and no recording buffer is created.',
            'A real speech engine would produce a transcript and confidence value. This screen generates neither.',
            'No pronunciation result is available because no audio or speech evidence was captured.',
          ][captureStage]}</AppText>
        </GlassCard>
        <ProgressBar value={captureStage * 25} label="Visual speaking state" showValue={false} />
        <PrimaryButton
          label={captureStage === 4 ? 'Restart walkthrough' : 'Next speaking state'}
          onPress={() => setCaptureStage((value) => value >= 4 ? 0 : value + 1)}
        />
        <PrimaryButton variant="secondary" label="Close walkthrough" onPress={() => setShowCaptureWalkthrough(false)} />
      </AppBottomSheet>

      <View style={styles.footer}>
        <PrimaryButton label="Explore sample words" onPress={() => router.replace('/(tabs)/words')} />
        <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  phraseCard: { gap: spacing.md, padding: spacing.xl },
  phraseHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  phraseCopy: { flex: 1, gap: spacing.xs },
  phraseIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  wordChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  wordChip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  recorderCard: { gap: spacing.md, padding: spacing.xl },
  recorderTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  recorderCopy: { flex: 1, gap: spacing.xs },
  notReadyTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  waveform: { height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 3 },
  waveBar: { width: 4, borderRadius: radius.pill },
  centerText: { textAlign: 'center' },
  section: { gap: spacing.md },
  feedbackCard: { gap: spacing.md },
  feedbackHeader: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  wordResult: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
  uncertainPill: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  principleCard: { gap: spacing.md },
  noteHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  guideCard: { gap: spacing.md },
  evidenceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  evidenceCopy: { flex: 1, gap: spacing.xs },
  footer: { gap: spacing.sm },
});