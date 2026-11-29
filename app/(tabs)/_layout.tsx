import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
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
        if (!canEnterLearnerTabs(complete)) router.replace('/welcome');
        else setReady(true);
      })
      .catch(() => {
        if (active) router.replace('/welcome');
      });
    return () => { active = false; };
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <Tabs screenOptions={({ route }) => {
      const pair = tabIcons[route.name as keyof typeof tabIcons] ?? ['ellipse', 'ellipse-outline'];
      return {
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.tertiary,
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
          backgroundColor: colors.raised,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={pair[focused ? 0 : 1] as never} size={size} color={color} />
        ),
      };
    }}>
      <Tabs.Screen name="learn" options={{ title: 'Learn' }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice' }} />
      <Tabs.Screen name="words" options={{ title: 'Words' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="me" options={{ title: 'Me' }} />
    </Tabs>
  );
}
