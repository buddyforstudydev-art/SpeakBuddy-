import { useCallback, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { AppDialog } from '@/components/AppDialog';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearnerProfilePresentation } from '@/application/learnerProfile';
import { endLocalLearnerSession } from '@/application/localLearnerSession';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const featureLinks = [
  { id: 'worlds', title: 'Language Worlds', description: 'Explore connected learning missions', detail: 'PREVIEW', icon: 'globe-outline' as const, route: '/language' },
  { id: 'path', title: 'Learning path', description: 'Browse the four-week sample outline', detail: 'SAMPLE', icon: 'map-outline' as const, route: '/path' },
  { id: 'plan', title: 'Plan & schedule', description: 'Explore a sample weekly practice rhythm', detail: 'INTERACTIVE PREVIEW', icon: 'calendar-outline' as const, route: '/plan' },
  { id: 'world-01-mission', title: 'Meet someone new', description: 'Open the connected first Language World mission', detail: 'DESIGN PREVIEW', icon: 'chatbubble-outline' as const, route: '/language/mission/meet-someone-new' },
  { id: 'contextual-grammar', title: 'Grammar in context', description: 'Open the grammar pattern from the first mission', detail: 'SAMPLE', icon: 'reader-outline' as const, route: '/language/mission/meet-someone-new/grammar' },
  { id: 'lesson', title: 'Lesson player', description: 'Try the six sample activity types', detail: 'INTERACTIVE PREVIEW', icon: 'play-circle-outline' as const, route: '/lesson/intro-basics' },
  { id: 'free-talk', title: 'Free Talk', description: 'Explore scripted conversation practice', detail: 'SCRIPTED PREVIEW', icon: 'chatbubble-ellipses-outline' as const, route: '/practice/free-talk' },
  { id: 'role-play', title: 'Role-play', description: 'Try a fixed real-life scenario', detail: 'SCRIPTED PREVIEW', icon: 'people-outline' as const, route: '/practice/role-play' },
  { id: 'grammar', title: 'Grammar in Use', description: 'Practise a short grammar pattern', detail: 'SAMPLE', icon: 'reader-outline' as const, route: '/practice/grammar' },
  { id: 'listening', title: 'Listening', description: 'Reviewed offline audio is not connected', detail: 'NOT CONNECTED', icon: 'headset-outline' as const, route: '/practice/listening' },
  { id: 'pronunciation', title: 'Pronunciation', description: 'Speech feedback is not connected', detail: 'NOT CONNECTED', icon: 'mic-outline' as const, route: '/practice/pronunciation' },
  { id: 'vocabulary', title: 'Vocabulary review', description: 'Explore five sample recall cards', detail: 'SAMPLE', icon: 'book-outline' as const, route: '/words/review' },
  { id: 'weekly-review', title: 'Weekly review', description: 'Reflect on your available activity', detail: 'LOCAL ACTIVITY', icon: 'calendar-outline' as const, route: '/weekly-review' },
  { id: 'debate', title: 'Debate', description: 'Explore a scripted future format', detail: 'PHASE 2 PREVIEW', icon: 'chatbubbles-outline' as const, route: '/practice/debate' },
  { id: 'group-discussion', title: 'Group Discussion', description: 'Explore the scripted discussion flow', detail: 'PHASE 2 PREVIEW', icon: 'people-circle-outline' as const, route: '/practice/group-discussion' },
] as const;

const quickLinks = [
  { id: 'progress', title: 'Progress', description: 'Review learning evidence', icon: 'analytics-outline' as const, route: '/(tabs)/progress' },
  { id: 'reminders', title: 'Daily reminders', description: 'Manage your practice time', icon: 'notifications-outline' as const, route: '/reminders' },
  { id: 'vocabulary', title: 'Word review', description: 'Explore sample recall cards', icon: 'albums-outline' as const, route: '/words/review' },
  { id: 'packs', title: 'Pack Manager', description: 'Review offline availability', icon: 'download-outline' as const, route: '/packs' },
  { id: 'privacy', title: 'Privacy & Data', description: 'Export or delete local data', icon: 'shield-checkmark-outline' as const, route: '/settings/privacy' },
  { id: 'settings', title: 'Settings', description: 'Appearance and app preferences', icon: 'settings-outline' as const, route: '/settings' },
] as const;

export default function MeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [signOutDialogVisible, setSignOutDialogVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const loadProfile = useCallback(() => getLearnerProfilePresentation(), []);
  const { state, retry } = useAsyncResource(loadProfile);
  const summary = state.status === 'success' ? state.value : null;

  const confirmSignOut = useCallback(async () => {
    setSignOutDialogVisible(false);
    setSigningOut(true);
    setSignOutError(false);
    try {
      await endLocalLearnerSession();
      router.replace('/welcome');
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }, []);

  return (
    <Screen testID="me-hub">
      <ScreenHeader
        eyebrow="YOUR SPACE"
        title="Me"
        description="Your profile, preferences and device-local learning settings."
      />

      {state.status === 'loading' ? (
        <StatePanel state="loading" title="Opening your profile" description="Reading your saved onboarding preferences from this device." />
      ) : state.status === 'error' ? (
        <StatePanel
          state="error"
          title="Profile could not be opened"
          description="Your saved answers were not changed. Try again."
          actionLabel="Try again"
          onAction={retry}
        />
      ) : summary ? (
        <GlassCard variant="raised" style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={[styles.avatar, { backgroundColor: colors.violet }]}>
              <Ionicons name="person-outline" size={27} color="#FFFFFF" />
            </View>
            <View style={styles.profileHeading}>
              <AppText variant="h2">Your learning profile</AppText>
              <View style={[styles.localPill, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name="phone-portrait-outline" size={13} color={colors.violet} />
                <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>ON THIS DEVICE</AppText>
              </View>
            </View>
          </View>
          <ProfileValueRow label="Learning goal" value={summary.goal} />
          <ProfileValueRow label="Daily practice" value={summary.dailyPractice} />
          <ProfileValueRow label="Diagnostic" value={summary.diagnosticStatus} />
          <PrimaryButton label="View full profile" onPress={() => router.push('/profile')} />
          <PrimaryButton label="Edit learning preferences" variant="secondary" onPress={() => router.push('/profile/edit')} />
        </GlassCard>
      ) : (
        <GlassCard style={styles.emptyProfile}>
          <StatePanel
            state="empty"
            title="Your profile is not available"
            description="Complete first-launch setup to create a learner profile on this device."
            actionLabel="Start setup"
            onAction={() => router.replace('/welcome')}
          />
        </GlassCard>
      )}

      <View style={styles.section}>
        <SectionHeader title="Your app" description="Quick access to the areas you use most." />
        <View style={styles.quickGrid}>
          {quickLinks.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={'Open ' + item.title}
              accessibilityHint={item.description}
              onPress={() => router.push(item.route)}
              style={({ pressed }) => [
                styles.quickLink,
                { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name={item.icon} size={22} color={colors.gold} />
              </View>
              <View style={styles.quickCopy}>
                <AppText variant="bodyLarge">{item.title}</AppText>
                <AppText variant="caption" muted>{item.description}</AppText>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.tertiary} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Explore all features"
          description="Open every learning area and see which experiences are previews or still awaiting their production service."
        />
        <View style={styles.featureGrid}>
          {featureLinks.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${item.title}`}
              accessibilityHint={item.description}
              onPress={() => router.push(item.route)}
              style={({ pressed }) => [
                styles.featurePressable,
                { opacity: pressed ? 0.84 : 1 },
              ]}
            >
              <GlassCard variant="soft" style={styles.featureCard}>
                <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name={item.icon} size={21} color={colors.gold} />
                </View>
                <View style={styles.featureCopy}>
                  <AppText variant="bodyLarge">{item.title}</AppText>
                  <AppText variant="caption" muted>{item.description}</AppText>
                  <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>
                    {item.detail}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.tertiary} />
              </GlassCard>
            </Pressable>
          ))}
        </View>
      </View>

      <GlassCard variant="soft" style={styles.privacyNote}>
        <Ionicons name="lock-closed-outline" size={19} color={colors.info} />
        <View style={styles.privacyCopy}>
          <AppText variant="bodySmall" style={{ fontWeight: '700' }}>Your profile stays on this device</AppText>
          <AppText variant="caption" muted>There is no remote account, cloud sync or learner-data upload in this build.</AppText>
        </View>
      </GlassCard>

      <GlassCard variant="soft" style={styles.sessionCard}>
        <View style={styles.sessionCopy}>
          <AppText variant="h3">This device session</AppText>
          <AppText variant="bodySmall" muted>
            Sign out to return to Welcome. Your saved profile and learning history stay on this device.
          </AppText>
        </View>
        <PrimaryButton
          label={signingOut ? 'Signing out…' : 'Sign out on this device'}
          variant="secondary"
          disabled={signingOut}
          onPress={() => setSignOutDialogVisible(true)}
        />
      </GlassCard>
      {signOutError ? (
        <StatePanel
          state="error"
          title="Could not sign out"
          description="Your local session was not changed. Your saved learning data remains untouched. Try again."
          actionLabel="Try again"
          onAction={() => setSignOutDialogVisible(true)}
        />
      ) : null}
      <AppDialog
        visible={signOutDialogVisible}
        title="Sign out on this device?"
        description="This ends the current local session and returns to Welcome. Your profile, preferences, reminders and learning history remain on this device. This is not password protection: anyone with access to this unlocked device can resume the saved profile."
        confirmLabel="Sign out"
        confirmVariant="danger"
        cancelLabel="Stay here"
        onConfirm={() => { void confirmSignOut(); }}
        onCancel={() => setSignOutDialogVisible(false)}
      />

      {__DEV__ ? (
        <View style={styles.devTools}>
          <AppText variant="caption" muted>DEVELOPER TOOLS</AppText>
          <PrimaryButton
            label="Preview first-launch journey"
            variant="ghost"
            onPress={() => router.push('/welcome?preview=1')}
          />
          <AppText variant="caption" muted>
            Opens Welcome, Privacy, the five onboarding questions and Diagnostic in a non-persistent preview.
          </AppText>
          <PrimaryButton label="Open local storage checks" variant="ghost" onPress={() => router.push('/dev/native-storage-check')} />
          <PrimaryButton label="Open speech input feasibility" variant="ghost" onPress={() => router.push('/dev/speech-capture-check')} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: { gap: spacing.md, padding: spacing.xl },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 56, height: 56, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  profileHeading: { flex: 1, gap: spacing.xs },
  localPill: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  emptyProfile: { gap: spacing.sm },
  section: { gap: spacing.md },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickLink: { flexBasis: '48%', flexGrow: 1, minWidth: 150, minHeight: 86, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  quickIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  quickCopy: { flex: 1, gap: 2 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  featurePressable: { flexBasis: '48%', flexGrow: 1, minWidth: 145 },
  featureCard: { minHeight: 142, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md },
  featureCopy: { flex: 1, gap: 3 },
  privacyNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  privacyCopy: { flex: 1, gap: 2 },
  sessionCard: { gap: spacing.md },
  sessionCopy: { gap: spacing.xs },
  devTools: { gap: spacing.sm },
});