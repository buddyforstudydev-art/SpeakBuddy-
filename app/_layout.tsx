import '../global.css';
import { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { Stack, router, useGlobalSearchParams, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { subscribeToLocalNotificationNavigation } from '@/application/localNotificationNavigation';

import { StatePanel } from '@/components/StatePanel';
import { ToastProvider } from '@/components/ToastProvider';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { AppearancePreferenceProvider } from '@/design-system/AppearancePreferenceProvider';
import { getLearnerProfile } from '@/application/learnerProfile';
import { isLocalLearnerSessionActive } from '@/application/localLearnerSession';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getSafeAsyncResourceError } from '@/domain/asyncResourceErrorPolicy';
import {
  normalizeLearnerReturnPath,
  requiresLearnerProfile,
  resolveLearnerRouteAccess,
} from '@/navigation/learnerRouteAccess';

type RouteAccessSnapshot = {
  pathname: string;
  profile: Awaited<ReturnType<typeof getLearnerProfile>> | null;
  sessionActive: boolean;
  error: 'terminal' | 'retryable' | null;
};

function RootNavigator() {
  const { mode, colors } = useSpeakBuddyTheme();
  useEffect(() => subscribeToLocalNotificationNavigation((destination) => {
    if (destination === 'learn') router.replace('/(tabs)/learn');
  }), []);

  const pathname = usePathname();
  const params = useGlobalSearchParams<{ noticeSeen?: string | string[]; preview?: string | string[] }>();
  const shouldCheckLearner = requiresLearnerProfile(pathname);
  const previewMode = __DEV__ && (
    params.preview === '1' ||
    (Array.isArray(params.preview) && params.preview.includes('1'))
  );
  const noticeSeen = params.noticeSeen === '1' ||
    (Array.isArray(params.noticeSeen) && params.noticeSeen.includes('1'));

  const loadRouteAccess = useCallback(async (): Promise<RouteAccessSnapshot> => {
    if (!shouldCheckLearner) {
      return { pathname, profile: null, sessionActive: true, error: null };
    }

    try {
      const [profile, sessionActive] = await Promise.all([
        getLearnerProfile(),
        isLocalLearnerSessionActive(),
      ]);
      return { pathname, profile, sessionActive, error: null };
    } catch (error: unknown) {
      const safeError = getSafeAsyncResourceError(error);
      const terminal = safeError?.code === 'DATABASE_CORRUPT' ||
        safeError?.recoverability === 'terminal_for_feature';
      return { pathname, profile: null, sessionActive: false, error: terminal ? 'terminal' : 'retryable' };
    }
  }, [pathname, shouldCheckLearner]);

  const { state, retry } = useAsyncResource(loadRouteAccess);
  const snapshot = state.status === 'success' && state.value.pathname === pathname
    ? state.value
    : null;
  const decision = snapshot?.error === null && snapshot
    ? resolveLearnerRouteAccess(snapshot.profile, pathname, noticeSeen, snapshot.sessionActive, previewMode)
    : null;
  const redirectDestination = decision?.kind === 'redirect'
    ? decision.destination
    : null;
  const safeReturnPath = normalizeLearnerReturnPath(pathname);

  useEffect(() => {
    if (!redirectDestination) return;

    if (safeReturnPath) {
      router.replace({ pathname: redirectDestination, params: { next: safeReturnPath } });
      return;
    }
    router.replace(redirectDestination);
  }, [redirectDestination, safeReturnPath]);

  const accessError: 'terminal' | 'retryable' | null = !shouldCheckLearner
    ? null
    : state.status === 'error'
      ? 'retryable'
      : snapshot?.error ?? null;
  const accessBlocked = shouldCheckLearner && (
    !snapshot || Boolean(redirectDestination) || Boolean(accessError)
  );
  const accessLoading = accessBlocked && accessError === null;

  // Keep Expo Router mounted while the access check is pending. Unmounting the
  // Stack here resets its navigation state when a public route enters onboarding.
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{ flex: 1 }}
        pointerEvents={accessBlocked ? 'none' : 'auto'}
        accessibilityElementsHidden={accessBlocked}
        importantForAccessibility={accessBlocked ? 'no-hide-descendants' : 'auto'}
      >
        <RootStack colors={colors} mode={mode} />
      </View>

      {accessLoading ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            justifyContent: 'center',
            padding: 24,
            backgroundColor: colors.background,
          }}
        >
          <StatePanel
            state="loading"
            title={redirectDestination ? 'Opening your learning setup' : 'Checking your learning access'}
            description="SpeakBuddy is checking the learner profile saved on this device."
          />
        </View>
      ) : null}

      {accessError ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            justifyContent: 'center',
            padding: 24,
            backgroundColor: colors.background,
          }}
        >
          {accessError === 'terminal' ? (
            <StatePanel
              state="error"
              title="Your saved learner profile could not be read"
              description="SpeakBuddy has not changed or reset your saved data. This route is unavailable until the local profile can be read safely."
            />
          ) : (
            <StatePanel
              state="error"
              title="Your learner profile could not be checked"
              description="Your saved answers have not been changed. Retry to check this route again."
              actionLabel="Try again"
              onAction={retry}
            />
          )}
        </View>
      ) : null}
    </View>
  );
}

function RootStack({
  colors,
  mode,
}: {
  colors: ReturnType<typeof useSpeakBuddyTheme>['colors'];
  mode: ReturnType<typeof useSpeakBuddyTheme>['mode'];
}) {
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="diagnostic" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="path" />
        <Stack.Screen name="plan" />
        <Stack.Screen name="weekly-review" />
        <Stack.Screen name="language/index" />
        <Stack.Screen name="language/[worldId]" />
        <Stack.Screen name="language/mission/[missionId]" />
        <Stack.Screen name="language/mission/[missionId]/words" />
        <Stack.Screen name="language/mission/[missionId]/grammar" />
        <Stack.Screen name="language/mission/[missionId]/phrases" />
        <Stack.Screen name="language/mission/[missionId]/practice" />
        <Stack.Screen name="language/mission/[missionId]/speak" />
        <Stack.Screen name="language/mission/[missionId]/retrieval" />
        <Stack.Screen name="lesson/[lessonId]" />
        <Stack.Screen name="lesson/player/[lessonId]" />
        <Stack.Screen name="lesson/summary/[lessonId]" />
        <Stack.Screen name="practice/free-talk" />
        <Stack.Screen name="practice/role-play" />
        <Stack.Screen name="practice/session" />
        <Stack.Screen name="practice/summary" />
        <Stack.Screen name="practice/grammar" />
        <Stack.Screen name="practice/listening" />
        <Stack.Screen name="practice/pronunciation" />
        <Stack.Screen name="practice/debate" />
        <Stack.Screen name="practice/group-discussion" />
        <Stack.Screen name="word/[wordId]" />
        <Stack.Screen name="words/review" />
        <Stack.Screen name="progress/skill/[skillId]" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="profile/edit" />
        <Stack.Screen name="reminders" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="settings/[section]" />
        <Stack.Screen name="packs/index" />
        <Stack.Screen name="dev/native-storage-check" />
        <Stack.Screen name="dev/speech-capture-check" />
        <Stack.Screen name="dev/diagnostic-preview" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppearancePreferenceProvider>
        <ToastProvider>
          <RootNavigator />
        </ToastProvider>
      </AppearancePreferenceProvider>
    </SafeAreaProvider>
  );
}
