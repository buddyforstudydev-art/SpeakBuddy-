import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const groups = [
  { id: 'appearance', title: 'Appearance', detail: 'System, dark or light theme', icon: 'color-palette-outline' },
  { id: 'learning', title: 'Learning', detail: 'Goals, daily practice and local reminders', icon: 'school-outline' },
  { id: 'audio', title: 'Audio & Speech', detail: 'Voice and speaking availability', icon: 'volume-high-outline' },
  { id: 'accessibility', title: 'Accessibility', detail: 'System text scale and motion preferences', icon: 'accessibility-outline' },
  { id: 'privacy', title: 'Privacy & Data', detail: 'Local storage and data handling', icon: 'shield-checkmark-outline' },
  { id: 'storage', title: 'Downloads & Storage', detail: 'Content and model-pack availability', icon: 'download-outline' },
  { id: 'about', title: 'About & Licenses', detail: 'App version and release information', icon: 'information-circle-outline' },
] as const;

export default function SettingsHomeScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <ScreenHeader
        eyebrow="APP PREFERENCES"
        title="Settings"
        description="Review device preferences and the capabilities available in this build."
      />

      <GlassCard variant="soft" style={styles.localNotice}>
        <Ionicons name="phone-portrait-outline" size={22} color={colors.gold} />
        <View style={styles.noticeCopy}>
          <AppText variant="h3">Device-local by design</AppText>
          <AppText variant="bodySmall" muted>
            Your learner profile is stored on this device. There is no cloud account or sync setting in this build.
          </AppText>
        </View>
      </GlassCard>

      <View style={styles.group}>
        <SectionHeader title="Preferences" description="Choose a settings area." />
        {groups.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${item.title} settings`}
            onPress={() => router.push(`/settings/${item.id}`)}
            style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
          >
            <GlassCard style={styles.row}>
              <View style={[styles.icon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name={item.icon} size={21} color={colors.gold} />
              </View>
              <View style={styles.rowCopy}>
                <AppText variant="h3">{item.title}</AppText>
                <AppText variant="bodySmall" muted>{item.detail}</AppText>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
            </GlassCard>
          </Pressable>
        ))}
      </View>
      <AppText variant="caption" muted style={styles.footer}>
        Unavailable settings are shown as information only. Inactive controls are not presented as working features.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  localNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  noticeCopy: { flex: 1, gap: spacing.xs },
  group: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 2 },
  footer: { textAlign: 'center' },
});
