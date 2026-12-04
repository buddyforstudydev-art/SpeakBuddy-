import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSpeakBuddyTheme } from '@/design-system/theme';
import { hasCompletedOnboarding } from '@/data/learnerProfileRepository';
import { canEnterLearnerTabs } from '@/navigation/guards';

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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    hasCompletedOnboarding()
      .then((complete) => {
        if (!active) return;
        if (!canEnterLearnerTabs(complete)) {
          router.replace('/welcome');
          return;
        }
        setReady(true);
      })
      .catch(() => {
        if (active) router.replace('/welcome');
      });

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={({ route }) => {
        const pair = tabIcons[route.name as keyof typeof tabIcons] ?? ['ellipse', 'ellipse-outline'];

        return {
          headerShown: false,
          tabBarActiveTintColor: colors.gold,
          tabBarInactiveTintColor: colors.tertiary,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            height: 64 + insets.bottom,
            paddingTop: 5,
            paddingBottom: Math.max(insets.bottom, 8),
            paddingHorizontal: 4,
            backgroundColor: colors.raised,
            borderTopColor: colors.border,
            borderTopWidth: StyleSheet.hairlineWidth,
            elevation: 0,
          },
          tabBarItemStyle: {
            minHeight: 52,
            paddingTop: 1,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            lineHeight: 14,
            fontWeight: '600',
            marginTop: 1,
          },
          tabBarIcon: ({ focused, color, size }) => (
            <View
              style={[
                styles.iconPill,
                { backgroundColor: focused ? colors.glassStrong : 'transparent' },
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
  },
  iconPill: {
    width: 48,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
