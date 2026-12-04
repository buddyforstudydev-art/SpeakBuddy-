import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSpeakBuddyTheme } from '@/design-system/theme';

function RootNavigator() {
  const { mode, colors } = useSpeakBuddyTheme();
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
        <Stack.Screen name="word/[wordId]" />
        <Stack.Screen name="words/review" />
        <Stack.Screen name="progress/skill/[skillId]" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="settings/[section]" />
        <Stack.Screen name="packs/index" />
        <Stack.Screen name="dev/native-storage-check" />
        <Stack.Screen name="dev/speech-capture-check" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return <SafeAreaProvider><RootNavigator /></SafeAreaProvider>;
}
