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

const captureStates = [
  {
    title: 'Permission explanation',
    description: 'A real speaking flow explains microphone use before requesting Android permission.',
    icon: 'shield-checkmark-outline' as const,
  },
  {
    title: 'Permission denied',
    description: 'If access is declined, explain how to continue without speaking or review the device permission later.',
    icon: 'mic-off-outline' as const,
  },
  {
    title: 'Permission granted',
    description: 'The app may prepare the on-device speaking task after permission is granted. No system prompt is opened in this visual demo.',
    icon: 'checkmark-circle-outline' as const,
  },
  {
    title: 'Ready to begin',
    description: 'The learner explicitly starts only after the permission and task instructions are clear. No microphone prompt appears here.',
    icon: 'mic-outline' as const,
  },
  {
    title: 'Listening state',
    description: 'This is a simulated listening-state layout. The microphone remains off and no recording buffer is created.',
    icon: 'radio-outline' as const,
  },
  {
    title: 'Endpointing',
    description: 'A real capture flow waits for the learner to finish the phrase or tap to finish. No audio is captured here.',
    icon: 'hourglass-outline' as const,
  },
  {
    title: 'Transcription complete',
    description: 'A real on-device speech engine would return recognized words, timestamps and confidence after the utterance ends. This preview generates none.',
    icon: 'text-outline' as const,
  },
  {
    title: 'Recognition unclear',
    description: 'When recognition confidence is low, ask the learner to repeat. Recognition uncertainty is not a pronunciation mistake.',
    icon: 'help-circle-outline' as const,
  },
  {
    title: 'Result unavailable',
    description: 'No word-level result is available because no audio or speech evidence was captured.',
    icon: 'alert-circle-outline' as const,
  },
];

const wordFeedbackStates = [
  {
    title: 'Awaiting speech evidence',
    description: 'No recognized word, word timestamp or confidence value is available in this preview. Nothing is marked right or wrong.',
  },
  {
    title: 'Understood clearly',
    description: 'This state is used only when the recognized word and timing provide sufficient evidence that the expected word was understood. It is not shown as a real learner result here.',
  },
  {
    title: 'Try this word again',
    description: 'A single expected word may be highlighted for another attempt when reliable word-level evidence supports it. No accent conformity or numeric score is used.',
  },
  {
    title: 'Recognition was unclear',
    description: 'Low recognition confidence means the system is uncertain. Ask for a repeat instead of labelling the word incorrectly pronounced.',
  },
  {
    title: 'Accepted pronunciation variant',
    description: 'A common Indian English variant can be accepted only when it is included in a teacher-reviewed, versioned variant list. This preview does not invent or display a specific unreviewed variant.',
  },
  {
    title: 'Practise this phrase',
    description: 'The learner can repeat the complete phrase and compare the next reliable word-level result. Phrase practice is not a phoneme-level diagnosis.',
  },
];

export default function PronunciationPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [showGuide, setShowGuide] = useState(false);
  const [showCaptureWalkthrough, setShowCaptureWalkthrough] = useState(false);
  const [showFeedbackWalkthrough, setShowFeedbackWalkthrough] = useState(false);
  const [captureStage, setCaptureStage] = useState(0);
  const [feedbackStage, setFeedbackStage] = useState(0);
  const phraseScenario = getPracticeScenarioPreview('role-play', 'ask-for-directions');
  const phrase = phraseScenario?.sampleLearnerReply ?? 'Could you help me, please?';
  const words = phrase.replace(/[?.!,]/g, '').split(/\s+/).filter(Boolean);
  const currentCaptureState = captureStates[captureStage];
  const currentFeedbackState = wordFeedbackStates[feedbackStage];

  return (
    <Screen testID="pronunciation-practice">
      <PrimaryButton size="compact" label="Back to Practice" variant="ghost" onPress={() => router.replace('/(tabs)/practice')} accessibilityLabel="Return to Practice" />
      <ScreenHeader
        eyebrow="LANGUAGE SKILLS"
        title="Pronunciation"
        description="Focus on being understood. SpeakBuddy is not here to remove your natural accent."
        trailing={<View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}><Ionicons name="mic-outline" size={14} color={colors.violet} /><AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>PREVIEW</AppText></View>}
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
        <AppText variant="caption" muted>Expected words are shown for practice. Word highlighting requires validated timestamps from on-device recognition.</AppText>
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
        <SectionHeader title="Word-level feedback preview" description="Expected and recognized words stay separate; no result appears without speech evidence." />
        <GlassCard style={styles.feedbackCard}>
          <View style={styles.feedbackHeader}>
            <AppText variant="bodyLarge">Word comparison</AppText>
            <AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>NOT MEASURED</AppText>
          </View>
          {words.map((word, index) => (
            <View key={word + index} style={[styles.wordResult, { borderTopColor: colors.border }]}>
              <View style={styles.wordComparison}>
                <View style={styles.wordColumn}>
                  <AppText variant="caption" muted>EXPECTED WORD {index + 1}</AppText>
                  <AppText variant="bodySmall">{word}</AppText>
                </View>
                <View style={styles.wordColumn}>
                  <AppText variant="caption" muted>RECOGNIZED WORD</AppText>
                  <AppText variant="bodySmall" muted>Not available</AppText>
                </View>
              </View>
              <View style={[styles.uncertainPill, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name="remove-circle-outline" size={14} color={colors.tertiary} />
                <AppText variant="caption" muted>Confidence unavailable</AppText>
              </View>
            </View>
          ))}
          <StatePanel state="notice" title="No pronunciation score is available" description="A result appears only after on-device recognition returns reliable words, timestamps and confidence. No accent score or phoneme-level result is estimated." />
          <PrimaryButton variant="secondary" label="Preview word-level feedback states" onPress={() => { setFeedbackStage(0); setShowFeedbackWalkthrough(true); }} />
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
        <AppText variant="caption" muted>Pronunciation feedback is not a test of whether you sound like one preferred accent. Accepted variants must be explicitly reviewed and maintained.</AppText>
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
          <AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>NO AUDIO CAPTURE</AppText>
        </View>
        <GlassCard variant="raised" style={styles.guideCard}>
          <Ionicons name={currentCaptureState.icon} size={28} color={colors.violet} />
          <AppText variant="h3">{currentCaptureState.title}</AppText>
          <AppText variant="bodySmall" muted>{currentCaptureState.description}</AppText>
        </GlassCard>
        <ProgressBar value={(captureStage / (captureStates.length - 1)) * 100} label="Visual speaking state" showValue={false} />
        {captureStage === 1 ? (
          <PrimaryButton label="Preview permission granted" onPress={() => setCaptureStage(2)} />
        ) : captureStage === 7 ? (
          <PrimaryButton label="Retry this phrase" onPress={() => setCaptureStage(4)} />
        ) : (
          <PrimaryButton
            label={captureStage === captureStates.length - 1 ? 'Restart walkthrough' : 'Next speaking state'}
            onPress={() => setCaptureStage((value) => value >= captureStates.length - 1 ? 0 : value + 1)}
          />
        )}
        <PrimaryButton variant="secondary" label="Close walkthrough" onPress={() => setShowCaptureWalkthrough(false)} />
      </AppBottomSheet>

      <AppBottomSheet
        visible={showFeedbackWalkthrough}
        title="Word-level feedback states"
        description="Illustrative presentation states · no speech result is generated"
        onClose={() => setShowFeedbackWalkthrough(false)}
      >
        <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="eye-outline" size={14} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>ILLUSTRATIVE ONLY</AppText>
        </View>
        <GlassCard variant="raised" style={styles.guideCard}>
          <AppText variant="caption" muted>FEEDBACK STATE {feedbackStage + 1} OF {wordFeedbackStates.length}</AppText>
          <AppText variant="h3">{currentFeedbackState.title}</AppText>
          <AppText variant="bodySmall" muted>{currentFeedbackState.description}</AppText>
        </GlassCard>
        <ProgressBar value={(feedbackStage / (wordFeedbackStates.length - 1)) * 100} label="Word-level feedback state" showValue={false} />
        <PrimaryButton
          label={feedbackStage === wordFeedbackStates.length - 1 ? 'Restart feedback states' : 'Next feedback state'}
          onPress={() => setFeedbackStage((value) => value >= wordFeedbackStates.length - 1 ? 0 : value + 1)}
        />
        <PrimaryButton variant="secondary" label="Close feedback walkthrough" onPress={() => setShowFeedbackWalkthrough(false)} />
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
  wordResult: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm, gap: spacing.sm },
  wordComparison: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  wordColumn: { flex: 1, minWidth: 110, gap: spacing.xs },
  uncertainPill: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  principleCard: { gap: spacing.md },
  noteHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  guideCard: { gap: spacing.md },
  evidenceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  evidenceCopy: { flex: 1, gap: spacing.xs },
  footer: { gap: spacing.sm },
});
