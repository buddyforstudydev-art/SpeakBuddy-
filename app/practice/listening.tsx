import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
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

export default function ListeningPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [showReadiness, setShowReadiness] = useState(false);
  const [showPlayerWalkthrough, setShowPlayerWalkthrough] = useState(false);
  const [playerStage, setPlayerStage] = useState(0);

  return (
    <Screen testID="listening-practice">
      <PrimaryButton size="compact" label="Back to Practice" variant="ghost" onPress={() => router.replace('/(tabs)/practice')} accessibilityLabel="Return to Practice" />
      <ScreenHeader
        eyebrow="LANGUAGE SKILLS"
        title="Listening"
        description="Build confidence understanding spoken English in everyday situations."
        trailing={<View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}><Ionicons name="headset-outline" size={14} color={colors.violet} /><AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>COMING SOON</AppText></View>}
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
        <View style={styles.waveform} accessibilityLabel="Audio waveform unavailable because no audio file is installed">
          {Array.from({ length: 28 }, (_, index) => <View key={index} style={[styles.waveBar, { height: [12, 20, 28, 18, 34, 24, 14, 30][index % 8], backgroundColor: colors.border }]} />)}
        </View>
        <ProgressBar value={0} label="Audio position unavailable" showValue={false} height={5} />
        <View style={styles.timeRow}><AppText variant="caption" muted>--:--</AppText><AppText variant="caption" muted>Audio duration unavailable</AppText></View>
        <View style={styles.playerControls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Replay ten seconds" accessibilityState={{ disabled: true }} disabled style={[styles.roundControl, { backgroundColor: colors.glassStrong, opacity: 0.45 }]}><Ionicons name="play-back-outline" size={20} color={colors.tertiary} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Play listening audio" accessibilityState={{ disabled: true }} disabled style={[styles.playControl, { backgroundColor: colors.tertiary }]}><Ionicons name="play" size={24} color={colors.background} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Replay audio" accessibilityState={{ disabled: true }} disabled style={[styles.roundControl, { backgroundColor: colors.glassStrong, opacity: 0.45 }]}><Ionicons name="refresh-outline" size={20} color={colors.tertiary} /></Pressable>
        </View>
        <View style={styles.secondaryControls}>
          {['0.75×', '1.0×', '1.25×'].map((speed) => <View key={speed} style={[styles.speedChip, { backgroundColor: colors.glass, borderColor: colors.border, opacity: 0.55 }]}><AppText variant="caption" muted>{speed}</AppText></View>)}
          <AppText variant="caption" muted>Speed controls unlock with audio</AppText>
        </View>
        <PrimaryButton variant="secondary" label="Show transcript" disabled onPress={() => undefined} />
        <PrimaryButton variant="secondary" label="Preview player control states" onPress={() => { setPlayerStage(0); setShowPlayerWalkthrough(true); }} />
        <AppText variant="caption" muted style={styles.disclaimer}>Playback, replay, captions and speed controls are displayed as a prototype. No reviewed audio file is bundled with this build.</AppText>
      </GlassCard>

      <StatePanel state="notice" title="No listening audio is installed" description="We keep playback disabled until the audio, transcript, source rights and offline pack are verified. The player above shows where those controls will appear." actionLabel="Open Pack Manager" onAction={() => router.push('/packs')} secondaryLabel="Why is it unavailable?" onSecondaryAction={() => setShowReadiness(true)} />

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
        visible={showPlayerWalkthrough}
        title="Listening player states"
        description="Visual walkthrough · no sound is produced"
        onClose={() => setShowPlayerWalkthrough(false)}
      >
        <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="eye-outline" size={14} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>NO AUDIO PLAYBACK</AppText>
        </View>
        <GlassCard variant="raised" style={styles.sheetCard}>
          <Ionicons name={['hourglass-outline', 'play-circle-outline', 'pause-circle-outline', 'checkmark-circle-outline'][playerStage] as keyof typeof Ionicons.glyphMap} size={30} color={colors.violet} />
          <AppText variant="h3">{['Preparing player', 'Playing state', 'Paused state', 'Playback finished'][playerStage]}</AppText>
          <AppText variant="bodySmall" muted>{[
            'A real player checks that the verified offline audio file is available.',
            'This demonstrates the visual playing state only. No sound is produced and the progress value does not advance.',
            'This demonstrates the paused layout. No audio is playing.',
            'This demonstrates the completed player state. No listening response or assessment is recorded.',
          ][playerStage]}</AppText>
        </GlassCard>
        <ProgressBar value={playerStage * 33.333} label="Visual player state" showValue={false} />
        <PrimaryButton
          label={playerStage === 3 ? 'Restart player walkthrough' : 'Next player state'}
          onPress={() => setPlayerStage((value) => value >= 3 ? 0 : value + 1)}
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
  secondaryControls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  speedChip: { minHeight: 32, paddingHorizontal: spacing.md, borderWidth: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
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
  sheetCard: { gap: spacing.md, alignItems: 'flex-start' },
});