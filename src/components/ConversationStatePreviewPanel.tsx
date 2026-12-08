import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppBottomSheet } from '@/components/AppBottomSheet';
import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export type ConversationPreviewPhase =
  | 'ready' | 'permission-prompt' | 'permission-denied' | 'no-input'
  | 'listening' | 'endpointing' | 'transcribing' | 'low-confidence'
  | 'tutor-thinking' | 'tutor-speaking' | 'interrupted'
  | 'model-unavailable' | 'low-memory' | 'thermal-limit' | 'scripted-fallback';

type Props = Readonly<{ sampleCaption: string }>;

const stateDetails: Record<ConversationPreviewPhase, { label: string; description: string; icon: keyof typeof Ionicons.glyphMap }> = {
  ready: { label: 'Ready for your turn', description: 'The session is ready. No microphone has been opened.', icon: 'chatbubble-ellipses-outline' },
  'permission-prompt': { label: 'Microphone permission', description: 'Permission education preview only. No Android permission dialog is opened.', icon: 'mic-outline' },
  'permission-denied': { label: 'Microphone not allowed', description: 'Continue with a text-only prompt or review permission guidance.', icon: 'mic-off-outline' },
  'no-input': { label: 'No speech detected', description: 'No learner input was captured. Offer a calm retry; do not treat silence as a language error.', icon: 'volume-mute-outline' },
  listening: { label: 'Listening', description: 'Illustrative microphone-active state. No recording or speech capture runs in this preview.', icon: 'ear-outline' },
  endpointing: { label: 'Finishing your turn', description: 'Waiting for the learner to finish speaking or tap to finish.', icon: 'hourglass-outline' },
  transcribing: { label: 'Preparing transcript', description: 'The transcript is shown after the utterance ends, not as live captions in the MVP.', icon: 'document-text-outline' },
  'low-confidence': { label: 'Could you repeat that?', description: 'Recognition uncertainty is not a learner mistake. Ask for a repeat without corrective feedback.', icon: 'help-circle-outline' },
  'tutor-thinking': { label: 'Buddy is thinking', description: 'Illustrative local tutor-processing state. No language model is running.', icon: 'sparkles-outline' },
  'tutor-speaking': { label: 'Buddy is speaking', description: 'A fixed caption is shown as a UI sample. No audio is generated or played.', icon: 'volume-high-outline' },
  interrupted: { label: 'Tutor turn interrupted', description: 'The interface returns control to the learner. Real barge-in requires a headset or verified echo cancellation.', icon: 'hand-left-outline' },
  'model-unavailable': { label: 'Tutor model unavailable', description: 'Offer a reviewed scripted fallback when the selected on-device model is unavailable.', icon: 'alert-circle-outline' },
  'low-memory': { label: 'Memory is running low', description: 'The memory governor should unload the tutor model and preserve session context safely.', icon: 'phone-portrait-outline' },
  'thermal-limit': { label: 'Device needs a short break', description: 'The device is too warm for the full model tier. Offer a lower-resource or scripted experience.', icon: 'thermometer-outline' },
  'scripted-fallback': { label: 'Scripted practice available', description: 'A reviewed, fixed line keeps the scenario usable without a live tutor model.', icon: 'book-outline' },
};

const stateGroups: Array<{ title: string; values: ConversationPreviewPhase[] }> = [
  { title: 'Session and microphone', values: ['ready', 'permission-prompt', 'permission-denied', 'no-input', 'listening', 'endpointing'] },
  { title: 'Speech and tutor turn', values: ['transcribing', 'low-confidence', 'tutor-thinking', 'tutor-speaking', 'interrupted'] },
  { title: 'Recovery and fallback', values: ['model-unavailable', 'low-memory', 'thermal-limit', 'scripted-fallback'] },
];

const journey: Array<{ phase: ConversationPreviewPhase; label: string }> = [
  { phase: 'listening', label: 'You speak' },
  { phase: 'endpointing', label: 'Finish turn' },
  { phase: 'transcribing', label: 'Transcript' },
  { phase: 'tutor-thinking', label: 'Buddy thinks' },
  { phase: 'tutor-speaking', label: 'Buddy replies' },
];

export function ConversationStatePreviewPanel({ sampleCaption }: Props) {
  const { colors } = useSpeakBuddyTheme();
  const [phase, setPhase] = useState<ConversationPreviewPhase>('ready');
  const [showStates, setShowStates] = useState(false);
  const [headsetConnected, setHeadsetConnected] = useState(false);
  const details = stateDetails[phase];
  const activeJourneyIndex = journey.findIndex((item) => item.phase === phase);

  function advancePhase() {
    const next: Partial<Record<ConversationPreviewPhase, ConversationPreviewPhase>> = {
      'permission-prompt': 'listening',
      listening: 'endpointing',
      endpointing: 'transcribing',
      transcribing: 'tutor-thinking',
      'tutor-thinking': 'tutor-speaking',
      'tutor-speaking': 'ready',
      interrupted: 'listening',
      'scripted-fallback': 'tutor-speaking',
    };
    setPhase(next[phase] ?? 'ready');
  }

  return (
    <View style={styles.container} testID="conversation-state-preview">
      <GlassCard variant="soft" style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.stateIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name={details.icon} size={21} color={colors.violet} />
          </View>
          <View style={styles.headerCopy}>
            <AppText variant="caption" muted>VOICE TURN · PREVIEW STATE</AppText>
            <AppText variant="bodyLarge">{details.label}</AppText>
          </View>
          <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>DEMO</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>{details.description}</AppText>

        <View style={styles.journey} accessibilityRole="list" accessibilityLabel="Conversation turn sequence">
          {journey.map((item, index) => {
            const active = activeJourneyIndex >= index;
            return (
              <View key={item.phase} style={styles.journeyItem} accessibilityRole="text">
                <View style={[styles.journeyDot, { backgroundColor: active ? colors.violet : colors.border }]} />
                <AppText variant="caption" muted={!(phase === item.phase || active)}>{item.label}</AppText>
              </View>
            );
          })}
        </View>

        {phase === 'tutor-speaking' || phase === 'scripted-fallback' ? (
          <View style={[styles.captionCard, { backgroundColor: colors.raised, borderColor: colors.border }]}>
            <AppText variant="caption" muted>POST-UTTERANCE CAPTION · AUTHORED SAMPLE</AppText>
            <AppText>{sampleCaption}</AppText>
            <AppText variant="caption" muted>This is fixed preview text, not live speech or generated audio.</AppText>
          </View>
        ) : null}

        {phase === 'permission-prompt' ? (
          <View style={styles.actionStack}>
            <PrimaryButton size="compact" label="Preview permission granted" onPress={() => setPhase('listening')} />
            <PrimaryButton size="compact" variant="secondary" label="Preview permission denied" onPress={() => setPhase('permission-denied')} />
          </View>
        ) : null}
        {phase === 'permission-denied' ? (
          <PrimaryButton size="compact" label="Review permission again" onPress={() => setPhase('permission-prompt')} />
        ) : null}
        {phase === 'no-input' ? (
          <PrimaryButton size="compact" label="Try speaking again" onPress={() => setPhase('listening')} />
        ) : null}
        {phase === 'low-confidence' ? (
          <PrimaryButton size="compact" label="Repeat this turn" onPress={() => setPhase('listening')} />
        ) : null}
        {phase === 'model-unavailable' || phase === 'low-memory' || phase === 'thermal-limit' ? (
          <PrimaryButton size="compact" label="Continue with scripted fallback" onPress={() => setPhase('scripted-fallback')} />
        ) : null}
        {phase === 'interrupted' ? (
          <PrimaryButton size="compact" label="Return to your turn" onPress={advancePhase} />
        ) : null}
        {phase === 'listening' || phase === 'endpointing' || phase === 'transcribing' || phase === 'tutor-thinking' || phase === 'scripted-fallback' ? (
          <PrimaryButton size="compact" label={phase === 'listening' ? 'Finish speaking' : phase === 'endpointing' ? 'Show completed transcript' : phase === 'transcribing' ? 'Continue to Buddy' : phase === 'tutor-thinking' ? 'Preview Buddy reply' : 'Play fixed example turn'} onPress={advancePhase} />
        ) : null}
        {phase === 'tutor-speaking' ? (
          <View style={styles.actionStack}>
            <PrimaryButton size="compact" variant="secondary" label="Finish Buddy turn" onPress={advancePhase} />
            <PrimaryButton size="compact" label="Interrupt Buddy (headset preview)" onPress={() => setPhase('interrupted')} disabled={!headsetConnected} />
            {!headsetConnected ? <AppText variant="caption" muted>Half-duplex is active. Connect the headset in this preview to enable the interruption control.</AppText> : null}
          </View>
        ) : null}

        <View style={styles.controls}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: headsetConnected }}
            aria-checked={headsetConnected}
            onPress={() => setHeadsetConnected((value) => !value)}
            style={[styles.headsetToggle, { borderColor: headsetConnected ? colors.violet : colors.border, backgroundColor: colors.glassStrong }]}
          >
            <Ionicons name={headsetConnected ? 'headset' : 'headset-outline'} size={16} color={colors.violet} />
            <AppText variant="caption">Headset connected · {headsetConnected ? 'On' : 'Off'}</AppText>
          </Pressable>
          <PrimaryButton size="compact" variant="secondary" label="Explore voice states" onPress={() => setShowStates(true)} />
        </View>
      </GlassCard>

      <AppBottomSheet
        visible={showStates}
        title="Conversation state preview"
        description="Select a UI state to inspect. These controls never open the microphone, start a model or play audio."
        onClose={() => setShowStates(false)}
      >
        {stateGroups.map((group) => (
          <View key={group.title} style={styles.stateGroup}>
            <AppText variant="caption" muted>{group.title.toUpperCase()}</AppText>
            {group.values.map((value) => {
              const selected = phase === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={'Preview state: ' + stateDetails[value].label}
                  accessibilityState={{ selected }}
                  onPress={() => { setPhase(value); setShowStates(false); }}
                  style={[styles.stateOption, { borderColor: selected ? colors.violet : colors.border, backgroundColor: selected ? colors.glassStrong : colors.glass }]}
                >
                  <View style={[styles.stateOptionIcon, { backgroundColor: colors.raised }]}>
                    <Ionicons name={stateDetails[value].icon} size={17} color={colors.violet} />
                  </View>
                  <View style={styles.stateOptionCopy}>
                    <AppText variant="bodySmall">{stateDetails[value].label}</AppText>
                    <AppText variant="caption" muted>{stateDetails[value].description}</AppText>
                  </View>
                  {selected ? <Ionicons name="checkmark-circle" size={18} color={colors.violet} /> : <Ionicons name="chevron-forward" size={17} color={colors.tertiary} />}
                </Pressable>
              );
            })}
          </View>
        ))}
        <PrimaryButton label="Close state preview" variant="secondary" onPress={() => setShowStates(false)} />
      </AppBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  card: { gap: spacing.md, padding: spacing.card },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stateIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1, gap: 2 },
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  journey: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  journeyItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 28 },
  journeyDot: { width: 8, height: 8, borderRadius: radius.pill },
  captionCard: { gap: spacing.xs, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  actionStack: { gap: spacing.sm },
  controls: { gap: spacing.sm },
  headsetToggle: { minHeight: 42, borderWidth: 1, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  stateGroup: { gap: spacing.sm },
  stateOption: { minHeight: 62, borderWidth: 1, borderRadius: radius.md, padding: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stateOptionIcon: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  stateOptionCopy: { flex: 1, gap: 2 },
});
