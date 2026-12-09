import { router, useLocalSearchParams } from 'expo-router';
import { normalizeLearnerReturnPath } from '@/navigation/learnerRouteAccess';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const noticeVersion = '0.1';
const noticeUpdated = '5 December 2026';

const noticeSections = [
  {
    number: '01',
    title: 'Your learner profile stays on this device',
    description: 'The answers you save during onboarding are stored in the app’s private SQLite database. This build does not provide a remote account or cloud sync.',
    icon: 'phone-portrait-outline' as const,
  },
  {
    number: '02',
    title: 'Speech features are not active yet',
    description: 'Onboarding and this diagnostic introduction do not request microphone access or record audio. Speech recognition, generated voice and live AI practice are not connected to normal learner screens in this build.',
    icon: 'mic-off-outline' as const,
  },
  {
    number: '03',
    title: 'No optional sharing choice is requested here',
    description: 'This onboarding flow does not ask you to share usage analytics or practice transcripts. Optional telemetry and transcript-saving controls are not implemented in this build.',
    icon: 'shield-checkmark-outline' as const,
  },
];

export default function PrivacyNoticeScreen() {
  const params = useLocalSearchParams<{ returnTo?: string; next?: string | string[]; preview?: string | string[] }>();
  const next = normalizeLearnerReturnPath(params.next);
  const previewMode = __DEV__ && params.preview === '1';
  const { colors } = useSpeakBuddyTheme();
  const [showDetails, setShowDetails] = useState(false);
  const returningToSettings = params.returnTo === 'settings';

  function continueFromNotice() {
    if (returningToSettings) {
      router.replace('/settings/privacy');
      return;
    }
    router.push({
      pathname: '/onboarding',
      params: {
        noticeSeen: '1',
        ...(next ? { next } : {}),
        ...(previewMode ? { preview: '1' } : {}),
      },
    });
  }

  return (
    <Screen>
      <View style={styles.versionRow}>
        <View style={[styles.versionDot, { backgroundColor: colors.success }]} />
        <AppText variant="caption" muted>CURRENT BUILD NOTICE · VERSION {noticeVersion}</AppText>
      </View>

      <ScreenHeader
        eyebrow="BEFORE YOU BEGIN"
        title="Your data, explained."
        description="Here is what happens to your information in this version of SpeakBuddy."
      />

      <GlassCard variant="soft" style={styles.summaryCard}>
        <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="lock-closed-outline" size={24} color={colors.gold} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText variant="h3">Local learner profile</AppText>
          <AppText variant="bodySmall" muted>
            Your onboarding answers are saved on this device as you continue through the questions.
          </AppText>
        </View>
      </GlassCard>

      <View style={styles.section}>
        {noticeSections.map((section) => (
          <GlassCard key={section.number} style={styles.noticeCard}>
            <View style={styles.noticeRow}>
              <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                  {section.number}
                </AppText>
              </View>
              <View style={styles.noticeCopy}>
                <AppText variant="h3">{section.title}</AppText>
                <AppText variant="bodySmall" muted>{section.description}</AppText>
              </View>
              <Ionicons name={section.icon} size={21} color={colors.tertiary} />
            </View>
          </GlassCard>
        ))}
      </View>

      <View style={styles.details}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showDetails }}
          accessibilityLabel={showDetails ? 'Hide privacy details' : 'Review privacy details'}
          onPress={() => setShowDetails((current) => !current)}
          style={({ pressed }) => [
            styles.detailsTrigger,
            { backgroundColor: pressed ? colors.glassStrong : 'transparent' },
          ]}
        >
          <AppText style={{ color: colors.gold, fontWeight: '700' }}>
            {showDetails ? 'Hide details' : 'Review details'}
          </AppText>
          <Ionicons name={showDetails ? 'chevron-up' : 'chevron-down'} size={18} color={colors.gold} />
        </Pressable>

        {showDetails ? (
          <GlassCard style={styles.detailsCard}>
            <AppText variant="h3">What this means in practice</AppText>
            <AppText variant="bodySmall" muted>
              Typed responses in the current sample practice screens are temporary and are not sent to a live AI service. The sample lesson position and local learner profile are stored separately on this device.
            </AppText>
            <AppText variant="bodySmall" muted>
              The planned on-device speech approach is not the same as an active feature. We will update this notice when speech processing or other data choices become available in the learner app.
            </AppText>
          </GlassCard>
        ) : null}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={returningToSettings ? 'Back to Privacy & Data' : 'Continue to questions'}
          size="large"
          onPress={continueFromNotice}
        />
        {!returningToSettings ? (
          <PrimaryButton
            label="Back to Welcome"
            variant="ghost"
            onPress={() => router.replace(previewMode ? '/welcome?preview=1' : '/welcome')}
          />
        ) : null}
        <AppText variant="caption" muted style={styles.footerNote}>
          Updated {noticeUpdated}. This is a current-build notice, not the final reviewed legal privacy policy.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  versionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  versionDot: { width: 8, height: 8, borderRadius: radius.pill },
  summaryCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  summaryIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.md },
  noticeCard: { gap: spacing.md },
  noticeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 34, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  noticeCopy: { flex: 1, gap: spacing.xs },
  details: { gap: spacing.md },
  detailsTrigger: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, borderRadius: radius.md },
  detailsCard: { gap: spacing.md },
  footer: { gap: spacing.sm },
  footerNote: { textAlign: 'center' },
});
