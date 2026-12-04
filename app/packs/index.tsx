import { router } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getLearnerPackAvailability } from '@/data/learnerPackAvailability';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function PackManagerScreen() {
  const { colors } = useSpeakBuddyTheme();
  const packs = getLearnerPackAvailability();

  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <PrimaryButton label="Back to Storage Settings" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to storage settings" />
        <AppText variant="caption" muted>OFFLINE CONTENT</AppText>
        <AppText variant="h1">Pack Manager</AppText>
        <AppText muted>See what is available locally and what is still being prepared.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Pack installation is not connected to the learner app"
        description="This build includes sample UI content, but it does not yet install or manage production lesson, vocabulary or speech-model packs."
      />

      {packs.map((pack) => (
        <GlassCard key={pack.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons
              name={pack.id === 'preview-content' ? 'phone-portrait-outline' : pack.id === 'production-lessons' ? 'cloud-download-outline' : 'hardware-chip-outline'}
              size={22}
              color={pack.state === 'bundled-preview' ? colors.gold : colors.tertiary}
            />
            <View style={{ flex: 1 }}>
              <AppText variant="h3">{pack.title}</AppText>
              <AppText variant="caption" muted>
                {pack.state === 'bundled-preview' ? 'BUNDLED PREVIEW' : pack.state === 'not-integrated' ? 'NOT INTEGRATED' : 'BLOCKED'}
              </AppText>
            </View>
          </View>
          <AppText muted>{pack.details}</AppText>
          {pack.id === 'preview-content' ? (
            <ProfileValueRow label="Availability" value="Available inside this preview build" />
          ) : (
            <ProfileValueRow label="Learner-app actions" value="Not available" />
          )}
          {pack.blockers.length ? (
            <View style={{ gap: spacing.xs }}>
              {pack.blockers.map((blocker) => (
                <AppText key={blocker} variant="caption" muted>• {blocker.replaceAll('-', ' ')}</AppText>
              ))}
            </View>
          ) : null}
        </GlassCard>
      ))}

      <StatePanel
        state="notice"
        title="No download controls are active"
        description="Download, pause, resume and remove actions will appear only after a production pack registry, exact artifact metadata, licence review and Android installation checks are connected."
      />

      <PrimaryButton label="Return to Settings" onPress={() => router.replace('/settings')} />
    </Screen>
  );
}
