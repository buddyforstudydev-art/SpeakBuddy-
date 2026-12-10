import Constants from 'expo-constants';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, Share, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppDialog } from '@/components/AppDialog';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearnerProfilePresentation } from '@/application/learnerProfile';
import { createLocalLearnerDataExport, deleteLocalLearnerData } from '@/application/localLearnerData';
import { isApplicationError } from '@/domain/applicationError';
import { useAppearancePreference } from '@/design-system/AppearancePreferenceProvider';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Section = 'appearance' | 'learning' | 'audio' | 'accessibility' | 'privacy' | 'storage' | 'about';

const sectionTitles: Record<Section, string> = {
  appearance: 'Appearance',
  learning: 'Learning',
  audio: 'Audio & Speech',
  accessibility: 'Accessibility',
  privacy: 'Privacy & Data',
  storage: 'Downloads & Storage',
  about: 'About & Licenses',
};

function isSection(value: string | undefined): value is Section {
  return value === 'appearance' || value === 'learning' || value === 'audio' || value === 'accessibility' ||
    value === 'privacy' || value === 'storage' || value === 'about';
}

export default function SettingsSectionScreen() {
  const params = useLocalSearchParams<{ section?: string }>();
  const sectionValue = Array.isArray(params.section) ? params.section[0] : params.section;
  const section = isSection(sectionValue) ? sectionValue : null;
  const { fontScale } = useWindowDimensions();
  const { colors } = useSpeakBuddyTheme();
  const appearance = useAppearancePreference();
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getLearnerProfilePresentation>>>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  const [motionError, setMotionError] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);
  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [dataError, setDataError] = useState(false);
  const [exportDialogVisible, setExportDialogVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [exportJson, setExportJson] = useState<string | null>(null);
  const [exportDescription, setExportDescription] = useState('');
  const [audioInfoVisible, setAudioInfoVisible] = useState(false);
  const [licensingInfoVisible, setLicensingInfoVisible] = useState(false);
  const mountedRef = useRef(false);
  const profileRequestId = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // Invalidate every in-flight profile read when this route unmounts.
      profileRequestId.current += 1;
    };
  }, []);

  const loadProfile = useCallback(async () => {
    const requestId = ++profileRequestId.current;
    setProfileLoading(true);
    setProfileError(false);
    try {
      const result = await getLearnerProfilePresentation();
      if (mountedRef.current && requestId === profileRequestId.current) {
        setProfile(result);
      }
    } catch {
      if (mountedRef.current && requestId === profileRequestId.current) {
        setProfileError(true);
      }
    } finally {
      if (mountedRef.current && requestId === profileRequestId.current) {
        setProfileLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (section === 'learning') {
      void loadProfile();
    } else {
      // Leaving the Learning section makes its outstanding result stale.
      profileRequestId.current += 1;
      setProfileLoading(false);
    }
    return () => {
      profileRequestId.current += 1;
    };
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
      if (!mountedRef.current) return;
      setExportJson(exported.json);
      setExportDescription(description);
      setExportDialogVisible(true);
    } catch (error: unknown) {
      if (!mountedRef.current) return;
      setDataError(true);
      setDataMessage(
        isApplicationError(error) && error.safeMessageKey === 'storage.localExportTooLarge'
          ? 'Your full local history exceeds the safe share-sheet size limit. No records were omitted or changed. Review your history on this device and try again only after reducing what is stored.'
          : 'The local export could not be prepared. Your learner data has not been changed.',
      );
    } finally {
      if (mountedRef.current) setDataBusy(false);
    }
  }, []);

  const handleOpenExportShareSheet = useCallback(() => {
    if (!exportJson) return;
    setExportDialogVisible(false);
    setDataBusy(true);
    void Share.share({
      title: 'SpeakBuddy local data export (JSON)',
      message: exportJson,
    }).then(() => {
      if (mountedRef.current) {
        setDataMessage('The share sheet closed. Check the destination app to confirm whether the JSON was saved or sent.');
      }
    }).catch(() => {
      if (mountedRef.current) {
        setDataError(true);
        setDataMessage('The share sheet could not be opened. Your local data was not changed.');
      }
    }).finally(() => {
      if (mountedRef.current) setDataBusy(false);
    });
  }, [exportJson]);

  const handleDeleteLocalData = useCallback(() => {
    setDeleteDialogVisible(true);
  }, []);

  const confirmDeleteLocalData = useCallback(() => {
    setDeleteDialogVisible(false);
    setDataBusy(true);
    setDataError(false);
    setDataMessage(null);
    void deleteLocalLearnerData().then(() => {
      if (mountedRef.current) router.replace('/welcome');
    }).catch(() => {
      if (mountedRef.current) {
        setDataError(true);
        setDataMessage('Deletion did not complete. Your learner records were not intentionally cleared. SpeakBuddy attempted to restore your previous reminder setting; check the reminder status in Settings.');
      }
    }).finally(() => {
      if (mountedRef.current) setDataBusy(false);
    });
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

      {section === 'appearance' ? (
        <>
          <AppText muted>
            Choose how SpeakBuddy looks on this device. System follows your Android or browser appearance setting.
          </AppText>
          {appearance.status === 'loading' ? (
            <StatePanel
              state="loading"
              title="Loading appearance preference"
              description="Reading your saved theme choice from this device."
            />
          ) : appearance.status === 'error' ? (
            <StatePanel
              state="error"
              title="Appearance preference unavailable"
              description={appearance.errorMessage ?? 'The saved appearance preference could not be read.'}
              actionLabel="Try again"
              onAction={() => { void appearance.reload(); }}
            />
          ) : (
            <>
              <View style={{ gap: 12 }} accessibilityRole="radiogroup">
                {([
                  { value: 'system', title: 'System', description: 'Follow the device appearance', icon: 'phone-portrait-outline' },
                  { value: 'dark', title: 'Dark', description: 'Midnight Luxe theme', icon: 'moon-outline' },
                  { value: 'light', title: 'Light', description: 'Ivory theme', icon: 'sunny-outline' },
                ] as const).map((option) => (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityLabel={option.title + ' theme'}
                    aria-checked={appearance.preference === option.value}
                    accessibilityState={{
                      checked: appearance.preference === option.value,
                      selected: appearance.preference === option.value,
                      disabled: appearance.saving,
                    }}
                    accessibilityHint="Applies and saves this appearance preference on this device."
                    disabled={appearance.saving}
                    onPress={() => { void appearance.updatePreference(option.value); }}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.84 : appearance.saving ? 0.65 : 1,
                    })}
                  >
                    <GlassCard
                      style={{
                        minHeight: 72,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        borderWidth: appearance.preference === option.value ? 2 : 1,
                        borderColor: appearance.preference === option.value ? colors.gold : colors.border,
                      }}
                    >
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: colors.glassStrong,
                        }}
                      >
                        <Ionicons name={option.icon} size={22} color={colors.gold} />
                      </View>
                      <View style={{ flex: 1, gap: 4 }}>
                        <AppText variant="h3">{option.title}</AppText>
                        <AppText variant="bodySmall" muted>{option.description}</AppText>
                      </View>
                      <Ionicons
                        name={appearance.preference === option.value ? 'radio-button-on' : 'radio-button-off'}
                        size={22}
                        color={appearance.preference === option.value ? colors.gold : colors.tertiary}
                      />
                    </GlassCard>
                  </Pressable>
                ))}
              </View>
              {appearance.errorMessage ? (
                <StatePanel
                  state="error"
                  title="Appearance was not changed"
                  description={appearance.errorMessage}
                />
              ) : null}
              <StatePanel
                state="notice"
                title="Your choice is saved on this device"
                description="The theme applies immediately and is restored the next time you open SpeakBuddy. System follows device changes automatically."
              />
            </>
          )}
        </>
      ) : null}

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
          <PrimaryButton label="Edit learning preferences" variant="secondary" onPress={() => router.push('/profile/edit')} />
          <PrimaryButton label="Manage daily reminder" variant="secondary" onPress={() => router.push('/reminders')} />
          <StatePanel state="notice" title="Practice consistency is available" description="Approved completed lesson activities are tracked locally. Sample previews and reminders do not count. Open Progress to review your practice days and weekly recovery." />
          <PrimaryButton label="View practice progress" variant="secondary" onPress={() => router.push('/(tabs)/progress')} />
          <PrimaryButton label="View full profile" onPress={() => router.push('/profile')} />
        </>
      ) : null}

      {section === 'audio' ? (
        <>
          <GlassCard variant="raised" style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.glassStrong }}>
                <Ionicons name="volume-high-outline" size={22} color={colors.violet} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <AppText variant="h3">Voice and speech controls</AppText>
                <AppText variant="caption" muted>NOT CONNECTED IN THIS BUILD</AppText>
              </View>
              <Ionicons name="lock-closed-outline" size={18} color={colors.tertiary} />
            </View>
            <ProfileValueRow label="Buddy voice" value="Not configured" />
            <ProfileValueRow label="Speech speed" value="Not available" />
            <ProfileValueRow label="Speech playback" value="No voice pack installed" />
            <ProfileValueRow label="Microphone capture" value="Not used in learner flows" />
            <PrimaryButton label="Why are audio controls unavailable?" variant="secondary" onPress={() => setAudioInfoVisible(true)} />
          </GlassCard>
          <View style={{ gap: 10 }}>
            <AppText variant="h3">Explore the current practice layouts</AppText>
            <PrimaryButton label="Listening player preview" variant="secondary" onPress={() => router.push('/practice/listening')} />
            <PrimaryButton label="Pronunciation practice preview" variant="secondary" onPress={() => router.push('/practice/pronunciation')} />
          </View>
          <StatePanel state="notice" title="Microphone access is not used in normal learner flows" description="Development builds include a separate short microphone-capture feasibility screen. It requires an explicit action and Android permission; it is not a learner speaking feature." />
          <AppBottomSheet
            visible={audioInfoVisible}
            title="Audio services are not connected"
            description="These settings will become interactive when the approved on-device speech components are part of the learner app."
            onClose={() => setAudioInfoVisible(false)}
          >
            <GlassCard variant="soft" style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <Ionicons name="download-outline" size={19} color={colors.info} />
                <View style={{ flex: 1, gap: 4 }}>
                  <AppText variant="bodyLarge">Verified voice assets</AppText>
                  <AppText variant="bodySmall" muted>Voice files need exact version, compatibility, integrity and redistribution metadata before they can be installed.</AppText>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
                <View style={{ flex: 1, gap: 4 }}>
                  <AppText variant="bodyLarge">On-device speech pipeline</AppText>
                  <AppText variant="bodySmall" muted>Recording, recognition and generated speech must work locally and respect the Android permission and privacy contract.</AppText>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <Ionicons name="analytics-outline" size={19} color={colors.info} />
                <View style={{ flex: 1, gap: 4 }}>
                  <AppText variant="bodyLarge">Evidence-based pronunciation feedback</AppText>
                  <AppText variant="bodySmall" muted>Word timing and confidence must be reliable before a result or pronunciation estimate is shown.</AppText>
                </View>
              </View>
            </GlassCard>
            <PrimaryButton label="Open Pack Manager" onPress={() => { setAudioInfoVisible(false); router.push('/packs'); }} />
          </AppBottomSheet>
        </>
      ) : null}

      {section === 'accessibility' ? (
        <>
          <AppText muted>These values are read from your current Android system settings.</AppText>
          <GlassCard>
            <ProfileValueRow label="System text scale" value={`${Math.round(fontScale * 100)}%`} />
            <ProfileValueRow label="Reduce motion" value={motionError ? 'Unavailable' : reduceMotion === null ? 'Checking system preference' : reduceMotion ? 'Enabled' : 'Disabled'} />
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
          <GlassCard style={{ gap: 10 }}>
            <ProfileValueRow label="Application" value="SpeakBuddy" />
            <ProfileValueRow label="Version" value={Constants.expoConfig?.version ?? 'Not available'} />
            <ProfileValueRow label="Runtime platform" value={Platform.OS} />
            <ProfileValueRow label="Learning profile" value="Device-local" />
            <ProfileValueRow label="Speech and AI inference" value="Not connected in this build" />
            <ProfileValueRow label="Release channel" value="Development / prototype" />
            <PrimaryButton label="Review licence and attribution status" variant="secondary" onPress={() => setLicensingInfoVisible(true)} />
          </GlassCard>
          <StatePanel state="notice" title="Licensing information" description="No third-party speech model or voice pack is distributed in this learner build. Model and content attributions must be completed for each approved release artifact before distribution." />
          <AppBottomSheet
            visible={licensingInfoVisible}
            title="Licence and attribution status"
            description="Release assets must be reviewed and recorded before distribution."
            onClose={() => setLicensingInfoVisible(false)}
          >
            <GlassCard variant="soft" style={{ gap: 12 }}>
              <ProfileValueRow label="Third-party speech models" value="None bundled in this learner build" />
              <ProfileValueRow label="Voice assets" value="None bundled in this learner build" />
              <ProfileValueRow label="Lesson audio" value="No reviewed audio files included" />
              <ProfileValueRow label="Vocabulary examples" value="Demonstration sample content" />
              <ProfileValueRow label="Required before release" value="Per-asset rights, licence and attribution review" />
            </GlassCard>
            <AppText variant="caption" muted>No licence is inferred from a tool, SDK or model name. The release team must document each exact dependency and asset version.</AppText>
            <PrimaryButton label="Understood" onPress={() => setLicensingInfoVisible(false)} />
          </AppBottomSheet>
        </>
      ) : null}

      <PrimaryButton label="Return to Settings" onPress={() => router.replace('/settings')} />

      <AppDialog
        visible={exportDialogVisible}
        title="Review your local data export"
        description={exportDescription}
        confirmLabel="Open share sheet"
        cancelLabel="Cancel"
        confirmVariant="primary"
        onCancel={() => { setExportDialogVisible(false); setExportJson(null); }}
        onConfirm={handleOpenExportShareSheet}
      />
      <AppDialog
        visible={deleteDialogVisible}
        title="Delete all local learner data?"
        description="This permanently removes the learner profile, lesson activity history, practice streaks, protected rest days and reminder settings from this device. The daily reminder is cancelled first. The installed app and separately managed content files are not deleted. This cannot be undone."
        confirmLabel="Delete local data"
        cancelLabel="Keep my data"
        confirmVariant="danger"
        onCancel={() => setDeleteDialogVisible(false)}
        onConfirm={confirmDeleteLocalData}
      />
    </Screen>
  );
}
