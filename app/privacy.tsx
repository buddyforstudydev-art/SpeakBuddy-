import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';

export default function PrivacyNoticeScreen() {
  const { colors } = useSpeakBuddyTheme();
  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>BEFORE YOU BEGIN</AppText>
        <AppText variant="display">Your learning data belongs on your device.</AppText>
        <AppText muted>Here is how the current onboarding flow handles your information.</AppText>
      </View>
      <GlassCard>
        <View style={styles.row}>
          <AppText variant="h3" style={{ color: colors.gold }}>01</AppText>
          <View style={styles.copy}>
            <AppText variant="h3">Local learner profile</AppText>
            <AppText muted>Your five answers are saved in the app&apos;s private local SQLite database. This build does not create a remote account or sync your profile.</AppText>
          </View>
        </View>
        <View style={styles.row}>
          <AppText variant="h3" style={{ color: colors.gold }}>02</AppText>
          <View style={styles.copy}>
            <AppText variant="h3">No microphone request now</AppText>
            <AppText muted>This onboarding flow does not record or send audio. Microphone access is not requested here.</AppText>
          </View>
        </View>
        <View style={styles.row}>
          <AppText variant="h3" style={{ color: colors.gold }}>03</AppText>
          <View style={styles.copy}>
            <AppText variant="h3">Speech assessment is still being built</AppText>
            <AppText muted>The planned spoken diagnostic will request access only when you start it. The MVP is designed for on-device speech processing, with raw recordings not saved by default.</AppText>
          </View>
        </View>
      </GlassCard>
      <View style={styles.footer}>
        <PrimaryButton label="I understand · Continue" onPress={() => router.push('/onboarding')} />
        <AppText variant="caption" muted style={styles.caption}>
          This notice explains the current build and the intended MVP audio approach. It is not a substitute for the final reviewed privacy policy.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10, paddingTop: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  copy: { flex: 1, gap: 5 },
  footer: { gap: 12 },
  caption: { textAlign: 'center' },
});
