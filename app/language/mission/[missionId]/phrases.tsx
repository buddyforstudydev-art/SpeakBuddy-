import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageMission } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function MissionPhrasesScreen() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mission = getLanguageMission(missionId);

  if (!mission) return <Screen><StatePanel state="empty" title="Phrases are unavailable" description="No phrase library is installed for this mission." actionLabel="Browse worlds" onAction={() => router.replace('/language')} /></Screen>;

  return (
    <Screen testID="mission-phrases">
      <PrimaryButton size="compact" label="Back to mission" variant="ghost" onPress={() => router.replace('/language/mission/' + mission.id)} />
      <ScreenHeader eyebrow="NATURAL ENGLISH · PREVIEW · PHRASE CHUNKS" title="Say it naturally." description="Learn useful expressions as complete chunks, then use them for a communicative purpose." />
      <GlassCard variant="soft" style={styles.context}>
        <AppText variant="caption" muted>MISSION</AppText>
        <AppText variant="bodyLarge">{mission.context}</AppText>
      </GlassCard>
      {mission.phrases.map((item, index) => (
        <GlassCard key={item.id} style={styles.phraseCard}>
          <View style={styles.phraseTop}>
            <AppText variant="caption" muted>{'PHRASE ' + String(index + 1).padStart(2, '0')}</AppText>
            <Ionicons name="chatbubble-ellipses-outline" size={19} color={colors.violet} />
          </View>
          <AppText variant="h2">{item.phrase}</AppText>
          <AppText variant="bodySmall">{item.purpose}</AppText>
          <AppText variant="caption" muted>Use it: {item.situation}</AppText>
        </GlassCard>
      ))}
      <PrimaryButton label="Build your own sentence" onPress={() => router.push('/language/mission/' + mission.id + '/practice')} />
      <PrimaryButton label="Use these phrases in speaking" variant="secondary" onPress={() => router.push('/language/mission/' + mission.id + '/speak')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  context: { gap: spacing.sm },
  phraseCard: { gap: spacing.sm },
  phraseTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
