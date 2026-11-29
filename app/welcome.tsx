import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';

export default function WelcomeScreen() {
  const { colors } = useSpeakBuddyTheme();
  return (
    <Screen>
      <View style={styles.brand}>
        <View style={[styles.mark, { backgroundColor: colors.violet }]}>
          <AppText variant="h1" style={styles.markText}>B</AppText>
        </View>
        <AppText variant="h2">SpeakBuddy</AppText>
        <AppText variant="caption" muted>YOUR PRIVATE SPEAKING PARTNER</AppText>
      </View>
      <View style={styles.hero}>
        <AppText variant="display">Build confidence, one conversation at a time.</AppText>
        <AppText variant="bodyLarge" muted>
          A personal path to stronger spoken English, built around your goals and the time you have.
        </AppText>
      </View>
      <GlassCard>
        <AppText variant="h3">Made for real progress</AppText>
        <View style={styles.feature}>
          <AppText variant="h3" style={{ color: colors.gold }}>01</AppText>
          <View style={styles.featureCopy}>
            <AppText>Start at your current comfort level</AppText>
            <AppText variant="bodySmall" muted>Tell us what you want to improve. No placement is assumed.</AppText>
          </View>
        </View>
        <View style={styles.feature}>
          <AppText variant="h3" style={{ color: colors.gold }}>02</AppText>
          <View style={styles.featureCopy}>
            <AppText>Practise at a pace that fits your day</AppText>
            <AppText variant="bodySmall" muted>Choose a realistic daily practice target.</AppText>
          </View>
        </View>
        <View style={styles.feature}>
          <AppText variant="h3" style={{ color: colors.gold }}>03</AppText>
          <View style={styles.featureCopy}>
            <AppText>Your learner profile stays on this device</AppText>
            <AppText variant="bodySmall" muted>No account is needed for this local-first MVP flow.</AppText>
          </View>
        </View>
      </GlassCard>
      <View style={styles.footer}>
        <PrimaryButton label="Get started" onPress={() => router.push('/privacy')} />
        <AppText variant="caption" muted style={styles.caption}>
          Five quick answers · No account required
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: 6, paddingTop: 12 },
  mark: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  markText: { color: '#FFFFFF' },
  hero: { gap: 12, paddingTop: 12 },
  feature: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  featureCopy: { flex: 1, gap: 4 },
  footer: { gap: 12, paddingTop: 4 },
  caption: { textAlign: 'center' },
});
