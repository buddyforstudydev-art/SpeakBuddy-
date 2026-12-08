import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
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
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const plannedParts = [
  { id: 'conversation', number: '01', title: 'A short conversation', description: 'A focused everyday exchange with a clear listening goal.', icon: 'chatbubble-ellipses-outline' as const },
  { id: 'captions', number: '02', title: 'Readable captions', description: 'On-screen text aligned with the spoken lesson.', icon: 'reader-outline' as const },
  { id: 'replay', number: '03', title: 'Replay at your pace', description: 'Accessible replay and slower speech when the audio pack supports it.', icon: 'repeat-outline' as const },
];

const requirements = [
  'Reviewed audio with verified source and licence information.',
  'Captions and transcripts checked against the lesson audio.',
  'Offline playback with accessible replay and speech-rate controls.',
];

const playbackSpeeds = ['0.75×', '1.0×', '1.25×'] as const;

const playerStates = [
  {
    title: 'Preparing player',
    description: 'A real player checks that the verified offline audio file and its matching transcript are available.',
    icon: 'hourglass-outline' as const,
  },
  {
    title: 'Playing state',
    description: 'This demonstrates the visual playing state only. No sound is produced and no playback position advances.',
    icon: 'play-circle-outline' as const,
  },
  {
    title: 'Paused state',
    description: 'This demonstrates the paused layout. Audio remains unavailable and nothing is playing.',
    icon: 'pause-circle-outline' as const,
  },
  {
    title: 'Interrupted playback',
    description: 'The player can recover from an interrupted audio session. No interruption or audio system is active in this preview.',
    icon: 'alert-circle-outline' as const,
  },
  {
    title: 'Transcript unavailable',
    description: 'Captions remain unavailable until a transcript is verified against the exact lesson audio.',
    icon: 'document-text-outline' as const,
  },
  {
    title: 'Playback finished',
    description: 'This demonstrates the completed player state. No listening response or assessment is recorded.',
    icon: 'checkmark-circle-outline' as const,
  },
  {
    title: 'Audio file missing',
    description: 'The lesson stays locked and offers Pack Manager rather than fabricating audio or a transcript.',
    icon: 'cloud-offline-outline' as const,
  },
];

export default function ListeningPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [showReadiness, setShowReadiness] = useState(false);
  const [showTranscriptInfo, setShowTranscriptInfo] = useState(false);
  const [showPlayerWalkthrough, setShowPlayerWalkthrough] = useState(false);
  const [playerStage, setPlayerStage] = useState(0);
  const [selectedSpeed, setSelectedSpeed] = useState<(typeof playbackSpeeds)[number]>('1.0×');
  const currentPlayerState = playerStates[playerStage];

  return (
    <Screen testID="listening-practice">
      <PrimaryButton size="compact" label="Back to Practice" variant="ghost" onPress={() => router.replace('/(tabs)/practice')} accessibilityLabel="Return to Practice" />
      <ScreenHeader
        eyebrow="LANGUAGE SKILLS"
        title="Listening"
        description="Build confidence understanding spoken English in everyday situations."
        trailing={<View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}><Ionicons name="headset-outline" size={14} color={colors.violet} /><AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>COMING SOON</AppText></View>}
      />

      <GlassCard variant="raised" style={styles.playerCard}>
        <View style={styles.playerTop}>
          <View style={[styles.trackIcon, { backgroundColor: colors.glassStrong }]}><Ionicons name="headset-outline" size={24} color={colors.gold} /></View>
          <View style={styles.trackCopy}>
            <AppText variant="caption" muted>LISTENING SESSION</AppText>
            <AppText variant="h3">Everyday conversation</AppText>
            <AppText variant="bodySmall" muted>Audio pack not installed</AppText>
          </View>
          <View style={[styles.lockTag, { backgroundColor: colors.glassStrong }]}><Ionicons name="lock-closed-outline" size={13} color={colors.tertiary} /><AppText variant="caption" muted>LOCKED</AppText></View>
        </View>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel="Audio waveform unavailable because no audio file is installed"
          style={styles.waveform}
        >
          {Array.from({ length: 28 }, (_, index) => <View key={index} style={[styles.waveBar, { height: [12, 20, 28, 18, 34, 24, 14, 30][index % 8], backgroundColor: colors.border }]} />)}
        </View>
        <ProgressBar value={0} label="Audio position unavailable" showValue={false} height={5} />
        <View style={styles.timeRow}><AppText variant="caption" muted>--:--</AppText><AppText variant="caption" muted>Audio duration unavailable</AppText></View>
        <View style={styles.playerControls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Replay ten seconds" accessibilityState={{ disabled: true }} disabled style={[styles.roundControl, { backgroundColor: colors.glassStrong, opacity: 0.45 }]}><Ionicons name="play-back-outline" size={20} color={colors.tertiary} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Play listening audio" accessibilityState={{ disabled: true }} disabled style={[styles.playControl, { backgroundColor: colors.tertiary }]}><Ionicons name="play" size={24} color={colors.background} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Replay audio" accessibilityState={{ disabled: true }} disabled style={[styles.roundControl, { backgroundColor: colors.glassStrong, opacity: 0.45 }]}><Ionicons name="refresh-outline" size={20} color={colors.tertiary} /></Pressable>
        </View>
        <View style={styles.speedSection}>
          <AppText variant="caption" muted>PLAYBACK SPEED · PREVIEW SETTING</AppText>
          <View style={styles.secondaryControls} accessibilityRole="radiogroup" accessibilityLabel="Preview playback speed">
            {playbackSpeeds.map((speed) => {
              const selected = selectedSpeed === speed;
              return (
                <Pressable
                  key={speed}
                  accessibilityRole="radio"
                  accessibilityLabel={speed}
                  accessibilityState={{ checked: selected }}
                  aria-checked={selected}
                  onPress={() => setSelectedSpeed(speed)}
                  style={[styles.speedChip, { backgroundColor: selected ? colors.glassStrong : colors.glass, borderColor: selected ? colors.violet : colors.border }]}
                >
                  <AppText variant="caption" style={{ color: colors.text, fontWeight: selected ? '700' : '500' }}>{speed}</AppText>
                </Pressable>
              );
            })}
          </View>
          <AppText variant="caption" muted>Selected preview speed: {selectedSpeed}. No audio is playing, so playback speed is not changed.</AppText>
        </View>
        <PrimaryButton variant="secondary" label="Show transcript" onPress={() => setShowTranscriptInfo(true)} />
        <PrimaryButton variant="secondary" label="Preview player control states" onPress={() => { setPlayerStage(0); setShowPlayerWalkthrough(true); }} />
        <AppText variant="caption" muted style={styles.disclaimer}>Playback, replay, captions and speed controls are shown as a prototype. No reviewed audio file or matching transcript is bundled with this build.</AppText>
      </GlassCard>

      <StatePanel state="notice" title="No listening audio is installed" description="Playback remains disabled until the audio, transcript, source rights and offline pack are verified. The player above shows where those controls will appear." actionLabel="Open Pack Manager" onAction={() => router.push('/packs')} secondaryLabel="Why is it unavailable?" onSecondaryAction={() => setShowReadiness(true)} />

      <View style={styles.section}>
        <SectionHeader title="What a lesson will include" description="Planned listening experience." />
        {plannedParts.map((part) => (
          <GlassCard key={part.id} style={styles.plannedCard}>
            <View style={[styles.number, { backgroundColor: colors.glassStrong }]}><AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>{part.number}</AppText></View>
            <View style={styles.plannedCopy}>
              <View style={styles.titleRow}><AppText variant="h3" style={styles.flex}>{part.title}</AppText><Ionicons name={part.icon} size={20} color={colors.tertiary} /></View>
              <AppText variant="bodySmall" muted>{part.description}</AppText>
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard style={styles.requirementsCard}>
        <AppText variant="h3">Before this feature opens</AppText>
        {requirements.map((requirement) => <View key={requirement} style={styles.requirementRow}><Ionicons name="checkmark-circle-outline" size={19} color={colors.tertiary} /><AppText variant="bodySmall" muted style={styles.flex}>{requirement}</AppText></View>)}
      </GlassCard>

      <AppBottomSheet visible={showReadiness} title="Listening is not ready yet" description="These controls remain unavailable until the lesson assets are verified." onClose={() => setShowReadiness(false)}>
        <GlassCard variant="soft" style={styles.sheetCard}>
          <AppText variant="h3">What is needed?</AppText>
          {requirements.map((requirement) => <View key={requirement} style={styles.requirementRow}><Ionicons name="shield-checkmark-outline" size={18} color={colors.info} /><AppText variant="bodySmall" style={styles.flex}>{requirement}</AppText></View>)}
        </GlassCard>
        <PrimaryButton label="Open Pack Manager" onPress={() => { setShowReadiness(false); router.push('/packs'); }} />
      </AppBottomSheet>

      <AppBottomSheet
        visible={showTranscriptInfo}
        title="Transcript is not available"
        description="Captions must match a reviewed lesson audio file."
        onClose={() => setShowTranscriptInfo(false)}
      >
        <StatePanel
          state="notice"
          title="No verified transcript is installed"
          description="No caption text is shown because there is no audio asset to verify it against. This avoids presenting invented or mismatched text as a real listening transcript."
        />
        <PrimaryButton label="Open Pack Manager" onPress={() => { setShowTranscriptInfo(false); router.push('/packs'); }} />
        <PrimaryButton variant="secondary" label="Close transcript information" onPress={() => setShowTranscriptInfo(false)} />
      </AppBottomSheet>

      <AppBottomSheet
        visible={showPlayerWalkthrough}
        title="Listening player states"
        description="Visual walkthrough · no sound is produced"
        onClose={() => setShowPlayerWalkthrough(false)}
      >
        <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="eye-outline" size={14} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.text, fontWeight: '700' }}>NO AUDIO PLAYBACK</AppText>
        </View>
        <GlassCard variant="raised" style={styles.sheetCard}>
          <Ionicons name={currentPlayerState.icon} size={30} color={colors.violet} />
          <AppText variant="h3">{currentPlayerState.title}</AppText>
          <AppText variant="bodySmall" muted>{currentPlayerState.description}</AppText>
        </GlassCard>
        <ProgressBar value={(playerStage / (playerStates.length - 1)) * 100} label="Visual player state" showValue={false} />
        <PrimaryButton
          label={playerStage === playerStates.length - 1 ? 'Restart player walkthrough' : 'Next player state'}
          onPress={() => setPlayerStage((value) => value >= playerStates.length - 1 ? 0 : value + 1)}
        />
        <PrimaryButton variant="secondary" label="Close walkthrough" onPress={() => setShowPlayerWalkthrough(false)} />
      </AppBottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  playerCard: { gap: spacing.md, padding: spacing.xl },
  playerTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  trackIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  trackCopy: { flex: 1, gap: 2 },
  lockTag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  waveform: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 3 },
  waveBar: { width: 4, borderRadius: radius.pill },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  playerControls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xl },
  roundControl: { width: 42, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  playControl: { width: 62, height: 62, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  speedSection: { gap: spacing.sm },
  secondaryControls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  speedChip: { minHeight: 36, minWidth: 54, paddingHorizontal: spacing.md, borderWidth: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  disclaimer: { textAlign: 'center' },
  sheetCard: { gap: spacing.md, alignItems: 'flex-start' },
  section: { gap: spacing.md },
  plannedCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 34, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  plannedCopy: { flex: 1, gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  requirementsCard: { gap: spacing.md },
  requirementRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});
