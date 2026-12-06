import Constants from 'expo-constants';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Alert, Platform, Share, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearnerProfilePresentation } from '@/application/learnerProfile';
import { createLocalLearnerDataExport, deleteLocalLearnerData } from '@/application/localLearnerData';

type Section = 'learning' | 'audio' | 'accessibility' | 'privacy' | 'storage' | 'about';

const sectionTitles: Record<Section, string> = {
  learning: 'Learning',
  audio: 'Audio & Speech',
  accessibility: 'Accessibility',
  privacy: 'Privacy & Data',
  storage: 'Downloads & Storage',
  about: 'About & Licenses',
};

function isSection(value: string | undefined): value is Section {
  return value === 'learning' || value === 'audio' || value === 'accessibility' ||
    value === 'privacy' || value === 'storage' || value === 'about';
}

export default function SettingsSectionScreen() {
  const params = useLocalSearchParams<{ section?: string }>();
  const sectionValue = Array.isArray(params.section) ? params.section[0] : params.section;
  const section = isSection(sectionValue) ? sectionValue : null;
  const { fontScale } = useWindowDimensions();
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getLearnerProfilePresentation>>>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  const [motionError, setMotionError] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);
  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [dataError, setDataError] = useState(false);

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(false);
    try {
      setProfile(await getLearnerProfilePresentation());
    } catch {
      setProfileError(true);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    if (section === 'learning') void loadProfile();
  }, [loadProfile, section]);

  useEffect(() => {
    if (section !== 'accessibility') return;
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) setReduceMotion(enabled);
      })
      .catch(() => {
        if (active) setMotionError(true);
      });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        if (active) setReduceMotion(enabled);
      },
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, [section]);

  const handleExportLocalData = useCallback(async () => {
    setDataBusy(true);
    setDataError(false);
    setDataMessage(null);
    try {
      const exported = await createLocalLearnerDataExport();
      const description = [
        exported.preview.profileIncluded ? 'Learner profile: included' : 'Learner profile: not yet saved',
        'Lesson attempts: ' + exported.preview.lessonAttemptCount,
        'Practice dates: ' + exported.preview.practiceDayCount,
        'Protected rest days: ' + exported.preview.protectedRestDayCount,
        'Reminder preference: ' + (exported.preview.reminderEnabled ? exported.preview.reminderTime : 'off'),
        '',
        'The JSON excludes microphone audio, transcripts, typed answers and secrets.',
        'Choose a destination in the Android share sheet. SpeakBuddy does not upload this export.',
      ].join('\n');
      Alert.alert('Review your local data export', description, [
        { text: 'Cancel', style: 'cancel', onPress: () => setDataBusy(false) },
        {
          text: 'Open share sheet',
          onPress: () => {
            void Share.share({
              title: 'SpeakBuddy local data export (JSON)',
              message: exported.json,
            }).then(() => {
              setDataMessage('The share sheet closed. Check the destination app to confirm whether the JSON was saved or sent.');
            }).catch(() => {
              setDataError(true);
              setDataMessage('The share sheet could not be opened. Your local data was not changed.');
            }).finally(() => setDataBusy(false));
          },
        },
      ], { cancelable: true, onDismiss: () => setDataBusy(false) });
    } catch {
      setDataError(true);
      setDataMessage('The local export could not be prepared. Your learner data has not been changed.');
      setDataBusy(false);
    }
  }, []);

  const handleDeleteLocalData = useCallback(() => {
    Alert.alert(
      'Delete all local learner data?',
      'This permanently removes the learner profile, lesson activity history, practice streaks, protected rest days and reminder settings from this device. The daily reminder is cancelled first. The installed app and separately managed content files are not deleted. This cannot be undone.',
      [
        { text: 'Keep my data', style: 'cancel' },
        {
          text: 'Delete local data',
          style: 'destructive',
          onPress: () => {
            setDataBusy(true);
            setDataError(false);
            setDataMessage(null);
            void deleteLocalLearnerData().then(() => {
              router.replace('/welcome');
            }).catch(() => {
              setDataError(true);
              setDataMessage('Deletion did not complete. Your learner records were not intentionally cleared. The reminder may have been turned off before storage reported the error.');
            }).finally(() => setDataBusy(false));
          },
        },
      ],
    );
  }, []);

  if (!section) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="Settings section unavailable"
          description="This settings destination is not recognised."
          actionLabel="Back to Settings"
          onAction={() => router.replace('/settings')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Back to Settings"
        variant="ghost"
        onPress={() => router.back()}
        accessibilityLabel="Go back to Settings"
      />
      <ScreenHeader
        eyebrow="APP PREFERENCES"
        title={sectionTitles[section]}
        description="Current settings and capability availability for this area."
      />

      {section === 'learning' ? (
        <>
          {profileLoading ? (
            <StatePanel state="loading" title="Loading preferences" description="Reading your saved local learner profile." />
          ) : profileError ? (
            <StatePanel state="error" title="Preferences unavailable" description="The local learner profile could not be read." actionLabel="Try again" onAction={() => { void loadProfile(); }} />
          ) : profile ? (
            <GlassCard>
              <ProfileValueRow label="Learning goal" value={profile.goal} />
              <ProfileValueRow label="Target timeline" value={profile.deadline} />
              <ProfileValueRow label="Daily practice" value={profile.dailyPractice} />
              <ProfileValueRow label="Native language" value={profile.nativeLanguage} />
              <ProfileValueRow label="Speaking comfort (self-reported)" value={profile.speakingComfort} />
            </GlassCard>
          ) : (
            <StatePanel state="empty" title="No completed learner profile" description="Complete onboarding to save your learning preferences on this device." actionLabel="Start setup" onAction={() => router.replace('/welcome')} />
          )}
          <StatePanel state="notice" title="Profile editing is not active" description="Changing learning preferences and recalculating a plan are not implemented in this build." />
          <PrimaryButton label="Manage daily reminder" variant="secondary" onPress={() => router.push('/reminders')} />
          <StatePanel state="notice" title="Practice consistency is available" description="Approved completed lesson activities are tracked locally. Sample previews and reminders do not count. Open Progress to review your practice days and weekly recovery." />
          <PrimaryButton label="View practice progress" variant="secondary" onPress={() => router.push('/(tabs)/progress')} />
          <PrimaryButton label="View full profile" onPress={() => router.push('/profile')} />
        </>
      ) : null}

      {section === 'audio' ? (
        <>
          <StatePanel state="notice" title="Learner audio is not connected yet" description="The production speaking pipeline, pronunciation analysis and generated voice playback are not integrated. Voice selection, speech speed and recording controls are unavailable." />
          <StatePanel state="notice" title="Microphone access is not used in normal learner flows" description="Development builds include a separate short microphone-capture feasibility screen. It requires an explicit action and Android permission; it is not a learner speaking feature." />
        </>
      ) : null}

      {section === 'accessibility' ? (
        <>
          <AppText muted>These values are read from your current Android system settings.</AppText>
          <GlassCard>
            <ProfileValueRow label="System text scale" value={`${Math.round(fontScale * 100)}%`} />
            <ProfileValueRow label="Reduce motion" value={reduceMotion === null ? 'Checking system preference' : reduceMotion ? 'Enabled' : 'Disabled'} />
          </GlassCard>
          {motionError ? (
            <StatePanel state="notice" title="Some system preferences are unavailable" description="Android did not return the reduced-motion setting. SpeakBuddy will continue using the system defaults." />
          ) : null}
          <StatePanel state="notice" title="System settings control these preferences" description="SpeakBuddy follows Android text scaling and reduced-motion preferences. This page does not add a separate override." />
        </>
      ) : null}

      {section === 'privacy' ? (
        <>
          <GlassCard>
            <AppText variant="h3">Data stored on this device</AppText>
            <ProfileValueRow label="Learner profile" value="Learning goal, timeline, daily practice and language preferences" />
            <ProfileValueRow label="Lesson activity" value="Lesson IDs, activity states and timestamps; no answer text" />
            <ProfileValueRow label="Practice consistency" value="Practice dates, time zones and protected rest days" />
            <ProfileValueRow label="Daily reminder" value="Enabled state and selected local time" />
            <ProfileValueRow label="Remote account and cloud sync" value="Not available in this build" />
            <ProfileValueRow label="Audio and transcripts" value="Not stored by normal learner flows" />
          </GlassCard>
          <StatePanel state="notice" title="Development-only microphone tool" description="Development builds include a separate short microphone-capture feasibility screen. It requires an explicit tap and Android permission, keeps capture in native memory and returns numeric capture statistics only. It is not used by normal learner screens." />
          {Platform.OS === 'web' ? (
            <StatePanel state="notice" title="Use the installed app for data controls" description="The local JSON share and destructive deletion controls are available in the installed mobile app." />
          ) : (
            <>
              <GlassCard>
                <AppText variant="h3">Export your data</AppText>
                <AppText variant="bodySmall" muted>
                  Review the included record counts before opening the Android share sheet. The JSON contains your saved profile, lesson activity states, reminder time and practice/rest dates. Audio, transcripts, typed answers and secrets are excluded.
                </AppText>
                <PrimaryButton
                  label="Share local data as JSON"
                  loading={dataBusy}
                  disabled={dataBusy}
                  onPress={() => { void handleExportLocalData(); }}
                />
              </GlassCard>
              <GlassCard>
                <AppText variant="h3">Delete learner data</AppText>
                <AppText variant="bodySmall" muted>
                  Permanently removes the learner profile and local learning records from this device. You will return to onboarding. The app itself and separately managed content files remain installed.
                </AppText>
                <PrimaryButton
                  label="Delete all local learner data"
                  variant="secondary"
                  loading={dataBusy}
                  disabled={dataBusy}
                  onPress={handleDeleteLocalData}
                />
              </GlassCard>
            </>
          )}
          {dataMessage ? (
            <StatePanel state={dataError ? 'error' : 'notice'} title={dataError ? 'Data control issue' : 'Local data control'} description={dataMessage} />
          ) : null}
          <PrimaryButton
            label="Review current privacy notice"
            variant="secondary"
            onPress={() => router.push({ pathname: '/privacy', params: { returnTo: 'settings' } })}
          />
        </>
      ) : null}

      {section === 'storage' ? (
        <>
          <GlassCard>
            <ProfileValueRow label="Learner profile" value="Local SQLite database" />
            <ProfileValueRow label="Production lesson packs" value="Not installed" />
            <ProfileValueRow label="Speech model packs" value="Not available to learner app" />
            <ProfileValueRow label="Model downloads" value="Blocked pending artifact and licence review" />
          </GlassCard>
          <StatePanel state="notice" title="Pack manager is not ready" description="The isolated AI Runtime Lab is separate from learner flows. All current model artifacts remain blocked pending exact metadata and redistribution approval. No download, pause, resume or delete control is shown here." />
          <PrimaryButton label="Open Pack Manager" variant="secondary" onPress={() => router.push('/packs')} />
        </>
      ) : null}

      {section === 'about' ? (
        <>
          <AppText muted>SpeakBuddy is an Android-first, offline-first spoken-English learning application.</AppText>
          <GlassCard>
            <ProfileValueRow label="Application" value="SpeakBuddy" />
            <ProfileValueRow label="Version" value={Constants.expoConfig?.version ?? 'Not available'} />
            <ProfileValueRow label="Runtime platform" value={Platform.OS} />
            <ProfileValueRow label="Learning profile" value="Device-local" />
            <ProfileValueRow label="Speech and AI inference" value="Not connected in this build" />
          </GlassCard>
          <StatePanel state="notice" title="Licensing information" description="No third-party speech model or voice pack is distributed in this learner build. Model and content attributions must be completed for each approved release artifact before distribution." />
        </>
      ) : null}

      <PrimaryButton label="Return to Settings" onPress={() => router.replace('/settings')} />
    </Screen>
  );
}
