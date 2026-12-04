import { router } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function ListeningPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton
          label="Back to Practice"
          variant="ghost"
          onPress={() => router.back()}
          accessibilityLabel="Go back to Practice"
        />
        <AppText variant="caption" muted>LISTENING PRACTICE</AppText>
        <AppText variant="h1">Understand spoken English.</AppText>
        <AppText muted>Listen to short conversations, then respond to a simple question.</AppText>
      </View>

      <StatePanel
        state="offline"
        title="Listening lessons are not available yet"
        description="This learner build does not include reviewed listening audio assets. We will not show a play button or pretend a recording is available. Listening content will be enabled when a verified offline content pack is connected."
        actionLabel="Open Pack Manager"
        onAction={() => router.push('/packs')}
        secondaryLabel="Return to Practice"
        onSecondaryAction={() => router.replace('/(tabs)/practice')}
      />

      <GlassCard style={styles.requirements}>
        <View style={styles.iconRow}>
          <Ionicons name="headset-outline" size={22} color={colors.tertiary} />
          <AppText variant="h3">What this feature needs</AppText>
        </View>
        <View style={styles.row}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>01</AppText>
          <AppText muted>Reviewed English audio with verified source and licence information.</AppText>
        </View>
        <View style={styles.row}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>02</AppText>
          <AppText muted>Captions and transcripts aligned with the approved lesson objective.</AppText>
        </View>
        <View style={styles.row}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>03</AppText>
          <AppText muted>Offline playback and accessible replay or slow-speech controls.</AppText>
        </View>
      </GlassCard>

      <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  requirements: { gap: spacing.md },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
});
