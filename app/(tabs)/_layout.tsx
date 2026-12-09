import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, ToastAndroid, useWindowDimensions, View } from 'react-native';
import { Tabs, router, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { resolveResponsiveNavigation } from '@/design-system/responsiveLayout';
import { hasCompletedOnboarding } from '@/application/learnerProfile';
import { isLocalLearnerSessionActive } from '@/application/localLearnerSession';
import { canEnterLearnerTabs } from '@/navigation/guards';
import { resolveAndroidBackDecision } from '@/navigation/androidBackBehavior';

const tabIcons = {
  learn: ['home', 'home-outline'],
  practice: ['mic', 'mic-outline'],
  words: ['book', 'book-outline'],
  progress: ['stats-chart', 'stats-chart-outline'],
  me: ['person', 'person-outline'],
} as const;

export default function TabLayout() {
  const { colors } = useSpeakBuddyTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const navigationLayout = resolveResponsiveNavigation(width);
  const wideLayout = navigationLayout.position === 'left';
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const segments = useSegments();
  const lastBackPressAt = useRef<number | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android' || !ready || loadError) return undefined;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const now = Date.now();
      const decision = resolveAndroidBackDecision(
        segments,
        now,
        lastBackPressAt.current,
      );

      if (decision === 'delegate') return false;

      if (decision === 'navigate-learn') {
        lastBackPressAt.current = null;
        router.navigate('/(tabs)/learn');
        return true;
      }

      if (decision === 'show-exit-hint') {
        lastBackPressAt.current = now;
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
        return true;
      }

      lastBackPressAt.current = null;
      BackHandler.exitApp();
      return true;
    });

    return () => subscription.remove();
  }, [loadError, ready, segments]);

  const checkLearnerAccess = useCallback(async () => {
    setLoadError(false);
    setReady(false);
    try {
      const [complete, sessionActive] = await Promise.all([
        hasCompletedOnboarding(),
        isLocalLearnerSessionActive(),
      ]);
      if (!canEnterLearnerTabs(complete, sessionActive)) {
        router.replace('/welcome');
        return;
      }
      setReady(true);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    void checkLearnerAccess();
  }, [checkLearnerAccess, retryKey]);

  if (loadError) {
    return (
      <View style={[styles.errorScreen, { backgroundColor: colors.background }]}>
        <StatePanel
          state="error"
          title="Your learner profile could not be checked"
          description="Your saved answers have not been changed. Retry to check local access again; this screen will not send you through onboarding because of a storage read failure."
          actionLabel="Try again"
          onAction={() => setRetryKey((value) => value + 1)}
        />
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <StatePanel
          state="loading"
          title="Checking your learner profile"
          description="Confirming access to your saved preferences on this device."
        />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={({ route }) => {
        const pair = tabIcons[route.name as keyof typeof tabIcons] ?? ['ellipse', 'ellipse-outline'];

        return {
          headerShown: false,
          tabBarPosition: navigationLayout.position,
          tabBarVariant: navigationLayout.variant,
          tabBarLabelPosition: navigationLayout.labelPosition,
          tabBarActiveTintColor: colors.gold,
          tabBarInactiveTintColor: colors.tertiary,
          tabBarHideOnKeyboard: true,
          tabBarStyle: wideLayout
            ? {
                width: 216,
                paddingTop: Math.max(insets.top, 16),
                paddingBottom: Math.max(insets.bottom, 16),
                paddingHorizontal: 12,
                backgroundColor: colors.raised,
                borderRightColor: colors.border,
                borderRightWidth: StyleSheet.hairlineWidth,
                borderTopWidth: 0,
                elevation: 0,
              }
            : {
                height: 68 + insets.bottom,
                paddingTop: 6,
                paddingBottom: Math.max(insets.bottom, 8),
                paddingHorizontal: 4,
                backgroundColor: colors.raised,
                borderTopColor: colors.border,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderRightWidth: 0,
                elevation: 0,
              },
          tabBarItemStyle: wideLayout
            ? {
                minHeight: 56,
                paddingVertical: 8,
                paddingHorizontal: 8,
                borderRadius: 16,
              }
            : {
                minHeight: 56,
                paddingTop: 2,
              },
          tabBarLabelStyle: wideLayout
            ? {
                fontSize: 14,
                lineHeight: 20,
                fontWeight: '600',
                textAlign: 'left',
                marginLeft: 8,
              }
            : {
                fontSize: 11,
                lineHeight: 14,
                fontWeight: '600',
                marginTop: 2,
              },
          tabBarIcon: ({ focused, color, size }) => (
            <View
              style={[
                styles.iconPill,
                {
                  backgroundColor: focused ? colors.glassStrong : 'transparent',
                  borderColor: focused ? colors.border : 'transparent',
                  borderWidth: focused ? StyleSheet.hairlineWidth : 0,
                },
              ]}
            >
              <Ionicons name={pair[focused ? 0 : 1] as never} size={size} color={color} />
            </View>
          ),
        };
      }}
    >
      <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarAccessibilityLabel: 'Learn home' }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice', tabBarAccessibilityLabel: 'Practice and speaking' }} />
      <Tabs.Screen name="words" options={{ title: 'Words', tabBarAccessibilityLabel: 'Vocabulary and review' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarAccessibilityLabel: 'Learning progress' }} />
      <Tabs.Screen name="me" options={{ title: 'Me', tabBarAccessibilityLabel: 'Profile and settings' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  errorScreen: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  iconPill: {
    width: 48,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
