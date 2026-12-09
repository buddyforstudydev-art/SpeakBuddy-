import { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { normalizeLearnerReturnPath } from '@/navigation/learnerRouteAccess';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { StatePanel } from '@/components/StatePanel';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { getLearnerProfile } from '@/application/learnerProfile';
import { isLocalLearnerSessionActive, resumeLocalLearnerSession } from '@/application/localLearnerSession';
import { resolveInitialDestination } from '@/navigation/guards';
import { radius, spacing } from '@/design-system/tokens';

const steps = [
  {
    number: '01',
    title: 'Tell us what matters to you',
    detail: 'Choose your goal, practice time, language and current speaking comfort.',
    icon: 'options-outline' as const,
  },
  {
    number: '02',
    title: 'Explore your learning space',
    detail: 'See sample lessons, vocabulary and practice activities in the app.',
    icon: 'book-outline' as const,
  },
  {
    number: '03',
    title: 'Build a steady routine',
    detail: 'Your answers are kept on this device in the current preview build.',
    icon: 'calendar-outline' as const,
  },
];

export default function WelcomeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const params = useLocalSearchParams<{ next?: string | string[]; preview?: string | string[] }>();
  const next = normalizeLearnerReturnPath(params.next);
  const previewMode = __DEV__ && params.preview === '1';
  const privacyHref = previewMode
    ? (next ? `/privacy?preview=1&next=${encodeURIComponent(next)}` : '/privacy?preview=1')
    : next ? `/privacy?next=${encodeURIComponent(next)}` : '/privacy';
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [savedProfile, setSavedProfile] = useState<Awaited<ReturnType<typeof getLearnerProfile>>>(null);
  const [sessionActive, setSessionActive] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileLoadError, setProfileLoadError] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [resumeError, setResumeError] = useState(false);

  const loadSavedProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileLoadError(false);
    try {
      const [profile, active] = await Promise.all([
        getLearnerProfile(),
        isLocalLearnerSessionActive(),
      ]);
      setSavedProfile(profile);
      setSessionActive(active);
    } catch {
      setProfileLoadError(true);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSavedProfile();
  }, [loadSavedProfile]);

  const continueOnThisDevice = useCallback(async () => {
    if (!savedProfile || resuming) return;
    setResuming(true);
    setResumeError(false);
    try {
      const resumed = await resumeLocalLearnerSession();
      if (!resumed) {
        setResumeError(true);
        await loadSavedProfile();
        return;
      }

      const destination = resolveInitialDestination(savedProfile, true);
      if (next && destination === '/onboarding') {
        router.replace({ pathname: '/onboarding', params: { next } });
      } else if (next && destination === '/diagnostic') {
        router.replace({ pathname: '/diagnostic', params: { next } });
      } else {
        router.replace(next && destination === '/(tabs)/learn' ? next as Href : destination);
      }
    } catch {
      setResumeError(true);
    } finally {
      setResuming(false);
    }
  }, [loadSavedProfile, next, resuming, savedProfile]);

  return (
    <Screen>
      <View style={styles.brand}>
        <View style={[styles.mark, { backgroundColor: colors.violet }]}>
          <AppText variant="h1" style={styles.markText}>B</AppText>
        </View>
        <AppText variant="h2">SpeakBuddy</AppText>
        <AppText variant="caption" muted>YOUR ENGLISH PRACTICE COMPANION</AppText>
      </View>

      <View style={styles.hero}>
        <AppText variant="display">Build confidence, one conversation at a time.</AppText>
        <AppText variant="bodyLarge" muted>
          Make room for small, practical steps towards speaking English more comfortably.
        </AppText>
      </View>

      <GlassCard style={styles.promiseCard}>
        <View style={styles.promiseHeading}>
          <Ionicons name="sparkles-outline" size={21} color={colors.gold} />
          <AppText variant="h3">A place to practise at your pace</AppText>
        </View>
        <View style={styles.promiseRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
          <AppText style={styles.flex}>Start with your own goal and current comfort level.</AppText>
        </View>
        <View style={styles.promiseRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
          <AppText style={styles.flex}>Choose a daily practice target that feels realistic.</AppText>
        </View>
        <View style={styles.promiseRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
          <AppText style={styles.flex}>Try the current sample experience without creating an account.</AppText>
        </View>
      </GlassCard>

      <View style={styles.explainer}>
        <PrimaryButton
          label={showHowItWorks ? 'Hide how it works' : 'How SpeakBuddy works'}
          variant="secondary"
          onPress={() => setShowHowItWorks((current) => !current)}
          accessibilityState={{ expanded: showHowItWorks }}
        />
        {showHowItWorks ? (
          <GlassCard style={styles.explainerCard}>
            <AppText variant="h3">A simple start</AppText>
            {steps.map((step) => (
              <View key={step.number} style={styles.explainerRow}>
                <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                    {step.number}
                  </AppText>
                </View>
                <View style={styles.explainerCopy}>
                  <AppText variant="bodyLarge" style={styles.stepTitle}>{step.title}</AppText>
                  <AppText variant="bodySmall" muted>{step.detail}</AppText>
                </View>
              </View>
            ))}
            <AppText variant="caption" muted>
              In this build, speech assessment, live AI conversations and production lesson downloads are not active.
            </AppText>
          </GlassCard>
        ) : null}
      </View>

      <View style={styles.footer}>
        {previewMode ? (
          <>
            <GlassCard style={styles.savedProfileCard}>
              <View style={styles.promiseHeading}>
                <Ionicons name="eye-outline" size={20} color={colors.violet} />
                <AppText variant="h3">First-launch preview</AppText>
              </View>
              <AppText variant="bodySmall" muted>
                Explore the new-learner journey without changing the profile already saved on this device.
              </AppText>
            </GlassCard>
            <PrimaryButton label="Get started" size="large" onPress={() => router.push(privacyHref)} />
            <AppText variant="caption" muted style={styles.caption}>
              Preview only · Your saved learner profile and learning history stay unchanged
            </AppText>
          </>
        ) : profileLoading ? (
          <StatePanel state="loading" title="Checking this device" description="Looking for a saved local learner profile." />
        ) : profileLoadError ? (
          <StatePanel
            state="error"
            title="Your saved profile could not be checked"
            description="No learner data was changed. Retry to check this device again."
            actionLabel="Try again"
            onAction={() => { void loadSavedProfile(); }}
          />
        ) : savedProfile ? (
          <>
            <GlassCard style={styles.savedProfileCard}>
              <View style={styles.promiseHeading}>
                <Ionicons name="phone-portrait-outline" size={20} color={colors.violet} />
                <AppText variant="h3">Your profile is saved on this device</AppText>
              </View>
              <AppText variant="bodySmall" muted>
                {sessionActive ? 'Your local session is active.' : 'You are signed out. Continue to resume your saved learning profile.'}
              </AppText>
              <AppText variant="caption" muted>
                {savedProfile.onboardingCompleted ? 'Your onboarding answers are saved.' : 'Your onboarding setup can continue from the last saved answer.'}
              </AppText>
            </GlassCard>
            <PrimaryButton
              label={resuming ? 'Opening your profile…' : savedProfile.onboardingCompleted ? 'Continue on this device' : 'Continue setup on this device'}
              size="large"
              disabled={resuming}
              onPress={() => { void continueOnThisDevice(); }}
            />
            {resumeError ? (
              <StatePanel
                state="error"
                title="Could not resume this profile"
                description="The saved learner profile was not deleted or changed. Retry or check local storage."
                actionLabel="Try again"
                onAction={() => { void continueOnThisDevice(); }}
              />
            ) : null}
          </>
        ) : (
          <>
            <PrimaryButton label="Get started" size="large" onPress={() => router.push(privacyHref)} />
            <AppText variant="caption" muted style={styles.caption}>
              Five quick answers · A local learner profile · No account required
            </AppText>
          </>
        )}
        <PrimaryButton label="Read the privacy notice" variant="ghost" onPress={() => router.push(privacyHref)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.sm },
  mark: { width: 64, height: 64, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center' },
  markText: { color: '#FFFFFF' },
  hero: { gap: spacing.md, paddingTop: spacing.sm },
  promiseCard: { gap: spacing.md },
  savedProfileCard: { gap: spacing.sm },
  promiseHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  promiseRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
  explainer: { gap: spacing.md },
  explainerCard: { gap: spacing.md },
  explainerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  explainerCopy: { flex: 1, gap: spacing.xs },
  stepTitle: { fontWeight: '700' },
  footer: { gap: spacing.sm, paddingTop: spacing.xs },
  caption: { textAlign: 'center' },
});
